import PromptForm from "@/components/PromptForm";
import PlanCard from "@/components/PlanCard";
import { dbConnect } from "@/lib/db";
import Plan from "@/models/Plan";

// Always fetch fresh "latest plans" on each request.
export const dynamic = "force-dynamic";

async function getLatestPlans() {
  try {
    await dbConnect();
    const plans = await Plan.find({})
      .sort({ createdAt: -1 })
      .limit(4)
      .select("slug destination days images highlights createdAt")
      .lean();

    // Serialize non-plain fields (ObjectId, Date) for the client component tree
    return JSON.parse(JSON.stringify(plans));
  } catch (err) {
    console.error("Failed to load latest plans:", err);
    return [];
  }
}

export default async function HomePage() {
  const plans = await getLatestPlans();

  return (
    <div className="mx-auto max-w-6xl px-6">
      <section className="pt-20 pb-16 text-center">
        <span className="inline-block text-xs uppercase tracking-[0.2em] text-teal-400 font-medium mb-4">
          AI-Powered Trip Planning
        </span>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05]">
          Tell us where.
          <br />
          <span className="gradient-text">We&apos;ll plan the rest.</span>
        </h1>
        <p className="mt-5 text-slate-400 max-w-xl mx-auto">
          Type a destination and trip length. Our AI builds a full day-by-day
          itinerary, highlights, and photos in seconds.
        </p>

        <div className="mt-10">
          <PromptForm />
        </div>
      </section>

      {plans.length > 0 && (
        <section className="pb-24">
          <div className="flex items-baseline justify-between mb-6">
            <h2 className="text-xl font-semibold text-slate-100">
              Recently Planned
            </h2>
            <span className="text-xs text-slate-500">
              {plans.length} destination{plans.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {plans.map((plan) => (
              <PlanCard key={plan.slug} plan={plan} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
