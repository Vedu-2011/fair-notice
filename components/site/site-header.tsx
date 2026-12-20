import Link from "next/link";
import { LanguageSwitch } from "@/components/site/language-switch";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

const NAV_LINK =
  "rounded-sm underline decoration-on-door/40 decoration-2 underline-offset-[6px] transition-colors hover:decoration-on-door active:text-on-door-soft";

/** The door: a navy band with the name, four links and English/Español. On the home page the hero carries the same navy on. */
export function SiteHeader({ locale }: { locale: Locale }) {
  const m = getMessages(locale).common;
  const to = (path: string) => localePath(locale, path);
  return (
    <header className="bg-door text-on-door [--ring:var(--on-door)]">
      {/* Phones: name and English/Español on one row, the four links on the next. Laptops: one row. */}
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 px-5 pb-4 pt-5 lg:flex lg:gap-x-10 lg:py-6">
        <Link href={to("/")} className="whitespace-nowrap font-display text-[1.65rem] font-extrabold leading-none tracking-tight no-underline hover:underline sm:text-[2rem]">
          {m.siteName}
        </Link>
        <div className="lg:order-last">
          <LanguageSwitch label={m.switchLabel} />
        </div>
        <nav aria-label={m.navLabel} className="col-span-2 lg:ml-auto">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-base font-semibold sm:gap-x-7 sm:text-lg">
            <li><Link href={to("/")} className={NAV_LINK}>{m.nav.home}</Link></li>
            <li><Link href={to("/languages")} className={NAV_LINK}>{m.nav.languages}</Link></li>
            <li><Link href={to("/method")} className={NAV_LINK}>{m.nav.method}</Link></li>
            <li><Link href={to("/research")} className={NAV_LINK}>{m.nav.research}</Link></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
