import type { Metadata } from "next";
import { DistrictPrintPage, districtPrintMetadata } from "@/components/pages/district-print-page";
import { districtStaticParams } from "@/components/pages/district-page";

export function generateStaticParams() {
  return districtStaticParams();
}

export async function generateMetadata({ params }: PageProps<"/es/district/[cds]/print">): Promise<Metadata> {
  return districtPrintMetadata("es", (await params).cds);
}

export default async function Page({ params }: PageProps<"/es/district/[cds]/print">) {
  const { cds } = await params;
  return <DistrictPrintPage locale="es" cds={cds} />;
}
