import type { Metadata } from "next";
import { MethodPage } from "@/components/pages/method-page";
import { alternatesFor } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

export const metadata: Metadata = { title: getMessages("en").common.nav.method, alternates: alternatesFor("en", "/method") };

export default function Page() {
  return <MethodPage locale="en" />;
}
