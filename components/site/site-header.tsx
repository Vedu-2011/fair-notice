import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4">
        <Link href="/" className="text-2xl font-bold tracking-tight no-underline hover:underline">
          Fair Notice
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-lg">
            <li><Link href="/" className="underline-offset-4 hover:underline">Find a district</Link></li>
            <li><Link href="/languages" className="underline-offset-4 hover:underline">By language</Link></li>
            <li><Link href="/method" className="underline-offset-4 hover:underline">How it works</Link></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
