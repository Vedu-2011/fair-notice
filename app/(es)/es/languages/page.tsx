import type { Metadata } from "next";
import { LanguagesPage } from "@/components/pages/languages-page";
import { alternatesFor } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

export const metadata: Metadata = { title: getMessages("es").common.nav.languages, alternates: alternatesFor("es", "/languages") };

export default function Page() {
  return <LanguagesPage locale="es" />;
}
