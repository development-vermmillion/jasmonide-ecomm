import { setupItems } from "@/lib/setup-checks";
import SetupChecklist from "@/components/admin/SetupChecklist";

export default async function Setup() {
  const items = await setupItems();
  const done = items.filter((i) => i.done).length;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[30px] font-semibold tracking-tight">Setup guide</h1>
        <p className="text-sm text-[var(--adm-muted)]">Get your shop ready for real customers. Steps marked “Mark done” you tick yourself; the rest tick automatically once you've set them up.</p>
      </div>
      <SetupChecklist items={items} done={done} />
    </div>
  );
}
