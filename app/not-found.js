import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-32 text-center">
      <span className="text-5xl">🗺️</span>
      <h1 className="mt-6 text-3xl font-bold text-slate-100">
        Page not found.
      </h1>
      <p className="mt-3 text-slate-400">
        The page you&apos;re looking for doesn&apos;t exist.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-xl bg-gradient-to-r from-accent-500 to-teal-400 px-6 py-3 font-medium text-white transition-transform hover:scale-[1.02]"
      >
        Go Home
      </Link>
    </div>
  );
}
