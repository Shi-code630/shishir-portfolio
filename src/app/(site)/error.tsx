"use client";

export default function SiteError({
  reset,
}: {
  reset: () => void;
}) {
  return (
    <main className="error-state">
      <h1>Unable to load portfolio</h1>
      <p>The site data could not be loaded. Please try again.</p>
      <button type="button" onClick={reset}>
        Retry
      </button>
    </main>
  );
}
