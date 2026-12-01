"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "./ui";
import { fdate, inr } from "@/lib/util";

const BADGE: Record<string, string> = { active: "bg-green-100 text-green-800", pending: "bg-butter", paused: "bg-neutral-200", blocked: "bg-red-100 text-red-700", paid: "bg-green-100 text-green-800", reversed: "bg-red-100 text-red-700" };

export default function AffiliatesManager({ rows, comms, canEdit, baseUrl, defaultRate }: { rows: any[]; comms: any[]; canEdit: boolean; baseUrl: string; defaultRate: string }) {
  const router = useRouter();
  const [add, setAdd] = useState({ who: "", code: "" }), [msg, setMsg] = useState("");
  const [tab, setTab] = useState<"people" | "ledger">("people");
  async function act(body: any, refresh = true) { const r = await call("/api/admin/affiliates", "POST", body); if (!r.ok) setMsg(r.error || "Failed"); else if (r.message) setMsg(r.message); if (refresh) router.refresh(); return r; }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {(["people", "ledger"] as const).map((k) => <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-1.5 text-sm ${tab === k ? "bg-neutral-900 text-white" : "bg-neutral-100"}`}>{k === "people" ? `Affiliates (${rows.length})` : "Commissions"}</button>)}
        {canEdit && tab === "ledger" && <button className="btn-outline ml-auto !py-1.5 text-xs" onClick={() => act({ action: "release_due" })}>Pay out everything that's due</button>}
        {msg && <span className="text-sm">{msg}</span>}
      </div>
      {tab === "people" && (
        <div className="space-y-5">
          <div className="card overflow-x-auto"><table className="w-full min-w-[640px]">
            <thead className="border-b border-neutral-200 bg-neutral-50"><tr><th className="th">Affiliate</th><th className="th">Link code</th><th className="th">Status</th><th className="th">Rate %</th><th className="th">Visits</th><th className="th">Orders</th><th className="th">Hold</th><th className="th">Paid</th></tr></thead>
            <tbody className="divide-y divide-neutral-100">
              {rows.map((a) => (
                <tr key={a.id} className={a.status === "blocked" ? "opacity-60" : ""}>
                  <td className="td"><p className="font-medium">{a.name}</p><p className="text-xs text-neutral-500">{a.email || a.phone}</p></td>
                  <td className="td"><code className="text-xs font-semibold">{a.code}</code>{baseUrl && <p className="text-[10px] text-neutral-400">{baseUrl}/?aff={a.code}</p>}</td>
                  <td className="td">
                    {canEdit ? <select className="input !w-auto !py-1 text-xs" value={a.status} onChange={(e) => act({ action: "update", id: a.id, status: e.target.value })}>
                      <option value="pending">Pending</option><option value="active">Active</option><option value="paused">Paused</option><option value="blocked">Blocked</option></select>
                      : <span className={`badge capitalize ${BADGE[a.status]}`}>{a.status}</span>}
                  </td>
                  <td className="td"><input disabled={!canEdit} className="input !w-16 !py-1 text-xs" placeholder={defaultRate} defaultValue={a.rate ?? ""} onBlur={(e) => { if (String(a.rate ?? "") !== e.target.value) act({ action: "update", id: a.id, rate: e.target.value }); }} /></td>
                  <td className="td">{a.clicks}</td><td className="td">{a.orders}</td><td className="td">{inr(a.pending)}</td><td className="td font-semibold">{inr(a.paid)}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={8} className="py-12 text-center text-neutral-500">No affiliates yet. Customers can join from their account page, or add one on the right.</td></tr>}
            </tbody></table>
            <p className="border-t border-neutral-100 px-4 py-2 text-xs text-neutral-500">Leave “Rate %” empty to use the default ({defaultRate}%). <b>Paused</b> stops new sales earning; <b>Blocked</b> also cancels commissions still on hold.</p>
          </div>
          <div className="card max-w-xl space-y-3 p-5">
            <h2 className="font-semibold">Add an affiliate</h2>
            <p className="text-xs text-neutral-500">For a creator or partner who already has an account. They're approved straight away.</p>
            <div><label className="label">Customer email or phone</label><input className="input" value={add.who} onChange={(e) => setAdd({ ...add, who: e.target.value })} /></div>
            <div><label className="label">Link code (optional)</label><input className="input uppercase" placeholder="auto, e.g. PRIYA10" value={add.code} onChange={(e) => setAdd({ ...add, code: e.target.value })} /></div>
            <button disabled={!canEdit} className="btn w-full" onClick={async () => { const r = await act({ action: "add", ...add }); if (r.ok) setAdd({ who: "", code: "" }); }}>Add affiliate</button>
          </div>
        </div>
      )}
      {tab === "ledger" && (
        <div className="card overflow-x-auto"><table className="w-full min-w-[620px]">
          <thead className="border-b border-neutral-200 bg-neutral-50"><tr><th className="th">Order</th><th className="th">Affiliate</th><th className="th">Order value</th><th className="th">Commission</th><th className="th">Status</th><th className="th">Pays out</th><th className="th"></th></tr></thead>
          <tbody className="divide-y divide-neutral-100">
            {comms.map((c) => (
              <tr key={c.id}>
                <td className="td font-medium">{c.order_number}</td><td className="td">{c.name} <code className="text-xs text-neutral-500">{c.code}</code></td><td className="td">{inr(c.base)}</td>
                <td className="td font-semibold">{c.payout === "points" ? `${Math.round(c.amount)} pts` : inr(c.amount)}</td>
                <td className="td"><span className={`badge capitalize ${BADGE[c.status]}`}>{c.status}</span>{c.note && <p className="text-[10px] text-neutral-400">{c.note}</p>}</td>
                <td className="td text-xs">{c.status === "pending" ? fdate(c.release_at) : c.status === "paid" ? "Paid " + fdate(c.released_at) : "—"}</td>
                <td className="td whitespace-nowrap text-right">{canEdit && c.status === "pending" && <button className="mr-3 text-xs underline" onClick={() => act({ action: "release", id: c.id })}>Pay now</button>}{canEdit && c.status !== "reversed" && <button className="text-xs text-red-600 hover:underline" onClick={() => { if (confirm("Cancel this commission? If it was already paid it is taken back from the wallet.")) act({ action: "reverse", id: c.id }); }}>Cancel</button>}</td>
              </tr>
            ))}
            {!comms.length && <tr><td colSpan={7} className="py-12 text-center text-neutral-500">Commissions appear here once an order from an affiliate link is delivered.</td></tr>}
          </tbody></table></div>
      )}
    </div>
  );
}
