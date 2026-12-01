import { all, one } from "@/lib/db";
import { getSettings } from "@/lib/catalog";
import { getSession } from "@/lib/auth";
import { ROLES, roleOf } from "@/lib/roles";
import FieldsForm from "@/components/admin/FieldsForm";
import AffiliatesManager from "@/components/admin/AffiliatesManager";
import { AFFILIATE } from "@/lib/site-fields";
import { inr } from "@/lib/util";

export default async function Affiliates() {
  const [s, me] = await Promise.all([getSettings(), getSession()]);
  const [rows, comms, t] = await Promise.all([
    all(`select a.*, c.name, c.email, c.phone,
      (select count(*) from aff_clicks k where k.code = a.code) clicks,
      (select count(*) from orders o where o.affiliate_code = a.code and o.status not in ('cancelled','returned')) orders,
      (select coalesce(sum(amount),0) from aff_commissions x where x.affiliate_id = a.id and x.status = 'pending') pending,
      (select coalesce(sum(amount),0) from aff_commissions x where x.affiliate_id = a.id and x.status = 'paid') paid
      from affiliates a join customers c on c.id = a.customer_id order by (a.status = 'pending') desc, a.id desc limit 300`),
    all(`select x.*, a.code, c.name from aff_commissions x join affiliates a on a.id = x.affiliate_id join customers c on c.id = a.customer_id order by x.id desc limit 60`),
    one(`select (select count(*) from affiliates where status = 'active') active, (select count(*) from affiliates where status = 'pending') pending,
      (select coalesce(sum(amount),0) from aff_commissions where status = 'pending') hold, (select coalesce(sum(amount),0) from aff_commissions where status = 'paid') paid,
      (select count(*) from orders where affiliate_code != '' and status not in ('cancelled','returned')) orders,
      (select coalesce(sum(total),0) from orders where affiliate_code != '' and status not in ('cancelled','returned')) sales`),
  ]);
  const on = s.affiliate_enabled === "1";
  return (
    <div className="space-y-5">
      <div>
        <h1 className="h-serif text-3xl">Affiliates</h1>
        <p className="text-sm text-neutral-500">Customers share their own link; when someone orders through it they earn wallet money. You decide who's in, the rates, and can pause anything at any time.</p>
      </div>
      <div className={`card flex flex-wrap items-center justify-between gap-2 p-4 ${on ? "" : "!bg-butter/50"}`}>
        <p className="text-sm"><b>{on ? "Program is ON" : "Program is PAUSED"}</b> — {on ? "new visitors on affiliate links are tracked and new orders can earn." : "no new link visits or orders are credited. Commissions already earned still pay out."} {me?.role === "owner" ? "Change it in the rules below." : ""}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[["Active affiliates", t?.active || 0], ["Waiting for approval", t?.pending || 0], ["Orders via links", t?.orders || 0], ["Sales via links", inr(t?.sales || 0)], ["On hold", inr(t?.hold || 0)], ["Paid to wallets", inr(t?.paid || 0)]].map(([l, v]) => <div key={String(l)} className="card p-4"><p className="text-xs text-neutral-500">{l}</p><p className="text-xl font-semibold">{v}</p></div>)}
      </div>
      <AffiliatesManager rows={rows} comms={comms} canEdit={!ROLES[roleOf(me?.role)].readOnly} baseUrl={(s.site_url || "").startsWith("http") ? s.site_url.replace(/\/$/, "") : ""} defaultRate={s.aff_rate} />
      <FieldsForm groups={AFFILIATE} initial={s} canEdit={me?.role === "owner"} />
    </div>
  );
}
