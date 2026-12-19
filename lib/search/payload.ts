// The search box used to carry all ~7,300 districts and schools inside every home page (1.1 MB of HTML). Now the page carries
// none of them; the box fetches this small file the first time someone uses it. Safe in the browser: no data loading here.
import { localePath, type Locale } from "@/lib/i18n/locale";
import type { SearchItem } from "@/lib/data/derive";

/** Names once, then numbers pointing at them: a school is [kind, name, which district, which place]. kind 0 = district, 1 = school. */
export type SearchPayload = {
  districts: [name: string, cds: string][];
  places: string[];
  items: [kind: 0 | 1, name: string, district: number, place: number][];
};

/** The search box shows the place in the page's language: "Fremont, Alameda County" -> "Fremont, condado de Alameda". */
export const placeIn = (locale: Locale, place: string) =>
  locale === "es" ? place.replace(/(^|, )([^,]+) County$/, (_, lead: string, county: string) => `${lead}condado de ${county.trim()}`) : place;

function cdsOf(href: string): string {
  return href.slice(href.lastIndexOf("/") + 1);
}

/** Server side: squeeze the full list (already sorted by name) into the small file. `items` hold English places and /district/<cds> hrefs. */
export function packSearchItems(items: SearchItem[], locale: Locale): SearchPayload {
  const districts: SearchPayload["districts"] = [];
  const districtAt = new Map<string, number>();
  const places: string[] = [];
  const placeAt = new Map<string, number>();
  const indexOf = <T,>(table: Map<string, number>, list: T[], key: string, value: T) => {
    const known = table.get(key);
    if (known !== undefined) return known;
    list.push(value);
    table.set(key, list.length - 1);
    return list.length - 1;
  };
  const packed: SearchPayload["items"] = items.map((i) => {
    const cds = cdsOf(i.href);
    const district = indexOf(districtAt, districts, cds, [i.districtName, cds] as [string, string]);
    const place = indexOf(placeAt, places, i.place, placeIn(locale, i.place));
    return [i.kind === "district" ? 0 : 1, i.name, district, place];
  });
  return { districts, places, items: packed };
}

/** Browser side: the same SearchItem list the box always used, with hrefs in the page's language. */
export function unpackSearchItems(payload: SearchPayload, locale: Locale): SearchItem[] {
  return payload.items.map(([kind, name, district, place]) => {
    const [districtName, cds] = payload.districts[district];
    return { kind: kind === 0 ? "district" : "school", name, districtName, place: payload.places[place], href: localePath(locale, `/district/${cds}`) };
  });
}

/** A short "… Unified" district name keeps the placeholder from being cut off on a phone. */
export function searchExample(items: SearchItem[]): string | undefined {
  const unified = items.filter((i) => i.kind === "district" && i.name.endsWith(" Unified")).map((i) => i.name);
  return unified.length > 0 ? unified.reduce((a, b) => (b.length < a.length ? b : a)) : items[0]?.name;
}
