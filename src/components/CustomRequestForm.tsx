"use client";
import { useState } from "react";
import { WhatsAppIcon } from "./social";

export default function CustomRequestForm({ kinds, thanks, whatsapp, storeName }: { kinds: string[]; thanks: string; whatsapp: string; storeName: string }) {
  const [f, setF] = useState<any>({ name: "", phone: "", email: "", kind: kinds[0] || "", qty: "", budget: "", needed_by: "", details: "", ref_link: "", website: "" });
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [done, setDone] = useState("");
  const set = (k: string, v: string) => setF((o: any) => ({ ...o, [k]: v }));
  async function send(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = await (await fetch("/api/custom", { method: "POST", body: JSON.stringify(f) })).json().catch(() => ({ ok: false, error: "Something went wrong. Please try again." }));
    setBusy(false);
    if (!r.ok) return setErr(r.error || "Something went wrong");
    setDone(r.number);
  }
  if (done) return (
    <div className="card space-y-3 p-8 text-center">
      <p className="h-serif text-2xl">{thanks}</p>
      <p className="text-sm text-neutral-600">Your reference number is <b>{done}</b>.</p>
      {whatsapp && <a className="btn-outline mx-auto" target="_blank" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi ${storeName}, I just sent a custom request (${done}).`)}`}><WhatsAppIcon size={16} className="mr-1.5" />Say hi on WhatsApp</a>}
    </div>
  );
  return (
    <form onSubmit={send} className="card space-y-4 p-5 sm:p-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="c-name">Your name *</label><input id="c-name" className="input" required value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></div>
        <div><label className="label" htmlFor="c-phone">Phone / WhatsApp *</label><input id="c-phone" className="input" inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="c-email">Email (optional)</label><input id="c-email" type="email" className="input" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="c-kind">What are you looking for?</label><select id="c-kind" className="input" value={f.kind} onChange={(e) => set("kind", e.target.value)}>{kinds.map((k) => <option key={k}>{k}</option>)}</select></div>
        <div><label className="label" htmlFor="c-qty">How many? (approx.)</label><input id="c-qty" className="input" placeholder="e.g. 50 favours" value={f.qty} onChange={(e) => set("qty", e.target.value)} /></div>
        <div><label className="label" htmlFor="c-budget">Budget (optional)</label><input id="c-budget" className="input" placeholder="e.g. ₹15,000 total" value={f.budget} onChange={(e) => set("budget", e.target.value)} /></div>
        <div><label className="label" htmlFor="c-date">Needed by (optional)</label><input id="c-date" type="date" className="input" value={f.needed_by} min={new Date().toISOString().slice(0, 10)} onChange={(e) => set("needed_by", e.target.value)} /></div>
      </div>
      <div><label className="label" htmlFor="c-details">Tell me about it *</label><textarea id="c-details" className="input min-h-[130px]" required value={f.details} onChange={(e) => set("details", e.target.value)} placeholder="Scents, colours, occasion, any message for the label — whatever you're imagining." /></div>
      <div><label className="label" htmlFor="c-ref">Inspiration link (optional)</label><input id="c-ref" className="input" placeholder="Instagram / Pinterest / Google Drive link" value={f.ref_link} onChange={(e) => set("ref_link", e.target.value)} /></div>
      <input tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px] h-0 w-0 opacity-0" value={f.website} onChange={(e) => set("website", e.target.value)} name="website" />
      {err && <p className="text-sm text-red-600" role="alert">{err}</p>}
      <button disabled={busy} className="btn w-full sm:w-auto">{busy ? "Sending…" : "Send my request"}</button>
    </form>
  );
}
