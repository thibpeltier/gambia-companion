# Gambia Companion (working name)

A free, offline-first travel companion for The Gambia, with Senegal side-trips.
It gives curated recommendations plus the practical tips that big platforms miss.
Owner: T. T will be on the ground in The Gambia Jan 1 – Feb 3, 2027 to gather and verify content.

## Product principles
- **Offline-first.** All content ships with the app. After the first load, everything works in airplane mode. Mobile data is fine on the coast but weak upcountry and on the river.
- **Curated, not exhaustive.** A short list of places worth going, each with an honest take. No directory dumps.
- **Practical.** Typical prices (taxis, boat trips, markets), cash vs mobile money, green tourist taxis, official licensed guides (OTGs), phrasebook, emergency info, crossing into Senegal.
- **Bilingual EN/FR from day one.** All UI strings go through `src/i18n`. Content has `en` and `fr` fields. FR may lag EN; the app falls back to EN.
- **Light and fast.** Must feel quick on a mid-range Android phone on 3G. JS budget: ~200 KB gzipped. Images are compressed WebP and lazy-loaded.
- **Tone.** Present the app as "connect with verified locals", never "avoid locals". Stay warm and respectful toward Gambians.
- **Free, with no accounts, no tracking and no backend in v1.**

## How we work
- T works from his phone through Claude Code cloud sessions (Claude app → Code tab, or claude.ai/code) on this GitHub repo. There is no local machine.
- **Merge automatically.** T doesn't review before merging. Once the "Definition of done" checks below pass, get the change onto `main` yourself: open a PR and squash-merge it right away (`gh api repos/thibpeltier/gambia-companion/pulls/<n>/merge -X PUT -f merge_method=squash`), or push straight to `main`. Then tell T what changed.
- If a change can't pass the checks, don't merge it: leave it on its branch and tell T why. (If a broken build ever reaches `main`, the deploy fails and the last good version stays live.)
- **Preview:** every push to `main` builds and deploys to GitHub Pages at https://thibpeltier.github.io/gambia-companion/ . T tests there on his phone, including offline.
- Keep commits small and descriptive.

## Stack
- Vite + React + TypeScript
- `vite-plugin-pwa` (Workbox `generateSW`): precaches the app shell, bundled content and icons
- Vite `base` is `/gambia-companion/` (GitHub Pages project site). Routing is hash-based (`#/explore`) so deep links work on Pages without a server.
- Content: JSON files in `/content`, imported into the bundle. Validated with `zod` by `scripts/validate-content.ts`, which runs before every build (the build fails on invalid content). `zod` is only a dev dependency; the app imports types only.
- i18n: `src/i18n/en.ts` is the source of truth; `fr.ts` must have the same keys (TypeScript enforces it). No hardcoded UI strings.
- Markdown in guides is rendered with `marked`. Content is our own, so no sanitizer for now.
- Styling: one plain CSS file (`src/styles.css`) with CSS variables. No UI kit.
- Maps (v1): no offline tiles. "Open in maps" links to Google Maps by coordinates, or by name when coordinates are missing. Offline tiles (e.g. PMTiles) are a later phase.
- Native app store presence later: wrap with Capacitor. iOS builds need T's Mac.

## Commands
- `npm run dev` — dev server
- `npm run validate` — check content against the schemas
- `npm run build` — validate, type-check, build to `dist/`
- `npm run preview` — serve the build (use it to test offline behaviour)

## Project layout
- `content/` — `places.json`, `guides.json`, `prices.json`, `phrases.json`, `areas.json` (which areas neighbour each other, for "Close by")
- `src/content/schema.ts` — zod schemas (source of truth for the content model)
- `src/content/index.ts` — typed access to content + helpers
- `src/i18n/` — UI strings and the language context
- `src/screens/` — one file per screen
- `src/components/` — shared components
- `src/router.ts` — tiny hash router
- `scripts/validate-content.ts` — content validation
- `.github/workflows/deploy.yml` — build and deploy to GitHub Pages

