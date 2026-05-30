# Crawlee CLI

A thin command-line wrapper around [Apify Crawlee](https://crawlee.dev). Pull it in, install deps, and start crawling from the terminal.

## Install

```bash
git clone https://github.com/rodgemd1-lgtm/crawlee-cli.git
cd crawlee-cli
npm install
# or
yarn install
```

## Usage

### Cheerio (static HTML)
```bash
node src/cli.js cheerio -u https://example.com -o results.json -m 10
```

### Playwright (JS-rendered pages)
```bash
node src/cli.js playwright -u https://example.com -o results.json -m 10 --headless
```

## Options

| Flag | Description | Default |
|------|-------------|---------|
| `-u, --url` | Start URLs (space-separated) | required |
| `-o, --output` | JSON output file | `results.json` |
| `-m, --max` | Max requests per crawl | `10` |
| `--headless` | Run headless (Playwright only) | `true` |

## Dependencies

- [crawlee](https://www.npmjs.com/package/crawlee)
- [playwright](https://www.npmjs.com/package/playwright)
- [commander](https://www.npmjs.com/package/commander)
- [chalk](https://www.npmjs.com/package/chalk)

## License

Apache-2.0
