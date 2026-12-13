# cms-detector

Detect the CMS and AI builder behind a website from its HTML, page snapshot and HTTP response headers. 51 CMS signatures, AI-builder fingerprints, weighted scoring, zero dependencies, runs locally in Node.

Web checker: https://aamirtechs.github.io/cms-detector-pro/

This is the detector engine behind the [CMS Detector Pro Chrome extension](https://github.com/aamirtechs/cms-detector-pro), packaged for direct use in apps, crawlers, audits and pipelines. The extension source lives in the same repository, and this package lives under `npm/` there.

## Package name check

Checked on 2026-12-08 with `npm view`:

- `npm view cms-detector` returned 404 Not Found, so the name was free and is used by this package.
- `npm view cms-detector-core` also returned 404 Not Found. It was not needed, because the first choice was free.
- `npm view detect-cms` also returned 404 Not Found. It was not needed, because the first choice was free.

Publishing is a separate step by the maintainer. Until the package is published, use it from this repository folder or from a local tarball built with `npm pack`.

## Install

```bash
npm install cms-detector
```

## Quick start

CommonJS:

```js
const { detectCMS, detectFromHtml, detectAIBuilder, parseHeaders } = require('cms-detector');

const result = detectFromHtml('<meta name="generator" content="WordPress 6.7.2">'
  + '<link href="https://example.com/wp-content/themes/flavour/style.css">');

console.log(result.detected);
// { slug: 'wordpress', name: 'WordPress', version: '6.7.2', score: 107, confidence: 99, evidence: [...] }
console.log(result.ai);
// { verdict: 'no_evidence', confidence: 0, tool: null, evidence: [], note: '...' }
```

ES modules work too:

```js
import { detectCMS, detectFromHtml, detectAIBuilder, parseHeaders } from 'cms-detector';
```

For full control, build the snapshot yourself. That is how the extension calls the engine, and it is the most accurate route because it can include JS globals, cookie names and DOM hits collected from the live page:

```js
const result = detectCMS({
  html: '<script src="https://cdn.shopify.com/s/files/1/0000/theme.js"></script>',
  assets: ['https://cdn.shopify.com/s/files/1/0000/theme.js'],
  globals: ['Shopify'],
  cookies: ['_shopify_y'],
  generator: 'Shopify',
  url: 'https://shop.example.com'
});

console.log(result.detected.slug); // 'shopify'
console.log(result.plugins, result.theme, result.technologies);
```

Header analysis is separate, so it can corroborate or stand in for page evidence:

```js
const parsed = parseHeaders([
  { name: 'X-Generator', value: 'Drupal 10' },
  { name: 'Server', value: 'nginx/1.24.0' },
  { name: 'X-Powered-By', value: 'PHP/8.2.1' }
]);

console.log(parsed.serverInfo); // { server: 'nginx', php: '8.2.1', ... }
console.log(parsed.signals);    // [{ slug: 'drupal', points: 55, ... }]
```

## How it detects

No single weak clue decides. Each CMS has a signature with up to six signal types, weighted by the engine:

| Signal | Points |
| --- | --- |
| Meta generator tag | 55 |
| JS globals | 30 each |
| Asset or CDN paths | 30 |
| Cookies | 25 |
| HTML signatures | 22 |
| DOM elements | 20 |

A CMS needs at least 30 points to be reported. The result lists every signal that fired, plus runner-up candidates, so a verdict can be audited. WooCommerce is reported as an add-on of WordPress, not as a rival CMS. A site that strips every fingerprint returns no match rather than a guess.

## API

### detectCMS(snapshot)

Scores a snapshot and returns the full result: `detected` (the winning match or null), `addons`, `candidates` (top 5), `plugins`, `theme`, `technologies`, `ai` (AI builder verdict), `health` (version flags), `domain`, `generator` and `detectedAt`. A snapshot is `{ html, assets, globals, cookies, domHits, generator, url, title, lastModified }`, and every field is optional.

### detectFromHtml(html, options?)

Convenience wrapper over `detectCMS`. Extracts asset URLs from `src` and `href` attributes and reads the generator meta tag. Pass `options` to add `url`, `title`, `globals`, `cookies`, `domHits` or an explicit `generator`.

### detectAIBuilder(snapshot)

Checks direct AI-builder fingerprints for Muse, Claude, ChatGPT Sites, Lovable, Bolt.new, v0, Durable, Gamma, Websim and Replit, plus explicit attribution for Cursor, Windsurf, Copilot, Codex, Gemini and similar tools. Returns `confirmed`, `likely`, `possible`, `builder_only` or `no_evidence`. Framer, Wix, Webflow and similar platforms are builder-only unless the page explicitly names their AI feature, because their normal fingerprint also appears on hand-built sites.

### parseHeaders(headerArray) and detectFromHeaders(headerArray)

Both run the same header analysis on `[{ name, value }]` pairs. Returns `{ headers, serverInfo, signals }`, where `serverInfo` covers the web server, PHP version, platform and CDN, and `signals` are weighted CMS signals from headers such as X-Generator, X-Shopify and X-Drupal-Cache.

### extractSiteIntel(snapshot, detectedSlug?)

Returns `{ plugins, theme, technologies }` found in the snapshot assets and HTML, with versions where the site exposes them.

### checkHealth(key, version) and cmpVer(a, b)

`checkHealth` compares a detected version against the bundled reference of recommended minimums and known end-of-life lines, returning an `eol`, `outdated` or `current` flag, or null when the key or version is unknown. Current means at or above the bundled minimum. It is not a live check against the vendor's newest release.

### CMS_SIGNATURES, AI_TOOL_SIGNATURES and VERSION_HEALTH

The raw 51-platform signature database and AI builder fingerprints and the version health reference, exported for inspection and reuse.

## Covered platforms

WordPress, Shopify, Wix, Squarespace, Joomla, Drupal, Adobe Commerce (Magento), Webflow, Ghost, Blogger, PrestaShop, OpenCart, WooCommerce, TYPO3, HubSpot CMS, Weebly, BigCommerce, Big Cartel, Duda, GoDaddy Website Builder, Jimdo, Framer, Craft CMS, Umbraco, Sitecore, ProcessWire, Concrete CMS, MODX, Silverstripe, Grav, October CMS, ExpressionEngine, Kentico, Moodle, MediaWiki, Discourse, phpBB, XenForo, Tilda, Carrd, Substack, Contentful, Strapi, Sanity, WordPress.com, 1C-Bitrix, Liferay, dotCMS, Textpattern, DokuWiki and vBulletin.

## Files

- `index.js` CommonJS entry point. A thin adapter that wires the globals the engine expects, then re-exports the engine functions.
- `index.mjs` ES module entry point.
- `index.d.ts` TypeScript types.
- `signatures.js`, `detector.js`, `headers.js`, `health.js` The engine itself, byte-identical to the extension engine in `src/` at the time of packaging.
- `tests/detector.test.js` Node tests. Run with `npm test`.

Extension glue is not part of this package: `src/background.js` (service worker) and `src/content.js` (page snapshot collector) stay extension only, because they depend on Chrome APIs and the live DOM.

## Privacy

Detection runs entirely in your process. No telemetry, no servers, no network calls, no dependencies.

## License

MIT, Copyright 2026 Amir Hussain. The detector engine is shared with the CMS Detector Pro Chrome extension and kept in sync with it.
