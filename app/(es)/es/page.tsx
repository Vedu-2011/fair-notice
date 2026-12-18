import type { Metadata } from "next";
import { HomePage } from "@/components/pages/home-page";
import { alternatesFor } from "@/lib/i18n/locale";

export const metadata: Metadata = { alternates: alternatesFor("es", "/") };

export default function Page() {
  return <HomePage locale="es" />;
}
