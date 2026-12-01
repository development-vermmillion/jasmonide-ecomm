import { all, one, run } from "./db";
import { getSettings } from "./catalog";
import { walletLog } from "./wallet";

const r2 = (n: number) => Math.round(n * 100) / 100;
const num = (v: any) => Number(v) || 0;
const digits10 = (v: any) => String(v || "").replace(/\D/g, "").slice(-10);

export const cleanCode = (c: any) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 14);

/** Create the shopper's affiliate record (pending, or active when auto-approve is on). */
export async function joinAffiliate(customerId: number) {
  const s = await getSettings();
  if (s.affiliate_enabled !== "1") return { ok: false, message: "The affiliate program is paused right now." };
  const have = await one("select * from affiliates where customer_id = ?", [customerId]);
  if (have) return { ok: true, row: have, message: "You're already in." };
  let code = "";
  for (let i = 0; i < 10 && !code; i++) {
    const c = "AF" + Math.random().toString(36).slice(2, 7).toUpperCase().replace(/[O0I1L]/g, "X");
    if (!(await one("select 1 from affiliates where code = ?", [c]))) code = c;
  }
  if (!code) return { ok: false, message: "Please try again." };
  const auto = s.aff_auto_approve === "1";
  await run("insert into affiliates (customer_id, code, status, approved_at) values (?,?,?,?)", [customerId, code, auto ? "active" : "pending", auto ? new Date().toISOString() : null]);
  return { ok: true, row: await one("select * from affiliates where customer_id = ?", [customerId]), message: auto ? "Welcome aboard! Your link is ready." : "Thanks! We'll review your request and let you know." };
}

/** Called when someone lands on /?aff=CODE. Counts the click and tells the browser how long to remember it. */
export async function trackClick(code: string, ip: string, path: string) {
  const s = await getSettings();
  code = cleanCode(code);
  if (s.affiliate_enabled !== "1" || !code) return { ok: false };
  const a = await one("select id from affiliates where code = ? and status = 'active'", [code]);
  if (!a) return { ok: false };
  const day = new Date().toISOString().slice(0, 10);
  const ipKey = String(ip || "").slice(0, 45);
  if (!(await one("select 1 from aff_clicks where code = ? and day = ? and ip = ?", [code, day, ipKey])))
    await run("insert into aff_clicks (code, day, ip, path) values (?,?,?,?)", [code, day, ipKey, String(path || "").slice(0, 120)]);
  return { ok: true, days: Math.max(1, Math.min(365, num(s.aff_cookie_days) || 30)) };
}

/** Is this link code valid for this order? (program on, affiliate active, not the buyer themselves). */
export async function validateAffiliate(code: string, who: { customerId?: number | null; email?: string; phone?: string }) {
  const s = await getSettings();
  code = cleanCode(code);
  if (s.affiliate_enabled !== "1" || !code) return null;
  const a = await one("select a.*, c.email as aemail, c.phone as aphone from affiliates a join customers c on c.id = a.customer_id where a.code = ? and a.status = 'active'", [code]);
  if (!a) return null;
  if (who.customerId && who.customerId === a.customer_id) return null;
  const email = String(who.email || "").trim().toLowerCase();
  if (email && a.aemail && email === String(a.aemail).trim().toLowerCase()) return null;
  const p = digits10(who.phone);
  if (p.length === 10 && p === digits10(a.aphone)) return null;
  return a;
}

export function commissionFor(base: number, aff: { rate?: number | null }, s: Record<string, string>) {
  if (base < num(s.aff_min_order)) return 0;
  const rate = aff.rate != null && aff.rate !== ("" as any) ? num(aff.rate) : num(s.aff_rate);
  let amt = base * rate / 100 + num(s.aff_fixed);
  const max = num(s.aff_max);
  if (max > 0) amt = Math.min(amt, max);
  return Math.max(0, Math.round(amt));
}

