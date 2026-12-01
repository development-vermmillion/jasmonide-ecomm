import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customer-auth";
import { joinAffiliate } from "@/lib/aff";

export async function POST() {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ ok: false, message: "Please sign in first." }, { status: 401 });
  const r = await joinAffiliate(me.id);
  return NextResponse.json({ ok: r.ok, message: r.message, status: (r as any).row?.status });
}
