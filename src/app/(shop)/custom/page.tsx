import { notFound } from "next/navigation";
import { getSettings } from "@/lib/catalog";
import CustomRequestForm from "@/components/CustomRequestForm";

export async function generateMetadata() {
  const s = await getSettings();
  return { title: "Custom & made-to-order", description: s.custom_intro?.slice(0, 160) };
}
export default async function Custom() {
  const s = await getSettings();
  if (s.custom_enabled !== "1") notFound();
  const kinds = String(s.custom_kinds || "").split(",").map((x) => x.trim()).filter(Boolean);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="eyebrow">{s.custom_eyebrow}</p>
      <h1 className="h-serif mt-1 text-3xl sm:text-4xl">{s.custom_title}</h1>
      <p className="mt-3 max-w-2xl text-neutral-700">{s.custom_intro}</p>
      <div className="mt-7"><CustomRequestForm kinds={kinds.length ? kinds : ["Something else"]} thanks={s.custom_thanks} whatsapp={s.whatsapp} storeName={s.store_name} /></div>
      {s.custom_lead_note && <p className="mt-4 text-sm text-neutral-500">{s.custom_lead_note}</p>}
    </div>
  );
}
