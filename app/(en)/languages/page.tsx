import type { Metadata } from "next";
import { LanguagesPage } from "@/components/pages/languages-page";
import { alternatesFor } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

export const metadata: Metadata = { title: getMessages("en").common.nav.languages, alternates: alternatesFor("en", "/languages") };

export default function Page() {
  return <LanguagesPage locale="en" />;
}
