/* CMS Detector Pro - version health reference (bundled with v1.3.0).
   Honest basis: flags compare a detected version against a recommended minimum and
   well-known end-of-life lines (e.g. PHP <=7.4 is EOL, jQuery <3.5 carries known XSS CVEs).
   "current" only means "at or above the recommended minimum in this bundled reference" -
   it is not a live check against the vendor's newest release. */
const VERSION_HEALTH = {
  // key: {label, min: recommended minimum version, eolBelow: version below which it's end-of-life}
  wordpress:   { label: "WordPress",   min: "6.0" },
  drupal:      { label: "Drupal",      min: "10.0", eolBelow: "10.0" },
  joomla:      { label: "Joomla",      min: "4.4",  eolBelow: "4.0" },
  magento:     { label: "Magento / Adobe Commerce", min: "2.4.6", eolBelow: "2.4.0" },
  ghost:       { label: "Ghost",       min: "5.0" },
  typo3:       { label: "TYPO3",       min: "12.0", eolBelow: "11.0" },
  prestashop:  { label: "PrestaShop",  min: "8.0" },
  mediawiki:   { label: "MediaWiki",   min: "1.39" },
  discourse:   { label: "Discourse",   min: "3.0" },
  moodle:      { label: "Moodle",      min: "4.1" },
  php:         { label: "PHP",         min: "8.2",  eolBelow: "8.1" },
  jquery:      { label: "jQuery",      min: "3.7",  eolBelow: "3.5" },
  bootstrap:   { label: "Bootstrap",   min: "5.0" },
};
function parseVer(v) { return String(v || "").split(".").map(n => parseInt(n, 10) || 0); }
function cmpVer(a, b) { const x = parseVer(a), y = parseVer(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d < 0 ? -1 : 1; } return 0; }
function checkHealth(key, version) {
  const ref = VERSION_HEALTH[key]; if (!ref || !version) return null;
  if (ref.eolBelow && cmpVer(version, ref.eolBelow) < 0)
    return { key, label: ref.label, version, status: "eol", note: `${ref.label} ${version} is end-of-life - no security updates. Upgrade urgently.` };
  if (cmpVer(version, ref.min) < 0)
    return { key, label: ref.label, version, status: "outdated", note: `${ref.label} ${version} is below the recommended minimum (${ref.min}).` };
  return { key, label: ref.label, version, status: "current", note: `${ref.label} ${version} meets the recommended minimum (${ref.min}).` };
}
if (typeof module !== "undefined") module.exports = { VERSION_HEALTH, checkHealth, cmpVer };
