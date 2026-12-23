# AnimeVerse — AI-Enhanced Anime Discovery Platform

Built for the **Gujarat Technological University (GTU)** Skill-Based Training Program (**Subject Code: DI05000011**) in collaboration with **IBM SkillsBuild** & **BharatCares (CSRBOX, Ahmedabad)**.

- **Author:** Prajapati Jainil Kanubhai
- **Institute:** R. C. Technical Institute, Ahmedabad [640]
- **Tech Stack:** React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Lucide Icons
- **Data API:** [AniList GraphQL API](https://anilist.co) (Primary — no API key needed!) + [Jikan REST API v4](https://jikan.moe) (Automatic Fallback)

## What's Upgraded from the Report

1. **Better Free Public API (AniList GraphQL + Jikan Fallback):** High-resolution widescreen `bannerImage` hero art, dynamic color accents extracted from each show, live `nextAiringEpisode` countdowns, trailers, Japanese voice actors, related seasons, and single-request batching with smart client-side TTL caching.
2. **Weekly Airing Schedule (`/schedule`):** Fully implemented Monday–Sunday simulcast calendar converted automatically to your local timezone (fixes the `/schedule` 404 defect noted in Chapter 5 & Chapter 9 of the report!).
3. **Interactive AI Anime Guide:** Floating bottom-right chatbot widget with AI-terms disclosure that parses natural-language mood/genre/comparison queries (e.g., *"dark fantasy like Attack on Titan"*, *"what is airing today?"*, *"my watchlist stats"*) and returns live clickable anime cards.
4. **Full Personal Collection:** Watchlist with status tabs (`Watching`, `Plan to Watch`, `Completed`, `On Hold`, `Dropped`), episode progress `+`/`-` tracker, personal 5-star ratings, favorites stats dashboard, and JSON Backup Export/Import.
5. **Global Instant Search (`Ctrl+K` / `⌘K`):** Search any anime from any page with live thumbnails and keyboard escape support.
6. **Trailer Modal & Light/Dark Theme:** Watch official YouTube trailers in a sleek lightbox and toggle between dark and light themes seamlessly.
7. **Vercel-Ready SPA Config:** Includes `vercel.json` with client-side rewrite rules so every route works without 404s on refresh.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel (Free)

### Option A — One-command CLI
```bash
npx vercel --prod
```

### Option B — GitHub → Vercel Dashboard
1. Push this folder to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new), import the repository.
3. Framework Preset is auto-detected as **Vite** (`npm run build` → `dist`).
4. Click **Deploy** — you'll get a free HTTPS `*.vercel.app` link!
