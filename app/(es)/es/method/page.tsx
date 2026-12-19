import type { Metadata } from "next";
import { MethodPage } from "@/components/pages/method-page";
import { alternatesFor } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

export const metadata: Metadata = { title: getMessages("es").common.nav.method, alternates: alternatesFor("es", "/method") };

export default function Page() {
  return <MethodPage locale="es" />;
}
