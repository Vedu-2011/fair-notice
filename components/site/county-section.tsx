import { CountyMap, type MapCounty } from "@/components/site/county-map";
import { CA_COUNTY_PATHS, CA_MAP_SIZE } from "@/lib/data/ca-county-paths";
import { countyShares, SHARE_STEPS, SMALL_COUNTY_PAIRS, type CountyShare } from "@/lib/data/county-map";
import { formatNumber, plural } from "@/lib/content/format";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";
import { THRESHOLD_PERCENT, type DataSet, type District } from "@/lib/schema";
import { languageTables } from "@/lib/data/languages";

/** Diagonal stripes for "only English owed", the same look as the map's hatch pattern. */
const STRIPES = "repeating-linear-gradient(45deg, var(--muted) 0 3px, var(--input) 3px 4.4px)";

function byCounty(districts: District[]): Map<string, District[]> {
  const groups = new Map<string, District[]>();
  for (const d of districts) groups.set(d.county, [...(groups.get(d.county) ?? []), d]);
  return new Map([...groups.entries()].map(([county, list]) => [county, [...list].sort((a, b) => a.name.localeCompare(b.name))]));
}

function mapCounties(shares: Map<string, CountyShare>, listed: Set<string>, locale: Locale): MapCounty[] {
  const mm = getMessages(locale).home.map;
  const n = (x: number) => formatNumber(x, locale);
  return CA_COUNTY_PATHS.map(({ name, d }) => {
    const s = shares.get(name);
    if (!s) {
      return { name, d, id: null, fill: null, label: mm.linkLabelMissing(name), readout: { title: mm.countyName(name), lines: [mm.readoutMissing] } };
    }
    const districtsLine = mm.readoutDistricts(n(s.districtsOwing), n(s.districts), s.districtsOwing === 1);
    if (s.percent === null || s.step === null) {
      return { name, d, id: listed.has(name) ? s.id : null, fill: null, label: mm.linkLabelNone(name), readout: { title: mm.countyName(name), lines: [mm.readoutNone, districtsLine] } };
    }
    return {
      name,
      d,
      // Link only to rows the list below really has.
      id: listed.has(name) ? s.id : null,
      fill: SHARE_STEPS[s.step].fill,
      label: mm.linkLabel(name, n(s.found), n(s.required), s.percent),
      readout: { title: mm.countyName(name), lines: [mm.readoutFound(n(s.found), n(s.required), s.percent), districtsLine] },
    };
  });
}

function Legend({ locale }: { locale: Locale }) {
  const mm = getMessages(locale).home.map;
  const range = (min: number, max: number) => (min === max ? `${min}%` : `${min}–${max}%`);
  return (
    <div>
      <p id="county-legend" className="font-semibold">{mm.legendTitle}</p>
      <ul aria-labelledby="county-legend" className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
        {SHARE_STEPS.map((s) => (
          <li key={s.min} className="flex items-center gap-2">
            <span aria-hidden="true" className="inline-block size-5 shrink-0 rounded-sm" style={{ background: s.fill }} />
            {range(s.min, s.max)}
          </li>
        ))}
        <li className="col-span-2 flex items-center gap-2 sm:col-span-3">
          <span aria-hidden="true" className="inline-block size-5 shrink-0 rounded-sm" style={{ background: STRIPES }} />
          {mm.legendNone}
        </li>
      </ul>
    </div>
  );
}

/** "3 of 26 found · 20 districts" with a short bar; the bar is a picture of the words beside it, so screen readers skip it. */
function RowShare({ s, districts, locale }: { s: CountyShare | undefined; districts: string; locale: Locale }) {
  const mm = getMessages(locale).home.map;
  const pct = s?.percent ?? null;
  return (
    <span className="mt-1 flex flex-wrap items-center gap-x-2 text-base">
      {s && pct !== null ? (
        <>
          <span aria-hidden="true" className="relative h-2 w-12 shrink-0 overflow-hidden rounded-full bg-muted">
            <span className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </span>
          <span className="whitespace-nowrap tabular-nums">{mm.rowFound(formatNumber(s.found, locale), formatNumber(s.required, locale))}</span>
        </>
      ) : (
        <span>{mm.rowNone}</span>
      )}
      {/* Spanish words are longer: in the 3-column desktop grid the count always takes its own line (no leading dot there), so rows stay even. */}
      <span className={`whitespace-nowrap text-sm text-muted-foreground ${locale === "es" ? "lg:basis-full" : ""}`}>
        <span className={locale === "es" ? "lg:hidden" : undefined}>· </span>
        {districts}
      </span>
    </span>
  );
}

/** The home page's county map, its legend, and the full county list the map links into. */
export function CountySection({ data, locale }: { data: DataSet; locale: Locale }) {
  const h = getMessages(locale).home;
  const mm = h.map;
  const shares = new Map(countyShares(languageTables(data)?.counties ?? []).map((s) => [s.county, s]));
  const groups = byCounty(data.districts);
  const counties = [...groups.keys()].sort((a, b) => a.localeCompare(b));
  const small = [...shares.values()].filter((s) => s.required > 0 && s.required < SMALL_COUNTY_PAIRS).length;
  // Made-up sample data has no real counties; then the map would show all 58 as "nothing owed", so only the list is shown.
  const hasMap = CA_COUNTY_PATHS.some((p) => shares.has(p.name));

  return (
    <section aria-labelledby="map-heading" className="space-y-8">
      <div className="max-w-[65ch] space-y-3">
        <h2 id="map-heading" className="text-3xl sm:text-4xl">{mm.heading}</h2>
        {hasMap ? <p className="text-lg">{mm.intro(THRESHOLD_PERCENT)}</p> : null}
      </div>
      {hasMap ? (
        <CountyMap
          counties={mapCounties(shares, new Set(groups.keys()), locale)}
          width={CA_MAP_SIZE.width}
          height={CA_MAP_SIZE.height}
          mapLabel={mm.label}
          skipLabel={mm.skip}
          skipTo="county-list"
          hint={mm.hint}
        >
          <Legend locale={locale} />
          {small > 0 ? <p className="text-base text-muted-foreground">{mm.smallNote(formatNumber(small, locale), SMALL_COUNTY_PAIRS)}</p> : null}
        </CountyMap>
      ) : null}

      <details>
        <summary id="county-list" className="cursor-pointer">
          <h3 className="inline text-2xl sm:text-3xl">{mm.listHeading}</h3>
        </summary>
        <ul className="mt-4 grid items-start gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          {counties.map((county) => {
            const list = groups.get(county) ?? [];
            const s = shares.get(county);
            return (
              <li key={county}>
                <details id={s?.id} className="group rounded-md open:bg-card open:pb-3">
                  <summary className="cursor-pointer rounded-md px-3 py-2 hover:bg-muted">
                    <span className="text-lg font-semibold">{mm.countyName(county)}</span>
                    <RowShare s={s} districts={plural(list.length, h.district[0], h.district[1], locale)} locale={locale} />
                  </summary>
                  <ul className="space-y-1 px-3 pt-1">
                    {list.map((d) => (
                      <li key={d.cds}>
                        {/* Plain <a>: ~970 of these sit in closed lists, and <Link> would hydrate a client component for each. */}
                        <a href={localePath(locale, `/district/${d.cds}`)} className="text-lg text-primary underline">
                          {d.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            );
          })}
        </ul>
      </details>
    </section>
  );
}
