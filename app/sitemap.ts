import type { MetadataRoute } from "next";
import { getData } from "@/lib/data/load";
import { LOCALES, localePath } from "@/lib/i18n/locale";
import { SITE_URL } from "@/lib/site";

const PAGES = ["/", "/languages", "/method", "/research", "/privacy"] as const;

/** Every page meant to be found, in both languages. The print pages are left out: they are handouts and say noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...PAGES, ...getData().districts.map((d) => `/district/${d.cds}`)];
  return LOCALES.flatMap((locale) => paths.map((p) => ({ url: new URL(localePath(locale, p), SITE_URL).href })));
}
