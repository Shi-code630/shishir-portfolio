export default function SiteLoading() {
  return (
    <main className="min-h-screen bg-[#f4f1e8] px-6 py-24">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-4 w-32 rounded bg-zinc-300" />
        <div className="mt-8 h-28 max-w-4xl rounded bg-zinc-300" />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <div className="h-96 rounded bg-zinc-300" />
          <div className="h-96 rounded bg-zinc-300" />
        </div>
      </div>
    </main>
  );
}
