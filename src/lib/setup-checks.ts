import bcrypt from "bcryptjs";
import { all, one } from "./db";
import { getSettings } from "./catalog";

export type SetupItem = { id: string; group: "must" | "nice"; title: string; why: string; href: string; cta: string; done: boolean; manual: boolean };

export async function manualDone(): Promise<Record<string, boolean>> {
  const r = await one("select value from settings where key = 'setup_manual'");
  try { return r?.value ? JSON.parse(r.value) : {}; } catch { return {}; }
}

/** The go-live checklist. Some steps are detected automatically; the rest the owner ticks off. */
export async function setupItems(): Promise<SetupItem[]> {
  const [s, man, owners] = await Promise.all([getSettings(), manualDone(), all("select password_hash from admins where role = 'owner'")]);
  const defaultPw = owners.some((a: any) => { try { return bcrypt.compareSync("admin123", a.password_hash); } catch { return false; } });
  const m = (id: string) => !!man[id];
  const items: SetupItem[] = [
    { id: "brand", group: "must", title: "Add your logo", why: "Customers see it in the header, emails and invoices.", href: "/admin/brand", cta: "Add logo", done: !!s.logo_url || m("brand"), manual: false },
    { id: "url", group: "must", title: "Set your real website address", why: "Needed for Google, share links and the affiliate links.", href: "/admin/brand", cta: "Set address", done: /^https?:\/\//.test(s.site_url || "") && !/yourdomain/.test(s.site_url || ""), manual: false },
    { id: "products", group: "must", title: "Replace the demo products with your own", why: "Add your real products, photos, prices and stock.", href: "/admin/products", cta: "Open products", done: m("products"), manual: true },
    { id: "password", group: "must", title: "Change the default admin password", why: "The starting password is public knowledge. Anyone could log in.", href: "/admin/users", cta: "Change password", done: !defaultPw, manual: false },
    { id: "payments", group: "must", title: "Turn on online payments (Razorpay)", why: "So customers can pay by UPI and cards. Cash on delivery works without it.", href: "/admin/integrations", cta: "Set up payments", done: s.razorpay_enabled === "1" && !!s.razorpay_key_id, manual: false },
    { id: "email", group: "must", title: "Set up email", why: "Order confirmations, shipping updates and password resets are sent by email.", href: "/admin/integrations", cta: "Set up email", done: s.email_enabled === "1" && !!s.smtp_user, manual: false },
    { id: "otp", group: "must", title: "Switch login codes out of test mode", why: "In test mode customers can't receive real codes by SMS or WhatsApp.", href: "/admin/integrations", cta: "Choose a provider", done: (s.otp_provider || "test") !== "test", manual: false },
    { id: "gst", group: "must", title: "Fill in your business & GST details", why: "These print on every invoice. Leave GSTIN empty if you aren't GST-registered, then tick this off.", href: "/admin/invoice-settings", cta: "Open invoice settings", done: !!s.gstin || m("gst"), manual: false },
    { id: "legal", group: "must", title: "Review your legal pages", why: "Privacy, terms, returns and shipping policy. Have them checked for your business.", href: "/admin/legal", cta: "Review pages", done: m("legal"), manual: true },
    { id: "whatsapp", group: "nice", title: "Add your WhatsApp number", why: "Shows the chat button and lets customers message you.", href: "/admin/brand", cta: "Add number", done: !!s.whatsapp, manual: false },
    { id: "alerts", group: "nice", title: "Choose where order alerts go", why: "Get an email or WhatsApp the moment an order arrives or stock runs low.", href: "/admin/integrations", cta: "Set alerts", done: !!s.alert_email || !!s.alert_whatsapp, manual: false },
    { id: "shipping", group: "nice", title: "Check shipping charges and delivery areas", why: "Flat charge, free-shipping amount, pincodes you don't deliver to.", href: "/admin/integrations", cta: "Check shipping", done: m("shipping"), manual: true },
    { id: "backups", group: "nice", title: "Keep automatic backups on", why: "A safe copy of your orders and products, saved regularly.", href: "/admin/backups", cta: "Open backups", done: s.backup_enabled === "1", manual: false },
    { id: "cron", group: "nice", title: "Add the hourly background job", why: "Sends refill reminders and pays affiliate commissions on time. The address is on the Backups page.", href: "/admin/backups", cta: "Get the address", done: m("cron"), manual: true },
    { id: "testorder", group: "nice", title: "Place one test order yourself", why: "Go through the shop like a customer to be sure it all works, then cancel it.", href: "/", cta: "Open the shop", done: m("testorder"), manual: true },
  ];
  return items;
}
