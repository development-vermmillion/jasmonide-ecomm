"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { HelpCircle } from "lucide-react";
import { canViewPage } from "@/lib/roles";
import { findPage } from "@/lib/admin-nav";

/** Tabs for the other pages in the same group + a "What's this page?" note. Shown above every admin page. */
export default function PageBar({ role, counts }: { role: string; counts: Record<string, number> }) {
  const path = usePathname();
  const sp = useSearchParams();
  const cur = findPage(path, sp.get("type"));
  const [help, setHelp] = useState(false);
  useEffect(() => { setHelp(false); }, [path]);
  if (!cur) return null;
  const tabs = cur.hub.pages.filter((p) => canViewPage(role, p.href.split("?")[0]));
  const showTabs = tabs.length > 1;
  const nested = path.split("/").length > 3 && cur.href !== "/admin"; // e.g. /admin/orders/123 — show tabs but not help
  return (
    <div className="no-print -mt-1 mb-1 space-y-2">
      {(showTabs || !nested) && (
        <div className="flex items-center gap-3">
          {showTabs && (
            <div className="no-scrollbar -mx-1 flex min-w-0 flex-1 gap-1 overflow-x-auto px-1" role="tablist">
              {tabs.map((p) => {
                const on = p.href === cur.href, n = counts[p.href.split("?")[0]] || 0;
                return (
                  <Link key={p.href} href={p.href} role="tab" aria-selected={on}
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13.5px] transition ${on ? "bg-[rgb(17_17_20)] font-medium text-white dark:bg-white dark:text-black" : "bg-[rgb(var(--c-ink)/.06)] text-[rgb(var(--c-ink)/.75)] hover:bg-[rgb(var(--c-ink)/.1)]"}`}>
                    {p.label}{n > 0 && <span className={`rounded-full px-1.5 text-[10.5px] font-semibold ${on ? "bg-white/20" : "bg-[var(--adm-accent)] text-white"}`}>{n}</span>}
                  </Link>
                );
              })}
            </div>
          )}
          {!nested && <button type="button" onClick={() => setHelp((h) => !h)} className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-[12.5px] text-[var(--adm-muted)] hover:text-[rgb(var(--c-ink))]" aria-expanded={help}><HelpCircle size={14} />What's this page?</button>}
        </div>
      )}
      {help && !nested && <p className="rounded-2xl bg-[var(--adm-accent-soft)] px-4 py-3 text-sm text-[rgb(var(--c-ink))]">{cur.help}</p>}
    </div>
  );
}
