/* CMS Detector Pro - HTTP response-header analysis (pure functions; used by the service worker, testable in Node).
   Headers reveal what pages hide: X-Generator names the CMS, X-Powered-By exposes PHP/ASP.NET,
   Server exposes the web server, and platform headers (Shopify, Drupal, Cloudflare) corroborate. */
function parseHeaders(headerArray) {
  const h = {};
  for (const item of headerArray || []) h[(item.name || "").toLowerCase()] = item.value || "";
  const serverInfo = { server: null, serverVersion: null, php: null, platform: null, cdn: null, generatorHeader: null };
  if (h["server"]) {
    const m = h["server"].match(/^([A-Za-z][\w.-]*)(?:\/([\d.]+))?/);
    if (m) { serverInfo.server = m[1]; serverInfo.serverVersion = m[2] || null; }
    if (/cloudflare/i.test(h["server"])) serverInfo.cdn = "Cloudflare";
    if (/LiteSpeed/i.test(h["server"])) serverInfo.server = "LiteSpeed";
  }
  if (h["x-powered-by"]) {
    const php = h["x-powered-by"].match(/PHP\/([\d.]+)/i);
    if (php) serverInfo.php = php[1];
    if (/ASP\.NET/i.test(h["x-powered-by"])) serverInfo.platform = "ASP.NET";
    serverInfo.poweredBy = h["x-powered-by"];
  }
  if (h["x-generator"]) serverInfo.generatorHeader = h["x-generator"];
  if (h["cf-ray"] || h["cf-cache-status"]) serverInfo.cdn = "Cloudflare";
  if (h["x-vercel-id"]) serverInfo.platform = "Vercel";
  if (h["x-nf-request-id"]) serverInfo.platform = "Netlify";

  const signals = []; // {slug, points, type, detail}
  const gen = h["x-generator"] || "";
  const slugByKeyword = [["wordpress","WordPress"],["drupal","Drupal"],["joomla","Joomla"],["ghost","Ghost"],["typo3","TYPO3"],["mediawiki","MediaWiki"],["discourse","Discourse"],["hubspot","HubSpot"],["craft","Craft CMS"],["umbraco","Umbraco"],["sitecore","Sitecore"],["magento","Magento"],["prestashop","PrestaShop"],["liferay","Liferay"],["kentico","Kentico"],["bitrix","Bitrix"]];
  for (const [kw, label] of slugByKeyword) {
    if (gen.toLowerCase().includes(kw)) {
      const slug = kw === "craft" ? "craft" : kw === "magento" ? "magento" : kw;
      const vm = gen.match(/([\d]+\.[\d]+(?:\.[\d]+)?)/);
      signals.push({ slug, points: 55, type: "Header: X-Generator", detail: gen, version: vm ? vm[1] : null });
    }
  }
  if (h["x-shopid"] || h["x-shopify-stage"] || h["x-shopify-generated-cart-token"]) signals.push({ slug: "shopify", points: 45, type: "Header: X-Shopify", detail: h["x-shopid"] ? "x-shopid: " + h["x-shopid"] : "x-shopify-stage" });
  if (h["x-drupal-cache"] || h["x-drupal-dynamic-cache"]) signals.push({ slug: "drupal", points: 35, type: "Header: X-Drupal-Cache", detail: "Drupal cache headers present" });
  if (h["x-magento-cache-debug"]) signals.push({ slug: "magento", points: 35, type: "Header: X-Magento", detail: "x-magento-cache-debug" });
  if (h["x-wix-request-id"] || h["x-wix-riding-wave"]) signals.push({ slug: "wix", points: 35, type: "Header: X-Wix", detail: "Wix request headers present" });
  if (h["x-github-request-id"] && h["server"] && /GitHub/i.test(h["server"])) serverInfo.platform = "GitHub Pages";
  return { headers: h, serverInfo, signals };
}
if (typeof module !== "undefined") module.exports = { parseHeaders };
