import { GuideShell } from "@/components/parents/guide-shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <GuideShell code="zh">{children}</GuideShell>;
}
