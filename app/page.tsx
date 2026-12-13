import Link from "next/link";
import { DistrictSearch } from "@/components/site/district-search";
import { getData } from "@/lib/data/load";
import { searchIndex, summary } from "@/lib/data/derive";
import { formatNumber, plural } from "@/lib/content/format";
import { THRESHOLD_PERCENT } from "@/lib/schema";

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <li className="rounded-2xl bg-card p-5 shadow-sm">
      <p className="text-4xl font-bold">{value}</p>
      <p className="mt-1 text-lg text-muted-foreground">{label}</p>
    </li>
  );
}

export default function HomePage() {
  const data = getData();
  const s = summary(data);
  const items = searchIndex(data);

  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
          When {THRESHOLD_PERCENT}% of a school&apos;s families speak one language, California law says parent notices must be in that language too.
          Fair Notice checks whether districts post them.
        </h1>
        <p className="max-w-3xl text-xl">
          For each district, I look for the yearly notice of parent rights in every language the law requires, and check whether a
          screen reader can read it.
        </p>
      </section>

      <section aria-labelledby="search-heading" className="rounded-3xl bg-accent p-6 sm:p-8">
        <h2 id="search-heading" className="sr-only">Search</h2>
        <DistrictSearch items={items} />
      </section>

      <section aria-labelledby="numbers-heading" className="space-y-4">
        <h2 id="numbers-heading" className="text-3xl font-bold">What the check found so far</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Stat value={formatNumber(s.districtsOwingALanguage)} label={`of ${plural(s.districts, "district", "districts")} have a school at ${THRESHOLD_PERCENT}% or more for a language`} />
          <Stat value={formatNumber(s.requiredPairs)} label="district and language pairs where a translated notice is required" />
          <Stat value={formatNumber(s.verdicts.Found)} label="found posted online in that language" />
          <Stat value={formatNumber(s.verdicts["Not found online"])} label="not found online in that language" />
          <Stat value={formatNumber(s.verdicts["Can't tell"])} label="can't tell (site blocked or unreadable)" />
          <Stat value={`${formatNumber(s.pdfsScreenReaderReady)} of ${formatNumber(s.pdfsChecked)}`} label="posted PDFs that pass the basic screen reader checks" />
        </ul>
        {s.notChecked > 0 ? <p>{plural(s.notChecked, "pair is", "pairs are")} not checked yet.</p> : null}
      </section>

      <section aria-labelledby="all-heading" className="space-y-4">
        <h2 id="all-heading" className="text-3xl font-bold">All districts</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {[...data.districts].sort((a, b) => a.name.localeCompare(b.name)).map((d) => (
            <li key={d.cds}>
              <Link href={`/district/${d.cds}`} className="block rounded-xl bg-card px-4 py-3 text-lg font-semibold underline shadow-sm hover:bg-accent">
                {d.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <p>
        <Link href="/method" className="text-xl font-semibold text-primary underline">How the check works, and its limits</Link>
      </p>
    </div>
  );
}
