import Link from "next/link";
import { LanguageSwitch } from "@/components/site/language-switch";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

export function SiteHeader({ locale }: { locale: Locale }) {
  const m = getMessages(locale).common;
  const to = (path: string) => localePath(locale, path);
  return (
    <header className="bg-background">
      <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-x-8 gap-y-3 px-5 pb-4 pt-5">
        <div>
          <Link href={to("/")} className="block font-serif text-3xl font-bold leading-none tracking-tight no-underline hover:underline">
            {m.siteName}
          </Link>
          <p className="mt-1 text-base text-muted-foreground">{m.tagline}</p>
        </div>
        <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
          <nav aria-label={m.navLabel}>
            <ul className="flex flex-wrap gap-x-6 gap-y-1 text-lg font-semibold">
              <li><Link href={to("/")} className="underline decoration-2 underline-offset-4 hover:text-primary">{m.nav.home}</Link></li>
              <li><Link href={to("/languages")} className="underline decoration-2 underline-offset-4 hover:text-primary">{m.nav.languages}</Link></li>
              <li><Link href={to("/method")} className="underline decoration-2 underline-offset-4 hover:text-primary">{m.nav.method}</Link></li>
            </ul>
          </nav>
          <LanguageSwitch label={m.switchLabel} />
        </div>
      </div>
      <div aria-hidden="true" className="mx-auto h-1 max-w-5xl bg-foreground/85 px-5 [background-clip:content-box]" />
    </header>
  );
}
