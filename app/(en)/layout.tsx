import { PageShell, shellMetadata } from "@/components/site/page-shell";

export const metadata = shellMetadata("en");

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <PageShell locale="en">{children}</PageShell>;
}
