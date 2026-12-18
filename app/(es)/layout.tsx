import { PageShell, shellMetadata } from "@/components/site/page-shell";

export const metadata = shellMetadata("es");

export default function SpanishLayout({ children }: { children: React.ReactNode }) {
  return <PageShell locale="es">{children}</PageShell>;
}
