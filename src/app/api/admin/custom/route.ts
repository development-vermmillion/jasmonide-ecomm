import { NextResponse } from "next/server";
import { one, run } from "@/lib/db";
import { getSettings } from "@/lib/catalog";
import { sendEmail, emailShell } from "@/lib/notify";
import { inr } from "@/lib/util";

const STATUS = ["new", "quoted", "confirmed", "in_progress", "ready", "completed", "declined"];
const esc = (t: any) => String(t ?? "").replace(/</g, "&lt;");

/** Update a custom request (status, quote, private note) or email the quote to the customer. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const id = Number(b.id), r = await one("select * from custom_requests where id = ?", [id]);
  if (!r) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  if (b.action === "email_quote") {
    const s = await getSettings();
    if (!r.email) return NextResponse.json({ ok: false, error: "This customer didn't leave an email. Use WhatsApp instead." }, { status: 400 });
    if (!(r.quote > 0)) return NextResponse.json({ ok: false, error: "Add a quote amount first." }, { status: 400 });
    const res = await sendEmail(r.email, `Your custom order quote (${r.number})`, emailShell(s, `Here's your quote, ${esc(String(r.name).split(" ")[0])}`,
      `<p>Thank you for your custom request <b>${esc(r.number)}</b>${r.kind ? ` (${esc(r.kind)})` : ""}.</p><p style="font-size:22px"><b>${esc(inr(r.quote))}</b></p>${b.message ? `<p>${esc(b.message).replace(/\n/g, "<br>")}</p>` : ""}<p>Reply to this email${s.whatsapp ? " or message me on WhatsApp" : ""} to confirm and I'll get started.</p>`));
    if (!res.ok) return NextResponse.json({ ok: false, error: "Not sent: " + res.error + " — set up Email in Integrations first." }, { status: 400 });
    await run("update custom_requests set status = case when status = 'new' then 'quoted' else status end, quoted_at = datetime('now'), updated_at = datetime('now') where id = ?", [id]);
    return NextResponse.json({ ok: true, message: "Quote emailed ✓" });
  }
  if (b.status !== undefined) {
    if (!STATUS.includes(b.status)) return NextResponse.json({ ok: false, error: "Bad status" }, { status: 400 });
    await run("update custom_requests set status = ?, updated_at = datetime('now') where id = ?", [b.status, id]);
  }
  if (b.quote !== undefined) {
    const q = b.quote === "" || b.quote === null ? null : Number(b.quote);
    if (q !== null && !(q >= 0 && q <= 10000000)) return NextResponse.json({ ok: false, error: "Enter a valid amount" }, { status: 400 });
    await run("update custom_requests set quote = ?, updated_at = datetime('now') where id = ?", [q, id]);
  }
  if (b.admin_note !== undefined) await run("update custom_requests set admin_note = ?, updated_at = datetime('now') where id = ?", [String(b.admin_note).slice(0, 2000), id]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const { id } = await req.json().catch(() => ({}));
  await run("delete from custom_requests where id = ?", [Number(id)]);
  return NextResponse.json({ ok: true });
}
