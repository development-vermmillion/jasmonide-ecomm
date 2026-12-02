"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { canViewPage } from "@/lib/roles";
import { ALL_PAGES } from "@/lib/admin-nav";

const ACTIONS = [
  { href: "/admin/products/new", label: "Add a new product", hub: "Quick action", keywords: "create new item", area: "/admin/products" },
  { href: "/admin/coupons", label: "Create a coupon", hub: "Quick action", keywords: "new discount code", area: "/admin/coupons" },
  { href: "/admin/orders?status=pending", label: "Orders waiting to be packed", hub: "Quick action", keywords: "ship pending new", area: "/admin/orders" },
  { href: "/admin/inventory", label: "Check low stock", hub: "Quick action", keywords: "restock running out", area: "/admin/inventory" },
];

/** Ctrl/Cmd+K (or "/") opens a box: type what you're looking for and jump straight to it. */
export default function CommandPalette({ role }: { role: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false), [q, setQ] = useState(""), [i, setI] = useState(0);
  const inp = useRef<HTMLInputElement>(null);
  const items = useMemo(() => [
    ...ALL_PAGES.map((p) => ({ href: p.href, label: p.label, hub: p.hub.label, keywords: p.keywords || "", area: p.href.split("?")[0] })),
    ...ACTIONS,
  ].filter((x) => canViewPage(role, x.area)), [role]);
  const results = useMemo(() => {
    const t = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!t.length) return items.filter((x) => x.hub !== "Quick action").slice(0, 8);
    return items.map((x) => {
      const hay = `${x.label} ${x.hub} ${x.keywords}`.toLowerCase();
      if (!t.every((w) => hay.includes(w))) return null;
      const lab = x.label.toLowerCase();
      return { x, score: (t.some((w) => lab.startsWith(w)) ? 0 : t.some((w) => lab.includes(w)) ? 1 : 2) };
    }).filter(Boolean).sort((a: any, b: any) => a.score - b.score).map((r: any) => r.x).slice(0, 9);
  }, [q, items]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName, typing = ["INPUT", "TEXTAREA", "SELECT"].includes(tag) || (e.target as HTMLElement)?.isContentEditable;
      if ((e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) { e.preventDefault(); setOpen(true); }
      if (e.key === "Escape") setOpen(false);
    };
    const show = () => setOpen(true);
    window.addEventListener("keydown", on); window.addEventListener("adm:search", show);
    return () => { window.removeEventListener("keydown", on); window.removeEventListener("adm:search", show); };
  }, []);
  useEffect(() => { if (open) { setQ(""); setI(0); setTimeout(() => inp.current?.focus(), 30); } }, [open]);
  useEffect(() => setI(0), [q]);
  const go = (href: string) => { setOpen(false); router.push(href); };
  if (!open) return null;
  return (
    <div className="no-print fixed inset-0 z-[90] flex items-start justify-center bg-black/35 px-4 pt-[12vh] backdrop-blur-[2px]" onClick={() => setOpen(false)}>
      <div role="dialog" aria-label="Find a page" className="adm w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--adm-line)] bg-[rgb(var(--c-surface))] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-[var(--adm-line)] px-4">
          <Search size={17} className="text-[var(--adm-muted)]" />
          <input ref={inp} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type what you want to do — e.g. stock, coupon, refund, logo…" className="h-12 flex-1 bg-transparent text-[15px] outline-none"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setI((n) => Math.min(n + 1, results.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setI((n) => Math.max(n - 1, 0)); }
              if (e.key === "Enter" && results[i]) go(results[i].href);
            }} />
          <kbd className="rounded border border-[var(--adm-line)] px-1.5 text-[10px] text-[var(--adm-muted)]">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {results.map((r, n) => (
            <li key={r.href + r.label}>
              <button onMouseEnter={() => setI(n)} onClick={() => go(r.href)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm ${n === i ? "bg-[var(--adm-accent-soft)]" : ""}`}>
                <span className="flex-1 font-medium">{r.label}</span><span className="text-xs text-[var(--adm-muted)]">{r.hub}</span>{n === i && <CornerDownLeft size={14} className="text-[var(--adm-muted)]" />}
              </button>
            </li>
          ))}
          {!results.length && <li className="px-3 py-8 text-center text-sm text-[var(--adm-muted)]">Nothing found. Try a simpler word, like “orders” or “stock”.</li>}
        </ul>
      </div>
    </div>
  );
}
