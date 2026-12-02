import { NextResponse } from "next/server";
import { run } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { manualDone, setupItems } from "@/lib/setup-checks";

/** Tick or un-tick a checklist step that can't be detected automatically. */
export async function POST(req: Request) {
  const s = await getSession();
  if (s?.role !== "owner") return NextResponse.json({ ok: false, error: "Only the owner can do this" }, { status: 403 });
  const { id, done } = await req.json().catch(() => ({}));
  const items = await setupItems();
  if (!items.some((i) => i.id === id)) return NextResponse.json({ ok: false, error: "Unknown step" }, { status: 400 });
  const man = await manualDone();
  if (done) man[id] = true; else delete man[id];
  await run("insert into settings (key, value) values ('setup_manual', ?) on conflict(key) do update set value = excluded.value", [JSON.stringify(man)]);
  return NextResponse.json({ ok: true });
}
