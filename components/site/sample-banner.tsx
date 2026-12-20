import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

export function SampleBanner({ locale }: { locale: Locale }) {
  return (
    <div role="note" className="bg-sample-bg text-sample-fg">
      <p className="mx-auto max-w-6xl px-5 py-3 text-lg font-semibold">{getMessages(locale).common.sampleBanner}</p>
    </div>
  );
}
