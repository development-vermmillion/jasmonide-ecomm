"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AffiliateJoin() {
  const router = useRouter();
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  async function join() { setBusy(true); const r = await (await fetch("/api/account/affiliate", { method: "POST" })).json(); setBusy(false); setMsg(r.message || ""); if (r.ok) router.refresh(); }
  return <div><button disabled={busy} onClick={join} className="btn w-full">{busy ? "Joining…" : "Join the affiliate program"}</button>{msg && <p className="mt-2 text-xs text-neutral-600">{msg}</p>}</div>;
}
