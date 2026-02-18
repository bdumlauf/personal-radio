import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <div className="text-5xl mb-4">📻</div>
      <h1 className="text-2xl font-bold mb-2">Station not found</h1>
      <p className="text-[var(--muted)] mb-6">
        This station doesn&apos;t exist or hasn&apos;t been published yet.
      </p>
      <Link
        href="/"
        className="rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)]"
      >
        Go home
      </Link>
    </main>
  );
}
