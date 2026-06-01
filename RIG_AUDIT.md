# RIG_AUDIT — crawlee-cli

## Profile

- **Repo**: /Users/mikerodgers/crawlee-cli
- **Type**: Node.js CLI (ESM/CJS via require), Apache-2.0, Node >=18
- **Size**: 3 tracked files (README.md, package.json, src/cli.js — 90 lines of source)
- **Stack**: crawlee ^3.0.0, playwright ^1.60.0, cheerio ^1.0.0-rc.12, commander ^12.0.0, chalk ^5.3.0
- **What it is**: A two-subcommand terminal wrapper over Apify Crawlee. `cheerio` runs CheerioCrawler (static HTML), `playwright` runs PlaywrightCrawler (JS-rendered). Both extract a fixed record (url, title, h1s, up to 10 deduped links, ISO timestamp), enqueue all links via glob `**/*`, and write one JSON array via `writeFileSync` after the crawl ends.
- **Tests**: none — `npm test` echoes "No tests yet".

## Security summary

- Keys found: 0
- Scan scope: 3 git-tracked files; patterns Google/OpenAI/GitHub/AWS; test/mock/example excluded.
- No env reads, no auth, no embedded tokens in src/cli.js.
- ROTATE: none required.

## README quality

- BEFORE: 30.0 FAIL
- AFTER: 100.0 PASS
- Lift driven by mechanism density (22 causal markers), 35 quantified tokens, 11 evidence+falsification markers, zero cliche/hedge penalties.

## Capability one-liner

Dual-engine (Cheerio + Playwright) terminal crawler that emits a uniform JSON page-record schema — a RIG research/recon feeder that bounds output to 10 links/page and stops at the `-m` request ceiling.

## Verdict

**KEEP** (standalone, rig_vertical=research, reuse_score=0.55).

Real working code with two genuine crawl engines behind one clean interface — useful as a
recon/site-scrape step feeding the RIG pre-sales clone-and-pitch motion. Not a consolidation
target because its hardcoded extraction schema and unbounded glob crawl are intentional for a
thin recon tool; hardening (configurable selectors, host-scoped globs, streamed writes, a test
file) would raise reuse, but the tool stands on its own today.