## Content model (`/content`)
See `src/content/schema.ts` for the exact shape. Summary:
- **Places:** `id`, `name`, `category` (7 in all: food = "Eat, drink & nightlife", stay, beach, nature = "Nature & wildlife", culture = "Culture & history" incl. markets, activity = "Activities & trips", kids; old links to merged categories are mapped in `Explore.tsx`), `stayType` for stays only (hotel, resort, boutique, bnb, guesthouse, lodge, camp, villa), `forKids` (family-friendly place in any category; shows under "For kids" and gets the "Good for kids" tag automatically), `icon` (optional emoji overriding the category's), `area` or null (null = not tied to one place yet, e.g. "a boat trip" before an operator is chosen; the Maps button is hidden then), `country` (GM | SN), `coords` or null, `summary`, `tips`, `typicalCost`, `bestTime`, `gettingThere`, `photos` (objects: `src` under `public/photos/<id>/`, `credit`, `license`, optional `source`), `instagram` (`account` handle and/or `posts` URLs to embed), `nearby` (optional place ids pinned first under "Close by"), `lastVerified`, `status` (draft | verified), `todo`
- **Tags:** every place has `tags` (1–5, most important first; the list is `Tag` in `schema.ts`, labels are `tag.*` in i18n, and `allTags` in `src/content/index.ts` sets the filter order). Only tag what we know is there (e.g. no `drinks` unless a bar or drinks are confirmed). Shown on cards and place pages; tapping one on a place page opens `#/explore/all/<tag>`. Explore filters by category + one tag, and search matches tag names.
- **Photos:** only free-licence (Wikimedia Commons CC0 / public domain / CC BY / CC BY-SA) or T's own; never copy photos from Instagram, Google or websites. Credit is always shown. Photos are not precached: each is cached the first time it's viewed (Workbox runtime cache), so the first load stays light.
- **Finding photos:** the "Fetch free photos" GitHub Action (`.github/workflows/photos.yml`, script `scripts/fetch-photos.mjs`) searches Commons for places without photos and pushes a `photos-…` branch. Review the picks (wrong place? close-up of a random bird?) before merging. Commons rate-limits the cloud workspace, so don't run the script there.
- **Instagram:** link the venue's own account (`instagram.account`) when you can confirm it's theirs. Embed specific public posts (`instagram.posts`) only from links T provides or that you found as real post URLs; never scrape Instagram. Embeds load only when the user taps "Show Instagram posts" and they're online.
- Details found online but not yet checked (hours, prices) go in `todo` as "reported: …", never in the visible fields.
- **Close by:** each place page lists up to 6 places in the same or a neighbouring area, mixed across categories (`closeBy()` in `src/content/index.ts`). Nearness comes from `content/areas.json` (links between areas, weight 0 = same spot … 2 = short drive; anything over 2 isn't close by), not distances, since we have no verified coordinates. Never show km or minutes. Areas with no links show no section. T's own suggestions ("Senegambia beach > Monkey Park") go in the place's `nearby`. Opening a place from Close by uses `#/place/<id>/from/<other>` so Back returns to the place you came from.
- **Guides:** practical articles (money & cash, getting around, official guides, staying connected, safety & etiquette, crossing into Senegal, emergency contacts, first 24 hours). Markdown body in `en`/`fr`.
- **Prices:** `item`, `category`, `min`, `max`, `currency` (GMD | XOF), `note`, `lastVerified`, `status`
- **Phrases:** `en`, `fr`, `mandinka`, `wolof`, `category` (greetings, courtesy, numbers, shopping, food, getting-around, time, emergency), `status`. Sources: the Peace Corps The Gambia Mandinka and Wolof courses, the Peace Corps Senegal Wolof manual, jangawolof.org, lughayangu.com (Mandinka). When sources give different words, T wants both: Gambian source first, then the other after ` / ` (shown as "or …"); not for mere spelling differences. Use `null` when no source gives the word; never build one by guesswork
- Seed areas (coast): Banjul, Bakau, Fajara, Kotu, Kololi / Senegambia strip, Cape Point, Brufut, Tanji, Sanyang, Gunjur, Kartong. Upcountry: Juffureh / Kunta Kinteh Island, Tendaba, Kiang West, Janjanbureh. Senegal: Sine-Saloum delta.

## Hard rule: no invented facts
Never make up prices, phone numbers, opening hours, addresses, coordinates or "verified" claims.
Use `null` + `status: "draft"` + a `todo` note. T verifies on the ground.
The UI shows "last checked <date>" on verified facts and "not yet verified" on drafts.
Only T sets `status: "verified"`, and it requires `lastVerified`.

## MVP screens
1. **Home**: quick links (Explore, Eat & drink, Stay, Practical, Prices, Phrases), the "first 24 hours" guide, a few featured places, and a "Gambian history" card (guide `gambia-history`, not listed under Practical; keep it short, neutral and sourced)
2. **Explore**: list with filters by category and area; search. `#/explore/<category>` opens it pre-filtered (Eat & drink and Stay links use this); a place's back link returns to its category.
3. **Place detail**: summary, your rating (1–5 stars), photos & Instagram, tips, typical cost, getting there, open in maps, save, close by
4. **Practical**: guides list → guide detail (markdown)
5. **Prices**: grouped "what things should cost" table
6. **Phrases**: EN/FR ↔ Mandinka/Wolof
7. **Saved**: favorites and your ratings (highest first), in localStorage
8. **Settings**: language (EN/FR), about, content version

Ratings are personal: stored on the device only (`src/ratings.ts`), shown as "★ 4" on cards. Shared or average ratings would need a backend, which is out of scope for v1.

## Out of scope for v1
Accounts, bookings, payments, reviews/user-generated content, backend, analytics.

## Definition of done for a change
- `npm run build` passes, including content validation and type-check
- Works offline: run `npm run preview`, load once, go offline, reload
- No new hardcoded UI strings
- Any browser storage access is wrapped in try/catch (it can throw in private modes)
