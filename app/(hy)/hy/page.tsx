import type { Metadata } from "next";
import { GuideBody } from "@/components/parents/guide-body";
import { guideAlternates, GUIDES } from "@/lib/content/parent-guides";

const guide = GUIDES.hy;

export const metadata: Metadata = {
  title: guide.text.title,
  description: guide.text.lead,
  alternates: guideAlternates("hy"),
};

export default function Page() {
  return <GuideBody guide={guide} />;
}
