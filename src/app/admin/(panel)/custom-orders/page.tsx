import { all } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/catalog";
import { ROLES, roleOf } from "@/lib/roles";
import CustomOrdersManager from "@/components/admin/CustomOrdersManager";

export default async function CustomOrders() {
  const [me, s, rows] = await Promise.all([getSession(), getSettings(), all("select * from custom_requests order by (status = 'new') desc, id desc limit 300")]);
  return (
    <div className="space-y-5">
      <div><h1 className="h-serif text-3xl">Custom orders</h1><p className="text-sm text-neutral-500">Made-to-order requests from your “Made just for you” page. Reply, send a quote and track each one from first message to done.</p></div>
      <div className={`card p-4 text-sm ${s.custom_enabled === "1" ? "" : "!bg-butter/50"}`}><b>{s.custom_enabled === "1" ? "The request page is OPEN" : "The request page is CLOSED"}</b> — {s.custom_enabled === "1" ? "visitors can send requests at /custom." : "visitors see a not-found page and the header/footer links are hidden."} Switch it in Settings → Features (“Custom / made-to-order requests”). The page text is under Homepage content.</div>
      <CustomOrdersManager rows={rows} canEdit={!ROLES[roleOf(me?.role)].readOnly} />
    </div>
  );
}
