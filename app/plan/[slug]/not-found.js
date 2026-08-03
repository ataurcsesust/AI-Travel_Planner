import Link from "next/link";

export default function PlanNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-32 text-center">
      <span className="text-5xl">🧭</span>
      <h1 className="mt-6 text-3xl font-bold text-slate-100">
        We couldn&apos;t find that trip.
      </h1>
      <p className="mt-3 text-slate-400">
        This travel plan doesn&apos;t exist yet — maybe the link is off, or
        no one has generated it. Try planning a new trip instead.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-xl bg-gradient-to-r from-accent-500 to-teal-400 px-6 py-3 font-medium text-white transition-transform hover:scale-[1.02]"
      >
        Plan a New Trip
      </Link>
    </div>
  );
}
