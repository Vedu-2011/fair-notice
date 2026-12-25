import type { Metadata } from "next";
import { PageShell } from "@/components/site/page-shell";
import { NotFoundBody } from "@/components/site/not-found-body";
import { getMessages } from "@/messages";

export const metadata: Metadata = { robots: { index: false }, title: getMessages("en").common.notFound.title };

/** Any address that matches no page. It cannot know the reader's language, so it says it in both. */
export default function GlobalNotFound() {
  return (
    <PageShell locale="en">
      <NotFoundBody locale="en" />
      <div lang="es" className="mt-10">
        <NotFoundBody locale="es" heading="h2" />
      </div>
    </PageShell>
  );
}
