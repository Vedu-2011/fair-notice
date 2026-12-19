import type { Metadata } from "next";
import { DataPage } from "@/components/pages/data-page";
import { alternatesFor } from "@/lib/i18n/locale";

export const metadata: Metadata = {
  title: "Open data",
  description: "Release v1 of the Fair Notice data: verdicts, school counts, evidence web addresses, codebook, datasheet and checksums.",
  alternates: alternatesFor("en", "/data"),
};

export default function Page() {
  return <DataPage locale="en" />;
}
