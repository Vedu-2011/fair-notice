import type { Metadata } from "next";
import Link from "next/link";
import { formatDate } from "@/lib/content/format";
import { ISSUES_URL, PRIVACY_UPDATED, VERCEL_PRIVACY_URL } from "@/lib/content/privacy";
import { alternatesFor, localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

const LINK = "font-semibold text-primary underline";

export function privacyMetadata(locale: Locale): Metadata {
  const m = getMessages(locale).privacy;
  return { title: m.title, description: m.metaDescription, alternates: alternatesFor(locale, "/privacy") };
}

export function PrivacyPage({ locale }: { locale: Locale }) {
  const m = getMessages(locale).privacy;
  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h1 className="text-4xl sm:text-6xl">{m.title}</h1>
        <p className="max-w-[65ch] text-xl">{m.lead}</p>
        <p className="text-muted-foreground">{m.updated(formatDate(PRIVACY_UPDATED, locale))}</p>
      </section>
      {m.sections.map((s) => (
        <section key={s.id} aria-labelledby={`${s.id}-heading`} className="space-y-4">
          <h2 id={`${s.id}-heading`} className="text-3xl sm:text-4xl">{s.heading}</h2>
          {s.items.map((p) => <p key={p} className="max-w-[65ch]">{p}</p>)}
          {s.id === "host" ? (
            <p><a href={VERCEL_PRIVACY_URL} className={LINK} rel="noopener noreferrer">{m.vercelLink}</a></p>
          ) : null}
        </section>
      ))}
      <section aria-labelledby="contact-heading" className="space-y-4">
        <h2 id="contact-heading" className="text-3xl sm:text-4xl">{m.contactHeading}</h2>
        <p className="max-w-[65ch]">{m.contactBody}</p>
        <ul className="space-y-2">
          <li><Link href={localePath(locale, "/research#use")} className={LINK}>{m.contactEmail}</Link></li>
          <li><a href={ISSUES_URL} className={LINK} rel="noopener noreferrer">{m.contactIssues}</a></li>
        </ul>
      </section>
    </div>
  );
}
