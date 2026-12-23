import Link from "next/link";
import { LanguageSwitch } from "@/components/site/language-switch";
import { NavMenu } from "@/components/site/nav-menu";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

const NAV_LINK =
  "block rounded-[8px] px-3 py-3 no-underline transition-[background-color,transform] duration-150 hover:bg-on-door/10 active:scale-[0.97] lg:px-2.5 lg:py-1.5";

/**
 * One floating capsule, one row at every width: the logo chip and name, four links (behind "Menu" on phones) and the
 * language switch. The page keeps room for it at the top (--nav-room in globals.css). It slides away while the reader
 * scrolls down and comes back on the way up or when anything in it gets keyboard focus (html.nav-away).
 */
export function SiteHeader({ locale }: { locale: Locale }) {
  const m = getMessages(locale).common;
  const to = (path: string) => localePath(locale, path);
  return (
    <header className="site-header pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 sm:top-4">
      <div className="nav-capsule pointer-events-auto relative flex w-full items-center gap-x-2 rounded-[18px] bg-door/[0.97] px-2.5 py-2 text-on-door [--ring:var(--on-door)] sm:w-auto sm:gap-x-4 lg:gap-x-6">
        <Link href={to("/")} className="mr-auto flex items-center gap-2.5 whitespace-nowrap rounded-[10px] pr-2 no-underline">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-[9px] bg-hall-light font-display text-lg font-extrabold leading-none text-door">
            F
          </span>
          <span className="font-display text-lg font-extrabold leading-none tracking-tight sm:text-xl">{m.siteName}</span>
        </Link>
        <NavMenu label={m.navLabel} menuWord={m.menu}>
          <ul className="grid gap-x-0.5 whitespace-nowrap lg:flex">
            <li><Link href={to("/")} className={NAV_LINK}>{m.nav.home}</Link></li>
            <li><Link href={to("/languages")} className={NAV_LINK}>{m.nav.languages}</Link></li>
            <li><Link href={to("/method")} className={NAV_LINK}>{m.nav.method}</Link></li>
            <li><Link href={to("/research")} className={NAV_LINK}>{m.nav.research}</Link></li>
          </ul>
        </NavMenu>
        <LanguageSwitch label={m.switchLabel} />
      </div>
    </header>
  );
}
