import { getData } from "@/lib/data/load";
import { searchIndex } from "@/lib/data/derive";
import { LOCALES, type Locale } from "@/lib/i18n/locale";
import { packSearchItems } from "@/lib/search/payload";

// Built once per language at build time and served as a plain static file; the home page's search box fetches it on first use.
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function GET(_request: Request, { params }: RouteContext<"/search-index/[locale]">) {
  const { locale } = await params;
  if (!LOCALES.includes(locale as Locale)) return new Response("Not found", { status: 404 });
  return Response.json(packSearchItems(searchIndex(getData()), locale as Locale));
}
