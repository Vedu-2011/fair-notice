import Link from "next/link";
import { LanguageSwitch } from "@/components/site/language-switch";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

const NAV_LINK =
  "block rounded-[8px] px-2.5 py-1.5 no-underline transition-[background-color,transform] duration-150 hover:bg-on-door/10 active:scale-[0.97]";

/**
 * One floating capsule (house style): the logo chip and name, four links and English/Español. It floats over the navy hero
 * on the home page and over the wall elsewhere; the page keeps room for it at the top (--nav-room in globals.css).
 */
export function SiteHeader({ locale }: { locale: Locale }) {
  const m = getMessages(locale).common;
  const to = (path: string) => localePath(locale, path);
  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 sm:top-4">
      <div className="nav-capsule pointer-events-auto grid w-full max-w-[60rem] grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 rounded-[18px] bg-door/[0.97] px-3 py-2 text-on-door backdrop-blur-md [--ring:var(--on-door)] lg:flex lg:w-auto lg:gap-x-6 lg:px-3">
        <Link href={to("/")} className="flex items-center gap-2.5 whitespace-nowrap rounded-[10px] pr-2 no-underline">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-[9px] bg-hall-light font-display text-lg font-extrabold leading-none text-door">
            F
          </span>
          <span className="sr-only font-display text-xl font-extrabold leading-none tracking-tight min-[420px]:not-sr-only">{m.siteName}</span>
        </Link>
        <div className="lg:order-last">
          <LanguageSwitch label={m.switchLabel} />
        </div>
        <nav aria-label={m.navLabel} className="nav-scroll col-span-2 -mx-1 overflow-x-auto">
          <ul className="flex gap-x-0.5 whitespace-nowrap text-[0.95rem] font-semibold sm:text-base">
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
