import type { Metadata } from "next";
import { ResearchPage } from "@/components/pages/research-page";
import { alternatesFor } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

export const metadata: Metadata = { title: getMessages("es").research.title, alternates: alternatesFor("es", "/research") };

export default function Page() {
  return <ResearchPage locale="es" />;
}
