import { NextResponse } from "next/server";
import { one, run } from "@/lib/db";
import { cleanCode, releaseDue, reverseCommission } from "@/lib/aff";

const STATUS = ["pending", "active", "paused", "blocked"];

/** Admin actions: add / update an affiliate, release or reverse a commission, pay everything that's due. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  if (b.action === "add") {
    const key = String(b.who || "").trim().toLowerCase(), p10 = key.replace(/\D/g, "").slice(-10);
    const c = await one("select id, name from customers where lower(email) = ? or (? != '' and substr(replace(replace(replace(phone,' ',''),'+',''),'-',''), -10) = ?)", [key, p10.length === 10 ? p10 : "", p10]);
    if (!c) return NextResponse.json({ ok: false, error: "No customer with that email or phone. They need an account first." }, { status: 404 });
    if (await one("select 1 from affiliates where customer_id = ?", [c.id])) return NextResponse.json({ ok: false, error: `${c.name} is already an affiliate` }, { status: 400 });
    let code = cleanCode(b.code);
    if (!code) for (let i = 0; i < 10 && !code; i++) { const x = "AF" + Math.random().toString(36).slice(2, 7).toUpperCase().replace(/[O0I1L]/g, "X"); if (!(await one("select 1 from affiliates where code = ?", [x]))) code = x; }
    if (await one("select 1 from affiliates where code = ?", [code])) return NextResponse.json({ ok: false, error: "That code is taken" }, { status: 400 });
    await run("insert into affiliates (customer_id, code, status, approved_at) values (?,?, 'active', datetime('now'))", [c.id, code]);
    return NextResponse.json({ ok: true, message: `${c.name} is now an affiliate (${code})` });
  }
  if (b.action === "update") {
    const id = Number(b.id), a = await one("select * from affiliates where id = ?", [id]);
    if (!a) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    if (b.status !== undefined) {
      if (!STATUS.includes(b.status)) return NextResponse.json({ ok: false, error: "Bad status" }, { status: 400 });
      await run("update affiliates set status = ?, approved_at = coalesce(approved_at, case when ? = 'active' then datetime('now') end) where id = ?", [b.status, b.status, id]);
    }
    if (b.rate !== undefined) {
      const r = b.rate === "" || b.rate === null ? null : Number(b.rate);
      if (r !== null && !(r >= 0 && r <= 100)) return NextResponse.json({ ok: false, error: "Rate must be 0–100" }, { status: 400 });
      await run("update affiliates set rate = ? where id = ?", [r, id]);
    }
    if (b.code !== undefined) {
      const code = cleanCode(b.code);
      if (code.length < 3) return NextResponse.json({ ok: false, error: "Code needs at least 3 letters or numbers" }, { status: 400 });
      if (await one("select 1 from affiliates where code = ? and id != ?", [code, id])) return NextResponse.json({ ok: false, error: "That code is taken" }, { status: 400 });
      if (code !== a.code) { await run("update affiliates set code = ? where id = ?", [code, id]); await run("update orders set affiliate_code = ? where affiliate_code = ?", [code, a.code]); await run("update aff_clicks set code = ? where code = ?", [code, a.code]); }
    }
    if (b.note !== undefined) await run("update affiliates set note = ? where id = ?", [String(b.note).slice(0, 300), id]);
    return NextResponse.json({ ok: true });
  }
  if (b.action === "release_due") { const n = await releaseDue(); return NextResponse.json({ ok: true, message: n ? `${n} commission${n === 1 ? "" : "s"} paid out` : "Nothing is due yet" }); }
  if (b.action === "release") { await releaseDue(Number(b.id)); return NextResponse.json({ ok: true }); }
  if (b.action === "reverse") {
    const c = await one("select order_id from aff_commissions where id = ?", [Number(b.id)]);
    if (c) { const o = await one("select * from orders where id = ?", [c.order_id]); if (o) await reverseCommission(o); }
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
}