async function pay(c: any) {
  if (c.payout === "points") await run("update customers set points = points + ? where id = ?", [Math.round(c.amount), c.customer_id]);
  else await run("update customers set credit = credit + ? where id = ?", [c.amount, c.customer_id]);
  await walletLog(c.customer_id, "affiliate_reward", c.payout === "points" ? Math.round(c.amount) : c.amount, c.order_number, `Order via your link${c.payout === "points" ? " (points)" : ""}`);
  await run("update aff_commissions set status = 'paid', released_at = datetime('now') where id = ?", [c.id]);
}

/** Credit pending commissions whose hold period is over. `id` forces one now. */
export async function releaseDue(id?: number) {
  const due = await all(
    `select c.*, a.customer_id, a.status as astatus, o.status as ostatus from aff_commissions c join affiliates a on a.id = c.affiliate_id join orders o on o.id = c.order_id
     where c.status = 'pending' and ${id ? "c.id = ?" : "c.release_at <= datetime('now')"} limit 200`, id ? [id] : []);
  let n = 0;
  for (const c of due) {
    if (c.astatus === "blocked" || ["cancelled", "returned"].includes(c.ostatus)) {
      await run("update aff_commissions set status = 'reversed', note = ? where id = ?", [c.astatus === "blocked" ? "Affiliate blocked" : "Order " + c.ostatus, c.id]);
      continue;
    }
    await pay(c); n++;
  }
  return n;
}

/** On delivery: record the commission (held for the hold period, then credited). */
export async function recordCommission(order: any) {
  if (!order?.affiliate_code) return;
  if (await one("select 1 from aff_commissions where order_id = ?", [order.id])) return;
  const s = await getSettings();
  const a = await one("select * from affiliates where code = ?", [order.affiliate_code]);
  if (!a || a.status === "blocked") return;
  const base = Math.max(0, r2(num(order.subtotal) - num(order.discount)));
  const amount = commissionFor(base, a, s);
  if (amount <= 0) return;
  const hold = Math.max(0, num(s.aff_hold_days));
  const r = await run("insert into aff_commissions (affiliate_id, order_id, order_number, base, amount, payout, status, release_at) values (?,?,?,?,?,?, 'pending', datetime('now', ?))",
    [a.id, order.id, order.number, base, amount, s.aff_payout === "points" ? "points" : "credit", `+${hold} day`]);
  if (hold === 0) await releaseDue(r.id);
}

/** Order cancelled/returned: drop a pending commission, or take back one already paid. Safe to call twice. */
export async function reverseCommission(order: any) {
  const c = await one("select c.*, a.customer_id from aff_commissions c join affiliates a on a.id = c.affiliate_id where c.order_id = ?", [order.id]);
  if (!c || c.status === "reversed") return;
  if (c.status === "paid") {
    if (c.payout === "points") await run("update customers set points = max(0, points - ?) where id = ?", [Math.round(c.amount), c.customer_id]);
    else await run("update customers set credit = max(0, credit - ?) where id = ?", [c.amount, c.customer_id]);
    await walletLog(c.customer_id, "affiliate_reverse", -(c.payout === "points" ? Math.round(c.amount) : c.amount), c.order_number, "Order cancelled/returned");
  }
  await run("update aff_commissions set status = 'reversed', note = 'Order cancelled/returned' where id = ?", [c.id]);
}

export async function affiliateStats(affId: number, code: string) {
  const [clicks, orders, sums] = await Promise.all([
    one("select count(*) n from aff_clicks where code = ?", [code]),
    one("select count(*) n from orders where affiliate_code = ? and status not in ('cancelled','returned')", [code]),
    one("select coalesce(sum(case when status='pending' then amount end),0) pending, coalesce(sum(case when status='paid' then amount end),0) paid from aff_commissions where affiliate_id = ?", [affId]),
  ]);
  return { clicks: num(clicks?.n), orders: num(orders?.n), pending: num(sums?.pending), paid: num(sums?.paid) };
}
