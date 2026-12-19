import Link from "next/link";
import { LanguageSwitch } from "@/components/site/language-switch";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

export function SiteHeader({ locale }: { locale: Locale }) {
  const m = getMessages(locale).common;
  const to = (path: string) => localePath(locale, path);
  return (
    <header className="bg-background">
      {/* Phones: name and English/Español on one row, the links on the next. Tablets: one wrapping row. Laptops and up: name and
          tagline on the left, English/Español above the links on the right, so nothing drops onto a row of its own. */}
      <div className="mx-auto grid max-w-5xl grid-cols-[1fr_auto] items-end gap-x-6 gap-y-3 px-5 pb-4 pt-5 sm:flex sm:flex-wrap sm:gap-x-8 lg:grid lg:gap-x-10 lg:gap-y-2">
        <div className="lg:row-span-2">
          <Link href={to("/")} className="block font-serif text-[1.625rem] font-bold leading-none tracking-tight no-underline hover:underline sm:text-3xl">
            {m.siteName}
          </Link>
          <p className="mt-1 hidden text-base text-muted-foreground sm:block">{m.tagline}</p>
        </div>
        <div className="sm:order-last lg:order-none lg:justify-self-end">
          <LanguageSwitch label={m.switchLabel} />
        </div>
        <nav aria-label={m.navLabel} className="col-span-2 sm:ml-auto lg:col-span-1 lg:col-start-2 lg:ml-0">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-base font-semibold sm:gap-x-6 sm:text-lg lg:justify-end">
            <li><Link href={to("/")} className="underline decoration-2 underline-offset-4 hover:text-primary">{m.nav.home}</Link></li>
            <li><Link href={to("/languages")} className="underline decoration-2 underline-offset-4 hover:text-primary">{m.nav.languages}</Link></li>
            <li><Link href={to("/method")} className="underline decoration-2 underline-offset-4 hover:text-primary">{m.nav.method}</Link></li>
            <li><Link href={to("/research")} className="underline decoration-2 underline-offset-4 hover:text-primary">{m.nav.research}</Link></li>
          </ul>
        </nav>
      </div>
      <div aria-hidden="true" className="mx-auto h-1 max-w-5xl bg-foreground/85 px-5 [background-clip:content-box]" />
    </header>
  );
}
