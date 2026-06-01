# RIG_CAPABILITY — crawlee-cli

- **does**: Wraps Apify Crawlee behind a two-subcommand CLI (`cheerio`, `playwright`) that crawls start URLs, extracts a fixed record per page (url, title, h1 list, up to 10 deduped links, ISO timestamp), follows links via `enqueueLinks({ globs: ['**/*'] })`, and writes a JSON array to disk.
- **inputs**: `-u/--url` (one or more start URLs, required), `-o/--output` (output file, default `results.json`), `-m/--max` (max requests per crawl, default 10), `--headless` (playwright only, default true).
- **outputs**: A pretty-printed JSON array file. Each element = `{ url, title, h1s[], links[], crawledAt }`. Stdout shows green per-page "Crawled" lines, red "Failed" lines, blue start/done banners.
- **entrypoint**: `src/cli.js` (bin name `crawlee-cli`); invoked as `node src/cli.js <cheerio|playwright> ...`.
- **rig_vertical**: research
- **reuse_score**: 0.55
- **consolidate_into**: standalone (RIG scraping/recon utility) — overlaps the pre-sales clone-and-pitch motion (scrape a prospect site), but here it emits structured page records rather than a clone, so it is a research/recon feeder, not the cloner.

## Why this reuse score

Two real engines (CheerioCrawler for static HTML, PlaywrightCrawler for JS-rendered pages)
behind one interface is genuinely reusable for recon. It loses points because the extraction
schema is hardcoded (title/h1/links only — no configurable selectors), there are no tests
(`npm test` echoes "No tests yet"), and link-following is unbounded glob `**/*` capped only by
`-m`. It feeds the RIG pre-sales motion as a site-recon step but is not the cloner itself.
