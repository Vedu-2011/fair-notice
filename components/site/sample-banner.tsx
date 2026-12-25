import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

export function SampleBanner({ locale }: { locale: Locale }) {
  return (
    <aside className="bg-sample-bg text-sample-fg">
      <p role="note" className="mx-auto max-w-5xl px-5 py-3 text-lg font-semibold">{getMessages(locale).common.sampleBanner}</p>
    </aside>
  );
}
