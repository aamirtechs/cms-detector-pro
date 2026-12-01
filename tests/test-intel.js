global.CMS_SIGNATURES = require("../src/signatures.js");
const { detectCMS } = require("../src/detector.js");
const snap = { generator:"WordPress 6.7.2", lastModified:"11/28/2026 09:14:00",
  html:`<link href="/wp-content/themes/flavor/style.css"><script src="/wp-content/plugins/elementor/assets/js/frontend.min.js"></script><script src="/wp-content/plugins/wordpress-seo/js/dist/frontend.js"></script><script src="https://cdn.example.com/jquery-3.7.1.min.js"></script><script src="https://www.googletagmanager.com/gtm.js?id=GTM-ABC123"></script>`,
  assets:["/wp-content/themes/flavor/style.css","/wp-content/plugins/elementor/assets/js/frontend.min.js","/wp-content/plugins/woocommerce/assets/js/frontend/woocommerce.min.js","https://cdn.example.com/jquery-3.7.1.min.js"],
  globals:["wp"], cookies:[], domHits:[], url:"https://shop.example.com/page" };
const r = detectCMS(snap);
const checks = [
 ["CMS is WordPress", r.detected?.slug === "wordpress"],
 ["theme = Flavor", r.theme === "Flavor"],
 ["plugins include Elementor", r.plugins.some(x=>x.name==="Elementor")],
 ["plugins include Yoast SEO", r.plugins.some(x=>x.name==="Yoast SEO")],
 ["plugins include WooCommerce", r.plugins.some(x=>x.name==="WooCommerce")],
 ["tech includes jQuery", r.technologies.some(t=>t.name==="jQuery")],
 ["tech includes Google Tag Manager", r.technologies.some(t=>t.name==="Google Tag Manager")],
 ["lastModified passed through", r.lastModified === "11/28/2026 09:14:00"],
 ["domain extracted", r.domain === "shop.example.com"],
];
let p=0; for (const [label, ok] of checks) { if(ok)p++; console.log(`${ok?"PASS":"FAIL"}  ${label}`); }
console.log(`\n${p}/${checks.length} intel checks passed`); process.exit(p===checks.length?0:1);
