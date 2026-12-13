# CMS Detector Pro - Chrome Extension (Manifest V3) - v1.4.0

Detects the CMS behind any website across **51 CMS and store platforms**, checks for **AI builder fingerprints**, and shows it two ways:
1. **The toolbar icon changes** to the detected CMS's icon automatically on every page (per tab).
2. **Click the icon** for the premium popup: a hero card with the CMS's icon, name, version and
   category, a **circular confidence ring**, and site facts (domain, page last-updated date, scan time).
   Evidence, AI evidence, Other candidates, Plugins & extensions and Technologies sit in **collapsible sections**
   that open only when clicked.

**Web checker:** paste any public website URL at https://aamirtechs.github.io/cms-detector-pro/ to run the same engine in your browser. If a site blocks the fetch, paste its HTML instead.

## Install (unpacked)
1. Unzip, open `chrome://extensions` (Edge: `edge://extensions`)
2. Turn on **Developer mode** → **Load unpacked** → select the folder that **directly contains manifest.json** (open the folder first and check manifest.json is right there - if you see another folder inside, select that inner one instead)
3. Visit any site - the icon swaps to its CMS. Click it for details.

Works in Chrome and Microsoft Edge (both Chromium / MV3).

## How it detects (accuracy model)
No single weak clue decides. Each CMS has a signature in `src/signatures.js` with up to 6 signal types,
weighted in `src/detector.js`:

| Signal | Points | Why |
|---|---|---|
| `<meta name="generator">` | 55 | The CMS naming itself - near-definitive, also gives version |
| JS globals (`window.Shopify`, `Drupal`, `Joomla`…) | 30 each | Hard to fake, runtime proof |
| Asset / CDN paths (`/wp-content/`, `cdn.shopify.com`, `static.wixstatic.com`…) | 30 | Structural fingerprint |
| Cookies (`wordpress_logged_in_*`, `MoodleSession`, `PrestaShop-*`…) | 25 | Server-set |
| HTML signatures | 22 | Markup patterns unique to the CMS |
| DOM elements | 20 | Live rendered structure |

A CMS needs **≥30 points** to be reported; the popup shows every signal that fired, plus runner-up
candidates, so a verdict can always be audited. WooCommerce is reported as an add-on of WordPress,
not a rival CMS. Headless CMS (Contentful/Strapi/Sanity) are detected from their CDN/API fingerprints -
necessarily weaker, and the confidence score reflects that.

**Honest limit:** a site that deliberately strips every fingerprint (removed generator tag, custom
asset paths, proxied CDN) can defeat any detector, including Wappalyzer/BuiltWith. This extension
reports "No CMS detected" rather than guessing - accuracy over false positives.

## 51 platforms covered
WordPress, Shopify, Wix, Squarespace, Joomla, Drupal, Adobe Commerce (Magento), Webflow, Ghost,
Blogger, PrestaShop, OpenCart, WooCommerce, TYPO3, HubSpot CMS, Weebly, BigCommerce, Big Cartel, Duda,
GoDaddy Builder, Jimdo, Framer, Craft CMS, Umbraco, Sitecore, ProcessWire, Concrete CMS, MODX,
Silverstripe, Grav, October CMS, ExpressionEngine, Kentico, Moodle, MediaWiki, Discourse, phpBB,
XenForo, Tilda, Carrd, Substack, Contentful, Strapi, Sanity, WordPress.com, 1C-Bitrix, Liferay,
dotCMS, Textpattern, DokuWiki, vBulletin.

Icons are clean branded letter-marks in each CMS's brand colour, generated for all 51 (16/32/48/128px).

## Files
- `manifest.json` - MV3 manifest
- `src/signatures.js` - 51-platform signature database (edit/add CMS here)
- `src/detector.js` - weighted scoring engine
- `src/content.js` - page snapshot collector (incl. page-context JS-global probe)
- `src/background.js` - per-tab toolbar icon switching
- `popup/` - popup UI
- `index.html` + `web/` - GitHub Pages URL checker
- `tests/` - fixture tests, including `node tests/test-v14.js` for Big Cartel and AI detection

