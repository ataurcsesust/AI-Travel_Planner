"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const EXAMPLES = [
  "Thailand tour for 4 days",
  "Romantic weekend in Paris",
  "7 day backpacking trip through Vietnam",
  "Family trip to Japan for 6 days",
];

export default function PromptForm() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      router.push(`/plan/${data.slug}`);
    } catch (err) {
      setError("Network error — please check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className="glass-card rounded-2xl p-2 flex flex-col sm:flex-row gap-2 shadow-2xl shadow-black/40">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder='Try "Thailand tour for 4 days"'
            disabled={loading}
            className="flex-1 bg-transparent px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="rounded-xl bg-gradient-to-r from-accent-500 to-teal-400 px-6 py-3 font-medium text-white transition-transform enabled:hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                Planning your trip…
              </span>
            ) : (
              "Generate Plan"
            )}
          </button>
        </div>
      </form>

      {error && (
        <p className="mt-4 text-center text-sm text-rose-400 animate-fade-in-up">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setPrompt(ex)}
            disabled={loading}
            className="text-xs rounded-full border border-white/10 px-3 py-1.5 text-slate-400 hover:text-slate-100 hover:border-white/25 transition-colors disabled:opacity-40"
          >
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}
