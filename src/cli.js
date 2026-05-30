#!/usr/bin/env node
const { Command } = require('commander');
const { CheerioCrawler, PlaywrightCrawler } = require('crawlee');
const chalk = require('chalk');
const fs = require('fs');
const path = require('path');

const program = new Command();

program
  .name('crawlee-cli')
  .description('CLI wrapper for Apify Crawlee')
  .version('1.0.0');

program
  .command('cheerio')
  .description('Run a Cheerio-based crawler (static HTML)')
  .requiredOption('-u, --url <urls...>', 'Start URLs to crawl')
  .option('-o, --output <file>', 'Output file for results', 'results.json')
  .option('-m, --max <number>', 'Max requests per crawl', '10')
  .action(async (options) => {
    const results = [];
    const crawler = new CheerioCrawler({
      maxRequestsPerCrawl: parseInt(options.max, 10),
      async requestHandler({ $, request, enqueueLinks }) {
        const title = $('title').text().trim();
        const h1s = $('h1').map((_, el) => $(el).text().trim()).get();
        const links = $('a[href]').map((_, el) => $(el).attr('href')).get().slice(0, 20);
        const data = {
          url: request.url,
          title,
          h1s,
          links: [...new Set(links)].slice(0, 10),
          crawledAt: new Date().toISOString(),
        };
        results.push(data);
        console.log(chalk.green('Crawled:'), data.url, chalk.gray(`| "${title}"`));
        await enqueueLinks({ globs: ['**/*'] });
      },
      failedRequestHandler({ request }) {
        console.log(chalk.red('Failed:'), request.url);
      },
    });

    console.log(chalk.blue('Starting Cheerio crawler...'));
    await crawler.run(options.url);
    fs.writeFileSync(options.output, JSON.stringify(results, null, 2));
    console.log(chalk.blue(`\nDone. ${results.length} pages saved to ${options.output}`));
  });

program
  .command('playwright')
  .description('Run a Playwright-based crawler (JS-rendered pages)')
  .requiredOption('-u, --url <urls...>', 'Start URLs to crawl')
  .option('-o, --output <file>', 'Output file for results', 'results.json')
  .option('-m, --max <number>', 'Max requests per crawl', '10')
  .option('--headless', 'Run headless (default true)', true)
  .action(async (options) => {
    const results = [];
    const crawler = new PlaywrightCrawler({
      maxRequestsPerCrawl: parseInt(options.max, 10),
      headless: options.headless,
      async requestHandler({ page, request, enqueueLinks }) {
        const title = await page.title();
        const h1s = await page.$$eval('h1', els => els.map(e => e.textContent.trim()));
        const links = await page.$$eval('a[href]', els => els.map(e => e.href).slice(0, 20));
        const data = {
          url: request.url,
          title,
          h1s,
          links: [...new Set(links)].slice(0, 10),
          crawledAt: new Date().toISOString(),
        };
        results.push(data);
        console.log(chalk.green('Crawled:'), data.url, chalk.gray(`| "${title}"`));
        await enqueueLinks({ globs: ['**/*'] });
      },
      failedRequestHandler({ request }) {
        console.log(chalk.red('Failed:'), request.url);
      },
    });

    console.log(chalk.blue('Starting Playwright crawler...'));
    await crawler.run(options.url);
    fs.writeFileSync(options.output, JSON.stringify(results, null, 2));
    console.log(chalk.blue(`\nDone. ${results.length} pages saved to ${options.output}`));
  });

program.parse();
