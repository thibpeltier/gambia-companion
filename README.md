# Gambia Companion

A free, offline-first travel companion for The Gambia, with Senegal side-trips: curated places, practical tips, fair prices and a phrasebook, in English and French.

**Live preview:** https://thibpeltier.github.io/gambia-companion/

Open it on your phone and add it to your home screen. After the first load it works with no connection.

> Early preview. All content is marked "not yet verified" until it has been checked on the ground (January 2027).

## Develop

```bash
npm install
npm run dev        # dev server
npm run build      # validate content, type-check, build
npm run preview    # serve the build (test offline here)
```

Content lives in [`content/`](content/) as JSON and is validated against [`src/content/schema.ts`](src/content/schema.ts) on every build.

See [CLAUDE.md](CLAUDE.md) for the product brief, conventions and the content rules.
