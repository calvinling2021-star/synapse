import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-start px-6 py-32">
      <p className="text-xs uppercase tracking-widest text-accent">404</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink-50">
        That page hasn't been indexed yet.
      </h1>
      <p className="mt-3 text-ink-400">
        It might've been moved or never existed. If you were looking for a
        registered site, browse the{" "}
        <Link href="/leaderboard" className="text-accent">
          leaderboard
        </Link>{" "}
        or the{" "}
        <Link href="/discover" className="text-accent">
          catalog
        </Link>
        .
      </p>
      <Link
        href="/"
        className="mt-8 rounded-md bg-accent px-4 py-2 text-sm font-medium text-ink-950 hover:opacity-90"
      >
        Back to the homepage
      </Link>
    </div>
  );
}
