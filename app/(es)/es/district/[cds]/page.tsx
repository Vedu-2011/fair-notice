import type { Metadata } from "next";
import { DistrictPage, districtMetadata, districtStaticParams } from "@/components/pages/district-page";

// Built ahead of time. An address that is not a district waits for its answer, so it gets a real 404 instead of a 200.
export const ensureStatic = "navigation";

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
