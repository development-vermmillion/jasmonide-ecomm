import Link from "next/link";
import { ArrowRight, CheckCircle2, ListChecks } from "lucide-react";
import { one } from "@/lib/db";
import { canViewPage } from "@/lib/roles";
import { setupItems } from "@/lib/setup-checks";

/** "Today": the things that need you right now, each with a button. Only shows what your role can act on. */
export default async function Today({ role }: { role: string }) {
  const n = async (sql: string) => Number((await one(sql))?.n || 0);
  const [ship, returns, lowStock, custom, affs, reviews, msgs, cod] = await Promise.all([
    n("select count(*) n from orders where status in ('pending','confirmed','processing')"),
    n("select count(*) n from returns where status = 'requested'"),
    n(`select count(*) n from (select p.stock, p.low_stock from products p where p.type='simple' and p.track_stock=1 and p.status='published'
        union all select v.stock, p.low_stock from variants v join products p on p.id=v.product_id where p.track_stock=1 and p.status='published') where stock <= low_stock`),
    n("select count(*) n from custom_requests where status = 'new'"),
    n("select count(*) n from affiliates where status = 'pending'"),
    n("select count(*) n from reviews where status = 'pending'"),
    n("select count(*) n from enquiries where status = 'new'"),
    n("select count(*) n from orders where payment_status = 'pending' and payment_method != 'cod' and status not in ('cancelled','returned') and created_at < datetime('now','-1 day')"),
  ]);
  const all = [
    { n: ship, label: ship === 1 ? "order to pack or ship" : "orders to pack or ship", href: "/admin/orders?status=pending", cta: "Open orders" },
    { n: cod, label: cod === 1 ? "order unpaid for over a day" : "orders unpaid for over a day", href: "/admin/orders?payment=pending", cta: "Check payments" },
    { n: returns, label: returns === 1 ? "return waiting for you" : "returns waiting for you", href: "/admin/returns", cta: "Review" },
    { n: custom, label: custom === 1 ? "new custom request" : "new custom requests", href: "/admin/custom-orders", cta: "Reply" },
    { n: msgs, label: msgs === 1 ? "new message" : "new messages", href: "/admin/inbox", cta: "Read" },
    { n: lowStock, label: lowStock === 1 ? "item low or out of stock" : "items low or out of stock", href: "/admin/inventory", cta: "Restock" },
    { n: reviews, label: reviews === 1 ? "review to approve" : "reviews to approve", href: "/admin/reviews", cta: "Approve" },
    { n: affs, label: affs === 1 ? "affiliate waiting for approval" : "affiliates waiting for approval", href: "/admin/affiliates", cta: "Approve" },
  ].filter((x) => x.n > 0 && canViewPage(role, x.href.split("?")[0]));
  let setup: { done: number; total: number } | null = null;
  if (role === "owner") { const it = await setupItems(); const d = it.filter((i) => i.done).length; if (d < it.length) setup = { done: d, total: it.length }; }
  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[17px] font-semibold">Today</h2>
        <p className="text-xs text-[var(--adm-muted)]">What needs you right now</p>
      </div>
      {all.length === 0 ? (
        <p className="mt-3 flex items-center gap-2 text-sm text-green-700"><CheckCircle2 size={18} /> You're all caught up. Nothing is waiting for you.</p>
      ) : (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {all.map((x) => (
            <li key={x.href + x.label}>
              <Link href={x.href} className="group flex items-center gap-3 rounded-2xl border border-[var(--adm-line)] p-3 transition hover:border-[var(--adm-accent)] hover:bg-[var(--adm-accent-soft)]">
                <span className="flex h-11 min-w-11 items-center justify-center rounded-xl bg-[var(--adm-accent-soft)] px-2 text-lg font-semibold text-[var(--adm-accent)]">{x.n}</span>
                <span className="min-w-0 flex-1 text-sm leading-snug">{x.label}</span>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium opacity-70 group-hover:opacity-100">{x.cta}<ArrowRight size={13} /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {setup && (
        <Link href="/admin/setup" className="mt-4 flex items-center gap-3 rounded-2xl bg-[rgb(var(--c-ink)/.04)] p-3 transition hover:bg-[rgb(var(--c-ink)/.07)]">
          <ListChecks size={18} className="shrink-0 text-[var(--adm-accent)]" />
          <span className="flex-1 text-sm"><b>Setup guide:</b> {setup.done} of {setup.total} steps done. Finish them before you go live.</span>
          <span className="hidden h-2 w-28 overflow-hidden rounded-full bg-[rgb(var(--c-ink)/.1)] sm:block"><span className="block h-full rounded-full bg-[var(--adm-accent)]" style={{ width: Math.round((setup.done / setup.total) * 100) + "%" }} /></span>
          <ArrowRight size={14} />
        </Link>
      )}
    </section>
  );
}
