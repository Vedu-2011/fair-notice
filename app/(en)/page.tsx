import type { Metadata } from "next";
import { HomePage } from "@/components/pages/home-page";
import { alternatesFor } from "@/lib/i18n/locale";

export const metadata: Metadata = { alternates: alternatesFor("en", "/") };

export default function Page() {
  return <HomePage locale="en" />;
}
