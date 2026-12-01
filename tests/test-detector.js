const CMS_SIGNATURES = require("../src/signatures.js");
global.CMS_SIGNATURES = CMS_SIGNATURES;
const { detectCMS } = require("../src/detector.js");
const cases = [
 ["WordPress", { generator:"WordPress 6.7.2", html:'<link href="https://x.com/wp-content/themes/a/style.css">', assets:["https://x.com/wp-content/themes/a/style.css"], cookies:["wordpress_logged_in_ab12"], globals:["wp"], domHits:["link[href*='wp-content']"], url:"https://x.com" }, "wordpress"],
 ["Shopify", { generator:"Shopify", html:'<script src="https://cdn.shopify.com/s/files/x.js">', assets:["https://cdn.shopify.com/s/files/x.js"], globals:["Shopify"], cookies:["_shopify_y"], url:"https://shop.com" }, "shopify"],
 ["Drupal", { generator:"Drupal 10", html:'<script>drupalSettings={}</script>', assets:["/core/misc/drupal.js"], globals:["Drupal","drupalSettings"], url:"https://d.com" }, "drupal"],
 ["Joomla", { generator:"Joomla! - Open Source Content Management", html:'/media/system/js/core.js', assets:["/media/system/js/core.js"], globals:["Joomla"], url:"https://j.com" }, "joomla"],
 ["Wix", { html:'static.wixstatic.com', assets:["https://static.wixstatic.com/media/x.png"], globals:["wixBiSession"], url:"https://w.com" }, "wix"],
 ["Magento", { html:'<script type="text/x-magento-init">', assets:["/static/frontend/Magento/luma/x.css"], globals:["Magento"], cookies:["form_key"], url:"https://m.com" }, "magento"],
 ["Ghost", { generator:"Ghost 5.82", html:'/ghost/assets/', assets:["/ghost/assets/built/main.js"], url:"https://g.com" }, "ghost"],
 ["Plain HTML (no CMS)", { generator:"", html:'<h1>Hello</h1>', assets:["/style.css"], globals:[], cookies:[], url:"https://plain.com" }, null],
];
let pass=0;
for (const [label, snap, expect] of cases) {
  const r = detectCMS(snap); const got = r.detected ? r.detected.slug : null;
  const ok = got === expect; if (ok) pass++;
  console.log(`${ok?"PASS":"FAIL"}  ${label}: expected=${expect} got=${got} conf=${r.detected?r.detected.confidence:"-"} version=${r.detected?.version||"-"} evidence=${r.detected?r.detected.evidence.map(e=>e.type).join(", "):"-"}`);
  // WP+Woo add-on check
  if (label==="WordPress") { snap.html+='woocommerce wc_add_to_cart_params'; snap.globals.push("wc_add_to_cart_params"); const r2=detectCMS(snap); console.log("      addons:", r2.addons.map(a=>a.name).join(",")||"(none)"); }
}
console.log(`\n${pass}/${cases.length} passed`); process.exit(pass===cases.length?0:1);

// --- v1.1 site-intel checks (run standalone below) ---
