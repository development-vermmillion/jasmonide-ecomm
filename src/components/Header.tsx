import Link from "next/link";
import { all } from "@/lib/db";
import { getSettings, getCategories, images, placeholder } from "@/lib/catalog";
import { getCustomer } from "@/lib/customer-auth";
import { User } from "lucide-react";
import { CartButton } from "./CartDrawer";
import MobileMenu from "./MobileMenu";
import SearchBox from "./SearchBox";
import ThemeToggle from "./ThemeToggle";
import HeaderShell from "./HeaderShell";
import { MegaMenu, NavDropdown, type DropItem } from "./HeaderNav";
import { WishlistLink } from "./wishlist";
import { WhatsAppIcon } from "./social";

const iconBtn = "h-10 min-w-10 items-center justify-center gap-2 rounded-full px-2.5 text-[13.5px] font-medium transition hover:bg-lilac/70 xl:px-3";

export default async function Header() {
  const [s, cats, feat, me] = await Promise.all([
    getSettings(),
    getCategories(),
    all(`select id, name, slug, images, category_id, type, price, sale_price,
           (select min(coalesce(v.sale_price, v.price)) from variants v where v.product_id = products.id) as vmin
         from products where status='published' order by featured desc, id desc limit 120`),
    getCustomer(),
  ]);
  const f = {
    combos: s.combos_enabled === "1", sale: s.sale_enabled === "1", track: s.track_enabled === "1", accounts: s.accounts_enabled === "1",
    wishlist: s.wishlist_enabled === "1", custom: s.custom_enabled === "1", theme: s.theme_toggle_enabled === "1", search: s.search_enabled === "1", blog: s.blog_enabled === "1",
    box: s.box_enabled === "1", quiz: s.quiz_enabled === "1", gift: s.giftcards_enabled === "1", faq: s.faq_enabled === "1",
  };
  const deals: DropItem[] = [
    f.combos && { href: "/combos", label: "Combos & kits", desc: "Bundles that save you more", icon: "combos" },
    f.box && { href: "/build-a-box", label: "Build a gift box", desc: "Pick every piece yourself", icon: "box" },
    f.gift && { href: "/gift-card", label: "Gift cards", desc: "Check a balance or send one", icon: "gift" },
    f.sale && { href: "/sale", label: "Sale", desc: "Small savings, big gratitude", icon: "sale", tone: "sale" },
  ].filter(Boolean) as DropItem[];
  const explore: DropItem[] = [
    f.custom && { href: "/custom", label: "Custom orders", desc: "Favours, gifts, made for you", icon: "custom" },
    f.quiz && { href: "/mood-finder", label: "Mood finder", desc: "Find your scent in 30 seconds", icon: "quiz" },
    f.blog && { href: "/blog", label: "Journal", desc: "Stories, tips and how-tos", icon: "blog" },
    f.faq && { href: "/faq", label: "FAQ", desc: "Shipping, returns, payments", icon: "faq" },
    f.track && { href: "/track", label: "Track your order", desc: "See where your parcel is", icon: "track" },
  ].filter(Boolean) as DropItem[];
  const mega = cats.map((c: any) => ({
    id: c.id, name: c.name, slug: c.slug, description: c.description || "", count: c.product_count ?? 0, image: c.image || placeholder(c.name),
    products: feat.filter((p: any) => p.category_id === c.id).slice(0, 4).map((p: any) => {
      const variable = p.type === "variable";
      return { id: p.id, name: p.name, slug: p.slug, image: images(p)[0], from: variable, price: variable ? Number(p.vmin ?? 0) : Number(p.sale_price || p.price) };
    }),
  }));

  const announcement = s.announcement_enabled === "1" ? (
    <div className="bg-lilac px-4 py-2.5 text-center text-[11.5px] font-medium leading-snug text-ink sm:text-[13px] sm:leading-none">
      <p className="mx-auto max-w-7xl sm:truncate">
        <span>{s.announcement}</span>
        {s.whatsapp && <a href={`https://wa.me/${s.whatsapp}`} target="_blank" className="ml-4 hidden whitespace-nowrap font-semibold underline underline-offset-2 md:inline"><WhatsAppIcon size={13} className="mr-1 inline -mt-0.5" />Bulk order enquiries</a>}
      </p>
    </div>
  ) : null;

  return (
    <HeaderShell announcement={announcement}>
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 sm:px-6 lg:h-[72px] lg:grid-cols-[auto_1fr_auto] lg:gap-6">
        <div className="justify-self-start lg:hidden"><MobileMenu cats={mega.map((c: any) => ({ name: c.name, slug: c.slug, image: c.image }))} flags={f} whatsapp={s.whatsapp} storeName={s.store_name} /></div>

        <Link href="/" aria-label={s.store_name} className="h-serif flex items-center justify-self-center text-[21px] font-semibold tracking-tight sm:text-2xl lg:justify-self-start">
          {s.logo_url ? <img src={s.logo_url} alt={s.store_name} className="h-8 w-auto max-w-[150px] object-contain sm:h-9" /> : s.store_name}
        </Link>

        <nav aria-label="Main" className="hidden h-full items-center justify-center gap-0.5 lg:flex">
          <MegaMenu cats={mega} />
          <NavDropdown label="Gifts & deals" items={deals} dot={f.sale} />
          <NavDropdown label="Explore" items={explore} />
        </nav>

        <div className="flex items-center gap-0.5 justify-self-end sm:gap-1 xl:gap-1.5">
          {f.search && <SearchBox cats={mega.map((c: any) => ({ name: c.name, slug: c.slug }))} />}
          {f.wishlist && <span className="hidden sm:block"><WishlistLink /></span>}
          {f.accounts && <Link href={me ? "/account" : "/account/login"} aria-label="Account" title={me ? me.name : "Sign in"} className={`${iconBtn} flex`}><User size={20} className={me ? "text-plum" : ""} /><span className="hidden max-w-[90px] truncate xl:inline">{me ? String(me.name).split(" ")[0] : "Sign in"}</span></Link>}
          {f.theme && <span className="hidden sm:block"><ThemeToggle /></span>}
          <span className="ml-1"><CartButton /></span>
        </div>
      </div>
    </HeaderShell>
  );
}
