import type { Metadata } from "next";
import { DataPage } from "@/components/pages/data-page";
import { alternatesFor } from "@/lib/i18n/locale";

export const metadata: Metadata = {
  title: "Datos abiertos (en inglés)",
  alternates: alternatesFor("es", "/data"),
};

export default function Page() {
  return <DataPage locale="es" />;
}
