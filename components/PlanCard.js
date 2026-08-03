import Image from "next/image";
import Link from "next/link";

export default function PlanCard({ plan }) {
  const background =
    plan.images?.background ||
    "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80";

  return (
    <Link
      href={`/plan/${plan.slug}`}
      className="group relative block overflow-hidden rounded-2xl border border-white/5 glass-card animate-fade-in-up"
    >
      <div className="relative h-44 w-full overflow-hidden">
        <Image
          src={background}
          alt={plan.destination}
          fill
          sizes="(max-width: 768px) 100vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-base-900 via-base-900/20 to-transparent" />
        <span className="absolute top-3 right-3 rounded-full bg-black/50 backdrop-blur px-2.5 py-1 text-xs font-medium text-teal-300 border border-white/10">
          {plan.days} {plan.days === 1 ? "day" : "days"}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-slate-100 group-hover:text-white transition-colors">
          {plan.destination}
        </h3>
        {plan.highlights?.[0] && (
          <p className="mt-1 text-sm text-slate-400 line-clamp-2">
            {plan.highlights[0]}
          </p>
        )}
      </div>
    </Link>
  );
}
