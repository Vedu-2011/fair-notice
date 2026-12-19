import type { Metadata } from "next";
import { DistrictPrintPage, districtPrintMetadata } from "@/components/pages/district-print-page";
import { districtStaticParams } from "@/components/pages/district-page";

export function generateStaticParams() {
  return districtStaticParams();
}

export async function generateMetadata({ params }: PageProps<"/district/[cds]/print">): Promise<Metadata> {
  return districtPrintMetadata("en", (await params).cds);
}

export default async function Page({ params }: PageProps<"/district/[cds]/print">) {
  const { cds } = await params;
  return <DistrictPrintPage locale="en" cds={cds} />;
}
