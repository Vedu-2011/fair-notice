import type { Metadata } from "next";
import { GuideBody } from "@/components/parents/guide-body";
import { guideAlternates, GUIDES } from "@/lib/content/parent-guides";

const guide = GUIDES.vi;

export const metadata: Metadata = {
  title: guide.text.title,
  description: guide.text.lead,
  alternates: guideAlternates("vi"),
};

export default function Page() {
  return <GuideBody guide={guide} />;
}
