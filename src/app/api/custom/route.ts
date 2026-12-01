import { NextResponse } from "next/server";
import { allow, clientIp, TOO_MANY } from "@/lib/ratelimit";
import { run } from "@/lib/db";
import { getSettings } from "@/lib/catalog";
import { alertOwner, sendEmail, emailShell } from "@/lib/notify";

const clip = (v: any, n: number) => String(v ?? "").trim().slice(0, n);
const esc = (t: string) => t.replace(/</g, "&lt;");

/** A visitor sends a made-to-order / custom request. */
export async function POST(req: Request) {
  const s = await getSettings();
  if (s.custom_enabled !== "1") return NextResponse.json({ ok: false, error: "Custom requests are not open right now." }, { status: 403 });
  if (!(await allow("custom:" + clientIp(req), 5, 3600))) return NextResponse.json(TOO_MANY, { status: 429 });
  const b = await req.json().catch(() => ({}));
  if (b.website) return NextResponse.json({ ok: true, number: "CR0000" }); // hidden field filled in = a bot; pretend it worked
  const name = clip(b.name, 80), email = clip(b.email, 120).toLowerCase(), phone = clip(b.phone, 20), details = clip(b.details, 3000);
  if (!name || !details || details.length < 10) return NextResponse.json({ ok: false, error: "Please add your name and a few words about what you'd like." }, { status: 400 });
  if (!phone && !email) return NextResponse.json({ ok: false, error: "Please add a phone number or email so I can reply." }, { status: 400 });
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ ok: false, error: "That email doesn't look right." }, { status: 400 });
  if (phone && phone.replace(/\D/g, "").length < 10) return NextResponse.json({ ok: false, error: "Please enter a 10-digit phone number." }, { status: 400 });
  const needed = /^\d{4}-\d{2}-\d{2}$/.test(String(b.needed_by || "")) ? b.needed_by : "";
  const r = await run("insert into custom_requests (name,email,phone,kind,qty,budget,needed_by,details,ref_link) values (?,?,?,?,?,?,?,?,?)",
    [name, email, phone, clip(b.kind, 60), clip(b.qty, 40), clip(b.budget, 40), needed, details, clip(b.ref_link, 300)]);
  const number = "CR" + (1000 + r.id);
  await run("update custom_requests set number = ? where id = ?", [number, r.id]);
  alertOwner(`New custom request ${number} from ${name}`,
    `${number} · ${clip(b.kind, 60) || "Custom"}\n${name} · ${phone} ${email}\nQty: ${clip(b.qty, 40) || "-"} · Budget: ${clip(b.budget, 40) || "-"} · Needed by: ${needed || "-"}\n\n${details.slice(0, 500)}`, "order").catch(() => {});
  if (email) sendEmail(email, `We got your custom request (${number})`, emailShell(s, `Thank you, ${esc(name.split(" ")[0])}!`,
    `<p>${esc(s.custom_thanks)}</p><p>Your reference is <b>${number}</b>. If you want to add a photo or an idea, just reply to this email${s.whatsapp ? " or message me on WhatsApp" : ""}.</p>`)).catch(() => {});
  return NextResponse.json({ ok: true, number });
}
