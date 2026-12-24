import Link from "next/link";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

export function NotFoundBody({ locale, heading = "h1" }: { locale: Locale; heading?: "h1" | "h2" }) {
  const m = getMessages(locale).common.notFound;
  const Heading = heading;
  return (
    <div className="space-y-4">
      <Heading className="text-4xl font-bold">{m.title}</Heading>
      <p>{m.body}</p>
      <p><Link href={localePath(locale, "/#find")} className="text-primary underline">{m.back}</Link></p>
    </div>
  );
}
