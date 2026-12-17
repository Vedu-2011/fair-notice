import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Source_Serif_4 } from "next/font/google";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { SampleBanner } from "@/components/site/sample-banner";
import { getData } from "@/lib/data/load";
import "./globals.css";

// Body: Atkinson Hyperlegible Next, made by the Braille Institute so letters like I, l and 1 never look alike (an accessibility choice).
// Headlines: Source Serif 4, a plain newspaper serif.
const sans = Atkinson_Hyperlegible_Next({ variable: "--font-sans", subsets: ["latin"] });
const serif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"], axes: ["opsz"] });

export const metadata: Metadata = {
  title: { default: "Fair Notice", template: "%s · Fair Notice" },
  description: "Checks whether California school districts post required parent notices in the languages their families speak, and whether screen readers can read them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const { manifest } = getData();
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col text-lg leading-relaxed">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-lg focus:font-semibold">
          Skip to main content
        </a>
        <SiteHeader />
        {manifest.madeUp ? <SampleBanner /> : null}
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-5 pb-12 pt-8 sm:pt-12 focus:outline-none">
          {children}
        </main>
        <SiteFooter manifest={manifest} />
      </body>
    </html>
  );
}
