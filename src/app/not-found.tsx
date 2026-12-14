import Link from "next/link";
export default function NotFound() {
  return (
    <main className="wrap py-32">
      <h1 className="text-5xl font-bold">Page not found</h1>
      <p className="mt-4 text-muted">That address does not match any page on this site.</p>
      <Link href="/" className="btn-primary mt-8">Go to the home page</Link>
    </main>
  );
}
