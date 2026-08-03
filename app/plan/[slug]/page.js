import { notFound } from "next/navigation";
import Image from "next/image";
import { dbConnect } from "@/lib/db";
import Plan from "@/models/Plan";
import ShareButton from "@/components/ShareButton";

// Always render fresh from the DB for this slug (true SSR, no static caching).
export const dynamic = "force-dynamic";

async function getPlan(slug) {
  await dbConnect();
  const plan = await Plan.findOne({ slug }).lean();
  if (!plan) return null;
  return JSON.parse(JSON.stringify(plan));
}

export async function generateMetadata({ params }) {
  const plan = await getPlan(params.slug);

  if (!plan) {
    return {
      title: "Plan Not Found — WanderAI",
      description: "This travel plan could not be found.",
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const pageUrl = `${siteUrl}/plan/${plan.slug}`;
  const title = `${plan.destination} — ${plan.days} Day Travel Plan | WanderAI`;
  const description =
    plan.highlights?.slice(0, 3).join(" • ") ||
    `An AI-generated ${plan.days}-day itinerary for ${plan.destination}.`;
  const image = plan.images?.background;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: pageUrl,
      type: "article",
      images: image ? [{ url: image, width: 1200, height: 630, alt: plan.destination }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : [],
    },
    alternates: {
      canonical: pageUrl,
    },
  };
}

export default async function PlanPage({ params }) {
  const plan = await getPlan(params.slug);

  if (!plan) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const pageUrl = `${siteUrl}/plan/${plan.slug}`;

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[52vh] min-h-[380px] w-full overflow-hidden">
        <Image
          src={plan.images?.background}
          alt={plan.destination}
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-base-950 via-base-950/50 to-black/30" />
        <div className="absolute inset-0 flex flex-col justify-end">
          <div className="mx-auto w-full max-w-5xl px-6 pb-10">
            <span className="inline-block text-xs uppercase tracking-[0.2em] text-teal-300 font-medium mb-3">
              {plan.days}-Day Itinerary
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white drop-shadow-lg">
              {plan.destination}
            </h1>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 py-12">
        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <p className="text-sm text-slate-500">
            Generated plan · {new Date(plan.createdAt).toLocaleDateString()}
          </p>
          <ShareButton url={pageUrl} />
        </div>

        {/* Highlights */}
        {plan.highlights?.length > 0 && (
          <section className="mb-14">
            <h2 className="text-xl font-semibold text-slate-100 mb-5">
              Destination Highlights
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {plan.highlights.map((h, i) => (
                <div
                  key={i}
                  className="glass-card rounded-xl px-4 py-3 flex items-start gap-3"
                >
                  <span className="text-teal-400 mt-0.5">✦</span>
                  <span className="text-slate-300 text-sm">{h}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Gallery */}
        {plan.images?.gallery?.length > 0 && (
          <section className="mb-14">
            <h2 className="text-xl font-semibold text-slate-100 mb-5">
              Gallery
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {plan.images.gallery.map((src, i) => (
                <div
                  key={i}
                  className="relative h-28 sm:h-36 rounded-xl overflow-hidden border border-white/5"
                >
                  <Image
                    src={src}
                    alt={`${plan.destination} photo ${i + 1}`}
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Itinerary */}
        <section>
          <h2 className="text-xl font-semibold text-slate-100 mb-6">
            Day-by-Day Travel Plan
          </h2>
          <div className="space-y-5">
            {plan.itinerary.map((day) => (
              <div
                key={day.day}
                className="glass-card rounded-2xl p-5 sm:p-6 relative overflow-hidden"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent-500 to-teal-400 text-sm font-bold text-white">
                    {day.day}
                  </span>
                  <h3 className="font-semibold text-slate-100">
                    {day.title}
                  </h3>
                </div>
                <ul className="ml-12 space-y-2">
                  {day.activities.map((act, i) => (
                    <li
                      key={i}
                      className="text-sm text-slate-400 flex gap-2 before:content-['—'] before:text-slate-600"
                    >
                      {act}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
