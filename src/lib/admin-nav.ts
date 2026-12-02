/** One place that describes every admin page: where it lives, what it does, and how it is grouped.
 *  The sidebar, the tab bars, the "what's this page?" help and the Ctrl+K search all read from here. */
export type AdminPage = { href: string; label: string; help: string; keywords?: string; simple?: boolean };
export type AdminHub = { id: string; label: string; icon: string; section: string; simple: boolean; pages: AdminPage[] };

export const HUBS: AdminHub[] = [
  { id: "dashboard", label: "Dashboard", icon: "LayoutDashboard", section: "Today", simple: true, pages: [
    { href: "/admin", label: "Dashboard", simple: true, keywords: "home overview sales today summary", help: "Your shop at a glance: sales, orders and what needs your attention today." },
  ] },
  { id: "setup", label: "Setup guide", icon: "ListChecks", section: "Today", simple: true, pages: [
    { href: "/admin/setup", label: "Setup guide", simple: true, keywords: "checklist go live launch start first steps", help: "A step-by-step list to get your shop ready to take real orders. Tick things off as you go." },
  ] },
  { id: "orders", label: "Orders", icon: "ShoppingCart", section: "Run the shop", simple: true, pages: [
    { href: "/admin/orders", label: "Orders", simple: true, keywords: "shipping packing delivery invoice parcels status", help: "See every order, pack it, mark it shipped and delivered, and print invoices." },
    { href: "/admin/returns", label: "Returns & refunds", simple: true, keywords: "refund return exchange", help: "Customers asking to return an item or get money back. Approve or decline here." },
    { href: "/admin/custom-orders", label: "Custom orders", simple: true, keywords: "made to order wedding favours gifting requests quote", help: "Made-to-order requests from your “Made just for you” page. Send a quote and track each one." },
    { href: "/admin/payments", label: "Payments", simple: false, keywords: "razorpay upi cod money received", help: "Every payment received, and which orders are still unpaid." },
  ] },
  { id: "customers", label: "Customers", icon: "Users", section: "Run the shop", simple: true, pages: [
    { href: "/admin/customers", label: "Customers", simple: true, keywords: "people buyers accounts wallet", help: "Everyone who has an account or has ordered. Open a person to see their orders and wallet." },
    { href: "/admin/reviews", label: "Reviews", simple: true, keywords: "ratings feedback approve", help: "Reviews customers have written. Approve the good ones so they show on the product page." },
    { href: "/admin/inbox", label: "Inbox & leads", simple: true, keywords: "messages contact enquiries newsletter emails", help: "Messages from the contact form, bulk-order enquiries and newsletter sign-ups." },
    { href: "/admin/assistant", label: "AI assistant", simple: false, keywords: "maya chatbot chat", help: "Settings for “Ask Maya”, the chat helper that answers shoppers' questions." },
  ] },
  { id: "products", label: "Products", icon: "Package", section: "Run the shop", simple: true, pages: [
    { href: "/admin/products", label: "Products", simple: true, keywords: "items catalogue add new price photos", help: "Everything you sell. Add products, change prices, photos and descriptions." },
    { href: "/admin/products?type=combo", label: "Combos", simple: true, keywords: "bundles kits sets", help: "Bundles of products sold together at one price." },
    { href: "/admin/categories", label: "Categories", simple: true, keywords: "collections groups menu", help: "The groups that organise your shop (and the Shop menu)." },
    { href: "/admin/inventory", label: "Stock", simple: true, keywords: "inventory quantity low stock restock", help: "How many of each item you have. Fix counts and see what's running low." },
    { href: "/admin/import-export", label: "Import / export", simple: false, keywords: "csv excel spreadsheet bulk upload download", help: "Add or update many products at once from a spreadsheet, or download your data." },
  ] },
  { id: "offers", label: "Offers", icon: "Percent", section: "Run the shop", simple: true, pages: [
    { href: "/admin/offers", label: "Sale prices", simple: true, keywords: "discount sale offer festival", help: "Put products or whole categories on sale for a while." },
    { href: "/admin/coupons", label: "Coupons", simple: true, keywords: "discount codes promo voucher", help: "Codes customers type at checkout for money off or free shipping." },
    { href: "/admin/bulk", label: "Bulk discounts", simple: false, keywords: "wholesale quantity tier buy more save", help: "Automatic discounts when someone buys more of the same item." },
  ] },
  { id: "rewards", label: "Rewards", icon: "Gift", section: "Grow", simple: false, pages: [
    { href: "/admin/loyalty", label: "Loyalty & referrals", simple: false, keywords: "points refer friend rules", help: "Rules for points, friend referrals, gift cards and refill plans." },
    { href: "/admin/gift-cards", label: "Gift cards & credit", simple: false, keywords: "voucher wallet balance store credit", help: "Create gift cards and give store credit to a customer." },
    { href: "/admin/subscriptions", label: "Refill plans", simple: false, keywords: "subscribe save reminders repeat", help: "Customers who asked for a reminder to reorder. See who's due." },
    { href: "/admin/affiliates", label: "Affiliates", simple: false, keywords: "referral link commission partners creators influencers", help: "People who share your products with their own link and earn a commission." },
  ] },
  { id: "reports", label: "Reports", icon: "BarChart3", section: "Grow", simple: true, pages: [
    { href: "/admin/reports", label: "Sales reports", simple: true, keywords: "revenue download gst tax export", help: "Sales by day, product and category. Download for your accountant." },
    { href: "/admin/insights", label: "Insights", simple: false, keywords: "analytics visitors popular wishlist funnel", help: "What visitors look at, like and add to their bag, so you know what to focus on." },
    { href: "/admin/heatmap", label: "Click heatmap", simple: false, keywords: "clicks attention scroll", help: "See where people click on your pages, drawn over the real page." },
    { href: "/admin/sources", label: "Where customers come from", simple: false, keywords: "traffic utm instagram google abandoned carts sources", help: "Which channels bring customers, plus abandoned carts you can win back." },
  ] },
  { id: "content", label: "Website content", icon: "Home", section: "Grow", simple: true, pages: [
    { href: "/admin/homepage", label: "Homepage content", simple: true, keywords: "text banner hero copy about story pages", help: "Change the words on your homepage, the About section and the custom-orders page." },
    { href: "/admin/blog", label: "Blog", simple: true, keywords: "journal articles posts", help: "Write articles that bring visitors from Google." },
    { href: "/admin/faqs", label: "FAQs", simple: true, keywords: "questions answers help", help: "Common questions and answers shown on your FAQ page." },
    { href: "/admin/legal", label: "Legal pages", simple: true, keywords: "privacy terms returns policy shipping policy", help: "Privacy, terms, returns and shipping policy pages. Have them reviewed before launch." },
    { href: "/admin/reels", label: "Instagram reels", simple: false, keywords: "videos social", help: "Reels shown on your homepage. Paste an Instagram link." },
  ] },
  { id: "settings", label: "Settings", icon: "Settings", section: "Setup", simple: true, pages: [
    { href: "/admin/settings", label: "Settings & switches", simple: true, keywords: "features on off turn disable enable", help: "Turn features on or off. Every feature of the shop has a switch here." },
    { href: "/admin/brand", label: "Brand, SEO & AI", simple: true, keywords: "logo name website address google colours whatsapp number", help: "Your store name, logo, website address, WhatsApp number and Google/AI search info." },
    { href: "/admin/invoice-settings", label: "Invoice & GST", simple: true, keywords: "gstin tax bill business address", help: "Business and GST details printed on every invoice." },
    { href: "/admin/integrations", label: "Integrations", simple: true, keywords: "razorpay email smtp whatsapp otp shipping delivery pincode alerts google login", help: "Connect payments, email, WhatsApp, login codes, delivery areas and alerts." },
    { href: "/admin/marketing", label: "Marketing & tools", simple: false, keywords: "pixel analytics popup tracking feeds", help: "Google Analytics, Meta Pixel, pop-ups and product feeds." },
    { href: "/admin/backups", label: "Backups", simple: false, keywords: "restore download database cron", help: "Safe copies of your shop data. Download one or restore it." },
    { href: "/admin/users", label: "Team & roles", simple: false, keywords: "staff users password access", help: "Add people to help run the shop and choose what each can see." },
  ] },
];

export const ALL_PAGES = HUBS.flatMap((h) => h.pages.map((p) => ({ ...p, hub: h })));

/** Which page (and hub) does this URL belong to? Longest match wins; ?type=combo selects Combos. */
export function findPage(path: string, type?: string | null) {
  let best: (typeof ALL_PAGES)[number] | null = null, bestLen = -1;
  for (const p of ALL_PAGES) {
    const [base, q] = p.href.split("?");
    const hit = base === "/admin" ? path === "/admin" : path === base || path.startsWith(base + "/");
    if (!hit) continue;
    const wantCombo = q?.includes("type=combo");
    if (base === "/admin/products" && (type === "combo") !== !!wantCombo) continue;
    if (base.length > bestLen) { best = p; bestLen = base.length; }
  }
  return best;
}
