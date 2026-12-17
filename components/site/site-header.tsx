import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="bg-background">
      <div aria-hidden="true" className="h-1.5 bg-primary" />
      <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-x-8 gap-y-3 px-5 pb-4 pt-5">
        <Link href="/" className="group no-underline">
          <span className="block font-serif text-3xl font-bold leading-none tracking-tight group-hover:underline">Fair Notice</span>
          <span className="mt-1 block text-base text-muted-foreground">California parent notices, checked district by district</span>
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-lg font-semibold">
            <li><Link href="/" className="underline decoration-2 underline-offset-4 hover:text-primary">Find a district</Link></li>
            <li><Link href="/languages" className="underline decoration-2 underline-offset-4 hover:text-primary">By language</Link></li>
            <li><Link href="/method" className="underline decoration-2 underline-offset-4 hover:text-primary">How it works</Link></li>
          </ul>
        </nav>
      </div>
      <div aria-hidden="true" className="mx-auto h-1 max-w-5xl bg-foreground/85 px-5 [background-clip:content-box]" />
    </header>
  );
}
