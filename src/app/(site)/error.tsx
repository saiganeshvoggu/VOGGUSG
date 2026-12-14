"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap py-24">
      <h1 className="text-4xl font-bold">This page could not load</h1>
      <p className="mt-4 text-muted">The content service did not respond. Try again in a moment.</p>
      <button type="button" onClick={reset} className="btn-primary mt-6">Try again</button>
    </div>
  );
}
