# WanderAI — AI Based Travel Planner

Full-stack Next.js (App Router) app that turns a plain-English prompt like
*"Thailand tour for 4 days"* into a full AI-generated, SSR travel plan page
with images, cached in MongoDB Atlas.

## Tech Stack

- **Next.js 14 (App Router)** — SSR pages + API routes
- **MongoDB Atlas** via **Mongoose** — plan storage/cache
- **Google Gemini API** (`@google/generative-ai`) — prompt validation, extraction, itinerary generation
- **Unsplash API** — destination background + gallery images
- **Tailwind CSS** — dark-themed UI

## Why Unsplash over Pexels

Both offer free tiers. Unsplash was chosen because:
- Search endpoint returns higher-resolution, more consistently curated travel/destination photography
- Simple `Client-ID` header auth, generous free tier (50 requests/hour on demo keys, upgradeable)
- `regular` and `full` URL variants are pre-sized, so no extra image processing is needed

## Project Structure

```
app/
  layout.js                 Root layout, global metadata
  page.js                   Home page (prompt input + latest plans, SSR fetch from Mongo)
  loading.js                Global loading state
  not-found.js              Global 404
  globals.css                Tailwind + theme
  plan/[slug]/
    page.js                 SSR plan page + generateMetadata() for OG tags
    not-found.js             Plan-specific "not found" page (notFound())
  api/
    generate-plan/route.js  POST: validate -> extract -> cache-check -> generate -> save
    latest-plans/route.js   GET: latest 4 plans for home page cards
components/
  PromptForm.js              Client: prompt input, loading/error states, redirect on success
  PlanCard.js                 Server: destination card for home page
  ShareButton.js               Client: Facebook share dialog trigger
lib/
  db.js                      Cached Mongoose connection (MongoDB Atlas)
  gemini.js                   Gemini calls: classify+extract, generate itinerary
  images.js                    Unsplash fetch with graceful fallback images
  slug.js                      destination + days -> kebab-case slug
models/
  Plan.js                     Mongoose schema
.env.example                  Required environment variables
```

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and fill in real values:

```bash
cp .env.example .env
```

- **MONGODB_URI** — from MongoDB Atlas → Database → Connect → Drivers. Make sure your Atlas
  cluster's Network Access allows connections from your deployment (or `0.0.0.0/0` for dev/testing).
- **GEMINI_API_KEY** — from [Google AI Studio](https://aistudio.google.com/app/apikey).
- **UNSPLASH_ACCESS_KEY** — create a free app at [Unsplash Developers](https://unsplash.com/developers).
- **NEXT_PUBLIC_SITE_URL** — your deployed URL (e.g. `https://your-app.vercel.app`) so Open Graph
  tags and the Facebook share button generate correct absolute URLs. Use `http://localhost:3000`
  for local dev (note: Facebook can't preview localhost links, only public ones).

### 3. Run locally
```bash
npm run dev
```
Visit `http://localhost:3000`.

## How the caching logic works

`POST /api/generate-plan`:
1. Gemini call #1 classifies the prompt as travel/not-travel **and** extracts `destination` + `days` in a single structured JSON response.
2. If not travel-related → returns a 422 with a user-facing message; the frontend shows this inline and does **not** redirect.
3. Builds the slug (`destination-tour-Ndays-days`, kebab-case).
4. Queries MongoDB for that slug.
   - **Found** → returns immediately. No further Gemini/Unsplash calls are made (this is the dedup/cache path).
   - **Not found** → Gemini call #2 generates highlights + day-by-day itinerary as structured JSON, Unsplash is queried for images, and the full document is saved to MongoDB.
5. Returns `{ slug }`; the client redirects to `/plan/[slug]`.

## SSR + Open Graph

`/plan/[slug]/page.js` is a server component with `export const dynamic = "force-dynamic"`,
so every request re-queries MongoDB directly (true SSR, not ISR/static). It exports
`generateMetadata()` which builds `og:title`, `og:description`, `og:image`, and `og:url`
per-plan, so pasting the link into Facebook/Slack/etc. shows a correct rich preview.
If no document matches the slug, `notFound()` renders the App Router 404 boundary
(`app/plan/[slug]/not-found.js`).

## ⚠️ Security note on committing `.env`

The assignment instructions ask for `.env` to be committed to GitHub. This repo's
`.gitignore` intentionally does **not** exclude `.env`, per that instruction — but doing
this in a real/production project is not recommended: anyone with repo access (or anyone
who finds a public repo) gets your API keys and DB credentials. If you make this repo
public, at minimum rotate the Gemini/Unsplash keys and Atlas DB user password before or
immediately after pushing, and consider restricting the Atlas user's permissions and IP
allowlist. For real projects, keep `.env` gitignored and set secrets via your host's
environment variable settings (Vercel/Render/etc.) instead.

## Error handling

- Non-travel prompts: handled inline on the home page (no redirect), via the 422 response.
- Gemini failures (either call): return a 502 with a friendly message; the form shows it and stops loading.
- Unsplash failures: never surface to the user — `lib/images.js` falls back to generic travel stock photos so plan generation still succeeds.
- Unknown `/plan/[slug]`: renders the Next.js `notFound()` boundary, not a crash.
