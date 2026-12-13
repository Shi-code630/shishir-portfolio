export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse">
      <div className="h-8 w-48 rounded bg-zinc-200" />
      <div className="mt-8 h-64 rounded-xl bg-zinc-200" />
      <div className="mt-10 grid gap-3">
        <div className="h-24 rounded-xl bg-zinc-200" />
        <div className="h-24 rounded-xl bg-zinc-200" />
      </div>
    </div>
  );
}
