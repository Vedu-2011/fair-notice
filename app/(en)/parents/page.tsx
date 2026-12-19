import type { Metadata } from "next";
import { GuideBody } from "@/components/parents/guide-body";
import { fillGuide, guideAlternates, GUIDE_EN } from "@/lib/content/parent-guides";

export const metadata: Metadata = {
  title: fillGuide(GUIDE_EN.title, { language: "your language" }),
  description: fillGuide(GUIDE_EN.lead, {}),
  alternates: guideAlternates("en"),
};

export default function Page() {
  return <GuideBody guide="en" />;
}
