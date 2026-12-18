import type { Metadata } from "next";
import { DistrictPage, districtMetadata, districtStaticParams } from "@/components/pages/district-page";

export function generateStaticParams() {
  return districtStaticParams();
}

export async function generateMetadata({ params }: PageProps<"/es/district/[cds]">): Promise<Metadata> {
  return districtMetadata("es", (await params).cds);
}

export default async function Page({ params }: PageProps<"/es/district/[cds]">) {
  const { cds } = await params;
  return <DistrictPage locale="es" cds={cds} />;
}
