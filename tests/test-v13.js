global.CMS_SIGNATURES = require("../src/signatures.js");
const { parseHeaders } = require("../src/headers.js");
global.checkHealth = require("../src/health.js").checkHealth; const { checkHealth } = global;
const { detectCMS } = require("../src/detector.js");
let p = 0, n = 0; const ck = (label, ok) => { n++; if (ok) p++; console.log(`${ok?"PASS":"FAIL"}  ${label}`); };

// Headers
const hp = parseHeaders([
  { name: "Server", value: "nginx/1.24.0" },
  { name: "X-Powered-By", value: "PHP/7.4.33" },
  { name: "X-Generator", value: "Drupal 10.2" },
  { name: "CF-Ray", value: "abc123" }]);
ck("server parsed", hp.serverInfo.server === "nginx" && hp.serverInfo.serverVersion === "1.24.0");
ck("php parsed", hp.serverInfo.php === "7.4.33");
ck("cdn = Cloudflare", hp.serverInfo.cdn === "Cloudflare");
ck("X-Generator signal -> drupal 55pts + version", hp.signals.some(s => s.slug === "drupal" && s.points === 55 && s.version === "10.2"));
const hs = parseHeaders([{ name: "X-Shopid", value: "12345" }]);
ck("Shopify header signal", hs.signals.some(s => s.slug === "shopify"));

// Health
ck("PHP 7.4 = eol", checkHealth("php", "7.4.33")?.status === "eol");
ck("PHP 8.3 = current", checkHealth("php", "8.3.1")?.status === "current");
ck("WordPress 5.8 = outdated", checkHealth("wordpress", "5.8")?.status === "outdated");
ck("WordPress 6.7 = current", checkHealth("wordpress", "6.7.2")?.status === "current");
ck("jQuery 3.4 = eol (known XSS)", checkHealth("jquery", "3.4.1")?.status === "eol");
ck("unknown product = null", checkHealth("nope", "1.0") === null);

// Versions everywhere
const r = detectCMS({ generator: "WordPress 5.8.1",
  html: '<script src="/wp-content/plugins/elementor/assets/js/f.js?ver=3.18.3"></script><script src="https://cdn.example.com/jquery-3.7.1.min.js"></script><link href="https://cdn.example.com/bootstrap@5.3.3/dist/css/bootstrap.min.css">',
  assets: ["/wp-content/plugins/elementor/assets/js/f.js?ver=3.18.3", "https://cdn.example.com/jquery-3.7.1.min.js", "https://cdn.example.com/bootstrap@5.3.3/dist/css/bootstrap.min.css"],
  globals: [], cookies: [], domHits: [], url: "https://x.com", lastModified: "11/01/2026 10:00:00" });
ck("plugin is object with version", r.plugins[0] && r.plugins[0].name === "Elementor" && r.plugins[0].version === "3.18.3");
ck("jQuery version extracted", r.technologies.find(t => t.name === "jQuery")?.version === "3.7.1");
ck("Bootstrap version extracted", r.technologies.find(t => t.name === "Bootstrap")?.version === "5.3.3");
ck("CMS health flag present (WP 5.8 outdated)", r.health.some(h => h.key === "wordpress" && h.status === "outdated"));
console.log(`\n${p}/${n} v1.3 checks passed`); process.exit(p === n ? 0 : 1);
