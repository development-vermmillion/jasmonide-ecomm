import { NextResponse } from "next/server";
import { trackClick } from "@/lib/aff";
import { allow, clientIp } from "@/lib/ratelimit";

/** A visitor opened an affiliate link. Counts the click (once per visitor per day) and says how long to remember it. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const ip = clientIp(req);
  if (!(await allow("affclick:" + ip, 60, 3600))) return NextResponse.json({ ok: false });
  return NextResponse.json(await trackClick(String(b.code || ""), ip, String(b.path || "")));
}
