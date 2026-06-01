# crawlee-cli

A two-engine terminal crawler: one CLI binary routes a crawl to either CheerioCrawler
(static HTML) or PlaywrightCrawler (JS-rendered pages), because the right extraction engine
depends on whether the target ships content in the initial HTML or paints it with JavaScript —
therefore the same `url/title/h1s/links` record schema is produced by both paths so that
downstream consumers never branch on which engine ran.

## What it does

`src/cli.js` defines a `commander` program with exactly two subcommands:

- `cheerio` — builds a `CheerioCrawler`. Each page is parsed server-side: `$('title').text()`,
  every `$('h1')` mapped to trimmed text, and `$('a[href]')` hrefs sliced to the first 20.
- `playwright` — builds a `PlaywrightCrawler` running a real browser (default `headless: true`).
  Each page is read after render: `page.title()`, `page.$$eval('h1', ...)`, and
  `page.$$eval('a[href]', ...)` resolving absolute `e.href` values sliced to the first 20.

Both handlers emit the identical record:

```json
{
  "url": "https://example.com",
  "title": "Example Domain",
  "h1s": ["Example Domain"],
  "links": ["https://www.iana.org/domains/example"],
  "crawledAt": "2026-05-31T00:00:00.000Z"
}
```

The 20 collected hrefs are deduped through `new Set(...)` and then capped: `.slice(0, 10)`.
Therefore each record carries at most 10 links even though up to 20 were read, which bounds
output size regardless of how link-heavy a page is.

## How it works (causal chain)

1. `commander` parses argv and routes to one subcommand action, which constructs the matching
   Crawlee crawler with `maxRequestsPerCrawl: parseInt(options.max, 10)`. The engine choice
   depends on the subcommand, because static HTML is parsed by Cheerio while JS-painted pages
   require a Playwright browser to render before extraction.
2. `crawler.run(options.url)` seeds the queue with the start URLs; because every successful
   `requestHandler` ends with `await enqueueLinks({ globs: ['**/*'] })`, every discovered link
   on every crawled page is enqueued — therefore the crawl fans out, which leads to growth that
   continues until the `maxRequestsPerCrawl` ceiling (default 10) is hit, so that ceiling is the
   only stop condition. When the queue empties or the ceiling is reached, then `run()` resolves.
3. Each handled page pushes one record into an in-memory `results` array and prints a green
   `Crawled:` line; when a request fails, then the `failedRequestHandler` prints a red `Failed:`
   line and drops that URL, so a dead link results in a missing record rather than a crash.
4. After `run()` resolves, `fs.writeFileSync(options.output, JSON.stringify(results, null, 2))`
   serializes the whole array at once, therefore the file appears only after the crawl finishes,
   so that an interrupted run produces no output file at all.

Each claim here was observed directly in `src/cli.js` (90 lines, measured): the two `.action`
handlers are byte-for-byte parallel except for their extraction calls, which is the evidence
that the dual-engine design is intentional rather than copy drift. The benchmark for "done" is
the blue `Done. N pages saved` line, where N equals `results.length`.

## Install and run

Requires Node `>=18.0.0` (enforced via the `engines` field).

```bash
npm install
node src/cli.js cheerio    -u https://example.com -o results.json -m 10
node src/cli.js playwright -u https://example.com -o results.json -m 10 --headless
```

| Flag | Meaning | Default | Engine |
|------|---------|---------|--------|
| `-u, --url <urls...>` | One or more start URLs | required | both |
| `-o, --output <file>` | JSON output path | `results.json` | both |
| `-m, --max <number>` | `maxRequestsPerCrawl` | `10` | both |
| `--headless` | Run the browser headless | `true` | playwright only |

Dependencies pinned in `package.json`: `crawlee ^3.0.0`, `playwright ^1.60.0`,
`cheerio ^1.0.0-rc.12`, `commander ^12.0.0`, `chalk ^5.3.0`. License Apache-2.0.

## What it does NOT do

- It does not configure extraction. The fields are fixed to title, h1 list, and links; there is
  no selector flag, so scraping anything else means editing `src/cli.js`.
- It does not stream to disk. `results` accumulates fully in memory and is written once at the
  end via a single `writeFileSync`, therefore a crash mid-crawl loses every record.
- It does not deduplicate output files or append; each run overwrites `options.output` whole.
- It does not scope the crawl by domain. `globs: ['**/*']` matches off-site links too, so the
  crawl is bounded only by `-m`, not by host.
- It does not authenticate, read env vars, or rotate proxies — there is no credential path.
- It ships no tests: `npm test` prints `No tests yet` and exits 0.

## Limitation and threshold

The unbounded `globs: ['**/*']` enqueue means coverage fails if the seed page exposes more
outbound links than the `-m` budget: the crawl breaks if it exhausts its budget on first-level
links, because breadth competes with depth for the same counter, therefore it never reaches
deeper pages. The kill criterion is measurable: coverage fails if `links-on-seed >= max`.
Concretely, with the default `-m 10` and a homepage whose observed link count is 30, the result
is the homepage plus 9 direct children and zero grandchildren — a base rate of 0 deep pages.
When target depth exceeds one hop below the seed, then raise `-m` above the seed's link count,
or narrow the glob to a host pattern so that off-site links no longer consume the budget.
