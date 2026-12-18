import type { Metadata } from "next";
import { DistrictPage, districtMetadata, districtStaticParams } from "@/components/pages/district-page";

export function generateStaticParams() {
  return districtStaticParams();
}

export async function generateMetadata({ params }: PageProps<"/district/[cds]">): Promise<Metadata> {
  return districtMetadata("en", (await params).cds);
}

export default async function Page({ params }: PageProps<"/district/[cds]">) {
  const { cds } = await params;
  return <DistrictPage locale="en" cds={cds} />;
}
