import "./globals.css";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "AI Travel Planner — Plan Your Trip in Seconds",
  description:
    "Describe your dream trip and let AI build a full day-by-day travel itinerary, highlights, and destination photos instantly.",
  openGraph: {
    title: "AI Travel Planner",
    description:
      "Describe your dream trip and let AI build a full day-by-day travel itinerary instantly.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body>
        <header className="border-b border-white/5">
          <div className="mx-auto max-w-6xl px-6 py-5 flex items-center justify-between">
            <a href="/" className="flex items-center gap-2 group">
              <span className="text-xl">🧭</span>
              <span className="font-semibold tracking-tight text-lg">
                Wander<span className="gradient-text">AI</span>
              </span>
            </a>
            <nav className="text-sm text-slate-400">
              <a href="/" className="hover:text-slate-100 transition-colors">
                Home
              </a>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t border-white/5 mt-24">
          <div className="mx-auto max-w-6xl px-6 py-8 text-sm text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
            <span>© {new Date().getFullYear()} WanderAI. Itineraries generated with AI — verify details before you travel.</span>
            <span>Built with Next.js, Gemini &amp; Unsplash</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
