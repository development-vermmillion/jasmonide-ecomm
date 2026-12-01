"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "./ui";
import { fdate } from "@/lib/util";

const LABEL: Record<string, string> = { new: "New", quoted: "Quoted", confirmed: "Confirmed", in_progress: "In progress", ready: "Ready", completed: "Completed", declined: "Declined" };
const TONE: Record<string, string> = { new: "bg-butter", quoted: "bg-lilac", confirmed: "bg-mint/70", in_progress: "bg-mint/70", ready: "bg-green-100 text-green-800", completed: "bg-neutral-200", declined: "bg-red-100 text-red-700" };
const wa = (p: string) => { const d = String(p || "").replace(/\D/g, "").slice(-10); return d.length === 10 ? `https://wa.me/91${d}` : ""; };

function Card({ r, canEdit }: { r: any; canEdit: boolean }) {
  const router = useRouter();
  const [quote, setQuote] = useState(r.quote ?? ""), [note, setNote] = useState(r.admin_note || ""), [msg, setMsg] = useState(""), [mail, setMail] = useState("");
  async function save(body: any) { const x = await call("/api/admin/custom", "POST", { id: r.id, ...body }); setMsg(x.ok ? x.message || "Saved ✓" : x.error); if (x.ok) router.refresh(); return x; }
  return (
    <div className={`card space-y-3 p-4 ${["completed", "declined"].includes(r.status) ? "opacity-70" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{r.number} · {r.name} <span className={`badge ml-1 ${TONE[r.status]}`}>{LABEL[r.status]}</span></p>
          <p className="text-xs text-neutral-500">{fdate(r.created_at)} · {r.kind || "Custom"}{r.qty ? ` · ${r.qty}` : ""}{r.budget ? ` · budget ${r.budget}` : ""}{r.needed_by ? ` · needed by ${fdate(r.needed_by)}` : ""}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {wa(r.phone) && <a className="underline" target="_blank" href={wa(r.phone)}>WhatsApp {r.phone}</a>}
          {!wa(r.phone) && r.phone && <span>{r.phone}</span>}
          {r.email && <a className="underline" href={`mailto:${r.email}?subject=${encodeURIComponent("Your custom request " + r.number)}`}>{r.email}</a>}
        </div>
      </div>
      <p className="whitespace-pre-line rounded-xl bg-neutral-50 p-3 text-sm">{r.details}</p>
      {r.ref_link && <p className="text-xs">Inspiration: <a className="break-all underline" target="_blank" rel="noopener noreferrer" href={/^https?:\/\//.test(r.ref_link) ? r.ref_link : "https://" + r.ref_link}>{r.ref_link}</a></p>}
      <div className="grid gap-3 sm:grid-cols-4">
        <div><label className="label">Status</label><select disabled={!canEdit} className="input" value={r.status} onChange={(e) => save({ status: e.target.value })}>{Object.entries(LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div><label className="label">Quote (₹)</label><input disabled={!canEdit} type="number" className="input" value={quote} onChange={(e) => setQuote(e.target.value)} onBlur={() => { if (String(r.quote ?? "") !== String(quote)) save({ quote }); }} /></div>
        <div className="sm:col-span-2"><label className="label">Private note (only you see this)</label><input disabled={!canEdit} className="input" value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => { if ((r.admin_note || "") !== note) save({ admin_note: note }); }} /></div>
      </div>
      {canEdit && (
        <div className="flex flex-wrap items-center gap-3">
          {r.email && <><input className="input !w-auto min-w-[220px] flex-1 !py-1.5 text-xs" placeholder="Optional message to include with the quote" value={mail} onChange={(e) => setMail(e.target.value)} /><button className="btn-outline !py-1.5 text-xs" onClick={() => save({ action: "email_quote", message: mail })}>Email quote</button></>}
          <button className="ml-auto text-xs text-red-600 hover:underline" onClick={async () => { if (confirm("Delete this request? This cannot be undone.")) { await call("/api/admin/custom", "DELETE", { id: r.id }); router.refresh(); } }}>Delete</button>
        </div>
      )}
      {msg && <p className="text-xs text-neutral-600">{msg}</p>}
    </div>
  );
}

export default function CustomOrdersManager({ rows, canEdit }: { rows: any[]; canEdit: boolean }) {
  const [tab, setTab] = useState("open");
  const open = rows.filter((r) => !["completed", "declined"].includes(r.status));
  const shown = tab === "open" ? open : tab === "all" ? rows : rows.filter((r) => r.status === tab);
  const nNew = rows.filter((r) => r.status === "new").length;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {[["open", `Open (${open.length})`], ["new", `New (${nNew})`], ["quoted", "Quoted"], ["confirmed", "Confirmed"], ["in_progress", "In progress"], ["ready", "Ready"], ["completed", "Completed"], ["declined", "Declined"], ["all", "All"]].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`rounded-full px-3.5 py-1.5 text-sm ${tab === k ? "bg-neutral-900 text-white" : "bg-neutral-100"}`}>{l}</button>)}
      </div>
      {shown.map((r) => <Card key={r.id + r.updated_at} r={r} canEdit={canEdit} />)}
      {!shown.length && <p className="card p-10 text-center text-neutral-500">{rows.length ? "Nothing in this view." : "No custom requests yet. They'll appear here when someone fills in the form on /custom."}</p>}
    </div>
  );
}
