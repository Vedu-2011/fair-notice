import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p>That page or district is not in Fair Notice.</p>
      <p><Link href="/" className="text-primary underline">Go back to search</Link></p>
    </div>
  );
}
