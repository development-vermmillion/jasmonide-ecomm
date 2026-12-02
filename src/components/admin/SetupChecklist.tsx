"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";
import type { SetupItem } from "@/lib/setup-checks";

export default function SetupChecklist({ items, done }: { items: SetupItem[]; done: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const pct = Math.round((done / items.length) * 100);
  async function mark(id: string, v: boolean) { setBusy(id); await fetch("/api/admin/setup", { method: "POST", body: JSON.stringify({ id, done: v }) }); setBusy(""); router.refresh(); }
  const Group = ({ g, title, note }: { g: "must" | "nice"; title: string; note: string }) => (
    <section className="space-y-2">
      <div><h2 className="text-[15px] font-semibold">{title}</h2><p className="text-xs text-[var(--adm-muted)]">{note}</p></div>
      <ul className="card divide-y divide-[var(--adm-line)]">
        {items.filter((i) => i.group === g).map((i) => (
          <li key={i.id} className="flex flex-wrap items-center gap-3 p-4">
            {i.done ? <CheckCircle2 size={22} className="shrink-0 text-green-600" /> : <Circle size={22} className="shrink-0 text-[var(--adm-muted)]" />}
            <div className="min-w-0 flex-1 basis-60">
              <p className={`text-[14.5px] font-medium ${i.done ? "text-[var(--adm-muted)] line-through" : ""}`}>{i.title}</p>
              <p className="text-xs text-[var(--adm-muted)]">{i.why}</p>
            </div>
            <div className="flex items-center gap-2">
              {!i.done && <Link href={i.href} className="btn !py-1.5 text-[13px]">{i.cta}</Link>}
              {(i.manual || (!i.done && ["gst", "brand"].includes(i.id))) && (
                <button disabled={busy === i.id} onClick={() => mark(i.id, !i.done)} className="btn-outline !py-1.5 text-[13px]">{i.done ? "Undo" : "Mark done"}</button>
              )}
              {i.done && !i.manual && <span className="text-xs text-green-700">Done</span>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
  return (
    <div className="space-y-6">
      <div className="card p-5">
        <div className="flex items-end justify-between"><p className="text-sm"><b className="text-2xl">{done}</b> of {items.length} steps done</p><p className="text-sm font-medium">{pct}%</p></div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[rgb(var(--c-ink)/.08)]"><div className="h-full rounded-full bg-[var(--adm-accent)] transition-all duration-500" style={{ width: pct + "%" }} /></div>
        {done === items.length && <p className="mt-3 text-sm text-green-700">All set. You're ready to go live. 🎉</p>}
      </div>
      <Group g="must" title="Do before you go live" note="These protect you and your customers." />
      <Group g="nice" title="Good to do" note="Makes running the shop smoother." />
    </div>
  );
}