## New in v1.1.0
- Premium gradient app icon (magnifier mark) and gradient CMS tiles
- Circular score ring instead of a bar
- Collapsible Evidence / Other candidates (hidden until clicked)
- Plugins & extensions detection (WordPress plugins, Joomla extensions, Drupal modules), theme name
- Technologies detection: jQuery, React, Next.js, Vue, Angular, Bootstrap, Tailwind, GA, GTM, Meta Pixel, Hotjar, Clarity, Cloudflare, reCAPTCHA and more
- Page last-updated date (from the page's Last-Modified) and scan timestamp in the facts card

## New in v1.2.0 - premium UI redesign
- Deep indigo→blue gradient top band with a frosted-glass hero card for the detected CMS
- Floating white confidence card with an animated gradient ring in the CMS's brand colour
- At-a-glance stat tiles (Plugins / Technologies / Theme), refined facts card, icon-led accordions
- Skeleton shimmer while scanning, gold PRO badge, gradient Rescan button
- Design verified with real rendered screenshots in Chrome, not just code review

## New in v1.3.0 - Tier 1 pro features
- **Header & server detection:** main-frame response headers are captured (webRequest) - X-Generator can
  identify a CMS by itself, X-Shopify/X-Drupal/X-Wix headers corroborate, Server and X-Powered-By expose
  the web server and PHP version.
- **Versions everywhere:** CMS, plugins (from ?ver=), and libraries (jQuery, Bootstrap, React, Vue) all
  report versions where the site exposes them.
- **Outdated / end-of-life flags:** versions are checked against a bundled reference of recommended
  minimums and known EOL lines (e.g. PHP 7.4 = end-of-life, jQuery < 3.5 = known XSS CVEs). "Current"
  means at/above the bundled minimum - it is not a live vendor check.
- **Full-page report:** "View full report" in the popup opens a dashboard page - hero, version health,
  server & platform, plugins, technologies, full evidence table, JSON export, Print/Save-PDF, and the
  scan history with a clear-history control.
- **Scan history + migration detection:** the last 50 scanned sites are stored locally (in your browser
  only). Re-scanning a site whose CMS changed shows "Stack changed: Old → New" in the popup and report.

## New in v1.4.0 - Big Cartel, AI builder check and web URL checker
- **Big Cartel detection:** generator tag, `window.bigcartel`, theme stylesheet paths, Big Cartel asset hosts, stats marker and theme name extraction.
- **AI builder check:** direct fingerprints for Muse, Claude, ChatGPT Sites, Lovable, Bolt.new, v0, Durable, Gamma, Websim and Replit, plus explicit attribution for tools such as Cursor, Windsurf, Copilot, Codex and Gemini.
- **Honest confidence:** Framer, Wix, Webflow and similar AI-capable builders are labelled builder-only unless the page explicitly names their AI feature. Generic scaffold clues can only reach "possible".
- **GitHub Pages checker:** paste a public URL at https://aamirtechs.github.io/cms-detector-pro/ and get CMS, AI, evidence, technologies, plugins and JSON export. Static fetching uses a direct request first, then public CORS proxies when the browser blocks the read. Pasted HTML stays in the browser.

## Privacy

CMS Detector Pro collects no personal data and makes no network requests. Detection runs locally in the browser; the only storage is a per-tab result for the session and a scan history of the last 50 sites kept on your own device, clearable from the report page. Full policy: [PRIVACY.md](PRIVACY.md) or https://aamirtechs.github.io/cms-detector-pro/privacy-policy.html

## Use the detector library in your own app

The same engine that powers this extension is packaged as a zero-dependency Node library under `npm/` in this repo (package name `cms-detector`, not yet published to npm; publishing is a maintainer step).

```bash
npm install cms-detector
```

```js
const { detectFromHtml, detectCMS, detectAIBuilder, parseHeaders } = require('cms-detector');

const result = detectFromHtml('<meta name="generator" content="WordPress 6.7.2">'
  + '<link href="https://example.com/wp-content/themes/flavour/style.css">');
console.log(result.detected.slug); // 'wordpress'
console.log(result.detected.version); // '6.7.2'
console.log(result.ai.verdict); // 'no_evidence', 'possible', 'likely', 'confirmed' or 'builder_only'
```

See `npm/README.md` for the full API: `detectCMS` for snapshot based detection, `detectFromHtml` for raw HTML, and `parseHeaders` for HTTP response header analysis. Run its tests with `npm test` inside the `npm/` folder.
