/* CMS Detector Pro - scoring engine + site intelligence (plugins, theme, technologies).
   Accuracy model: no single weak signal decides. Evidence is weighted,
   a CMS needs >=30 points to be reported, and the winner must lead the
   runner-up. Generator meta is near-definitive; asset paths are strong;
   cookies/globals are corroborating. Version is extracted when exposed. */

const TECH_SIGNATURES = [
  // [name, category, html/asset regex, global]
  ["jQuery", "Library", /jquery(?:[-.][\d.]+)?(?:\.min)?\.js/i, "jQuery", /jquery[-.\/]([\d]+\.[\d]+(?:\.[\d]+)?)/i],
  ["React", "Framework", /react(?:[-.]dom)?(?:\.min)?\.js|data-reactroot/i, "React", /react[@\/]([\d]+\.[\d]+(?:\.[\d]+)?)/i],
  ["Next.js", "Framework", /__NEXT_DATA__|_next\/static/i, "__NEXT_DATA__"],
  ["Vue.js", "Framework", /vue(?:\.runtime)?(?:\.min)?\.js|data-v-app/i, "Vue", /vue[@\/]([\d]+\.[\d]+(?:\.[\d]+)?)/i],
  ["Nuxt", "Framework", /__NUXT__|_nuxt\//i, "__NUXT__"],
  ["Angular", "Framework", /angular(?:\.min)?\.js|ng-version/i, "ng"],
  ["Gatsby", "Framework", /gatsby|page-data\.json/i, ""],
  ["Bootstrap", "UI", /bootstrap(?:\.min)?\.(?:css|js)/i, "", /bootstrap[@\/]([\d]+\.[\d]+(?:\.[\d]+)?)/i],
  ["Tailwind CSS", "UI", /tailwind(?:\.min)?\.css|cdn\.tailwindcss\.com/i, "tailwind"],
  ["GSAP", "Animation", /gsap(?:\.min)?\.js/i, "gsap"],
  ["Google Analytics", "Analytics", /gtag\(|google-analytics\.com|G-[A-Z0-9]{8,}|UA-\d+-\d+/i, "gtag"],
  ["Google Tag Manager", "Analytics", /googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]+/i, "dataLayer"],
  ["Meta (Facebook) Pixel", "Marketing", /connect\.facebook\.net.*fbevents|fbq\(/i, "fbq"],
  ["Hotjar", "Analytics", /static\.hotjar\.com/i, "hj"],
  ["Microsoft Clarity", "Analytics", /clarity\.ms/i, "clarity"],
  ["Cloudflare", "CDN / Security", /cdn-cgi\/|cloudflare/i, ""],
  ["Google Fonts", "Fonts", /fonts\.googleapis\.com/i, ""],
  ["reCAPTCHA", "Security", /google\.com\/recaptcha|grecaptcha/i, "grecaptcha"],
];
const PLUGIN_NAMES = { "woocommerce":"WooCommerce","wordpress-seo":"Yoast SEO","yoast-seo":"Yoast SEO","elementor":"Elementor","elementor-pro":"Elementor Pro","contact-form-7":"Contact Form 7","wordfence":"Wordfence Security","akismet":"Akismet Anti-spam","jetpack":"Jetpack","wpforms-lite":"WPForms","wpforms":"WPForms","google-analytics-for-wordpress":"MonsterInsights","all-in-one-seo-pack":"AIOSEO","rank-math":"Rank Math SEO","really-simple-ssl":"Really Simple SSL","updraftplus":"UpdraftPlus","wp-rocket":"WP Rocket","litespeed-cache":"LiteSpeed Cache","advanced-custom-fields":"Advanced Custom Fields (ACF)","revslider":"Slider Revolution","js_composer":"WPBakery Page Builder","woocommerce-gateway-stripe":"WooCommerce Stripe Gateway","mailchimp-for-wp":"Mailchimp for WP","redirection":"Redirection","duplicate-post":"Yoast Duplicate Post","classic-editor":"Classic Editor","gutenberg":"Gutenberg","polylang":"Polylang","wpml":"WPML" };
const pretty = slug => PLUGIN_NAMES[slug] || slug.replace(/[-_]+/g, " ").replace(/\b\w/g, c => c.toUpperCase());

function verFromUrl(u) { const m = String(u).match(/[?&](?:ver|version)=([\d]+\.[\d]+(?:\.[\d]+)?)/i); return m ? m[1] : null; }
function extractSiteIntel(snapshot, detectedSlug) {
  const assets = snapshot.assets || [];
  const all = (assets.join("\n") + "\n" + (snapshot.html || "").slice(0, 600000));
  const pluginMap = new Map(); let theme = null;
  const addPlugin = (name, version) => { if (!pluginMap.has(name)) pluginMap.set(name, { name, version: version || null }); };
  let m;
  for (const a of assets) {
    const pm = a.match(/\/wp-content\/(?:mu-)?plugins\/([a-z0-9\-_]+)\//i);
    if (pm) addPlugin(pretty(pm[1].toLowerCase()), verFromUrl(a));
    const jm = a.match(/\/(?:components|modules)\/((?:com|mod)_[a-z0-9_]+)\//i);
    if (jm) addPlugin(pretty(jm[1].replace(/^(com|mod)_/, "").replace(/_/g, "-")), verFromUrl(a));
    const dm = a.match(/\/(?:sites\/all\/modules|modules\/contrib)\/([a-z0-9_]+)\//i);
    if (dm) addPlugin(pretty(dm[1].replace(/_/g, "-")), verFromUrl(a));
  }
  const wpPlugins = /\/wp-content\/(?:mu-)?plugins\/([a-z0-9\-_]+)\//gi;
  while ((m = wpPlugins.exec(all)) && pluginMap.size < 40) addPlugin(pretty(m[1].toLowerCase()), null);
  const wpTheme = all.match(/\/wp-content\/themes\/([a-z0-9\-_]+)\//i); if (wpTheme) theme = pretty(wpTheme[1].toLowerCase());
  const technologies = [];
  const globals = new Set(snapshot.globals || []);
  for (const [name, cat, re, glob, verRe] of TECH_SIGNATURES) {
    if (re.test(all) || (glob && globals.has(glob))) {
      let version = null;
      if (verRe) { const vm = all.match(verRe); if (vm) version = vm[1]; }
      technologies.push({ name, category: cat, version });
    }
  }
  return { plugins: [...pluginMap.values()], theme, technologies };
}

function detectCMS(snapshot) {
  const results = [];
  const html = (snapshot.html || "").slice(0, 600000);
  const assets = snapshot.assets || [];
  const globals = new Set(snapshot.globals || []);
  const cookieNames = snapshot.cookies || [];
  const generator = snapshot.generator || "";

  for (const sig of CMS_SIGNATURES) {
    let score = 0; const evidence = []; let version = null;
    const hit = (pts, type, detail) => { score += pts; evidence.push({ type, detail, points: pts }); };

    if (sig.generator && generator) {
      try { const mm = generator.match(new RegExp(sig.generator, "i"));
        if (mm) { hit(55, "Meta generator", generator); if (mm[1]) version = mm[1]; } } catch(e){}
    }
    for (const pat of sig.assets || []) {
      try { const re = new RegExp(pat, "i");
        const found = assets.find(a => re.test(a));
        if (found) { hit(30, "Asset / CDN path", found.slice(0,120)); break; } } catch(e){}
    }
    for (const pat of sig.html || []) {
      try { if (new RegExp(pat, "i").test(html)) { hit(22, "HTML signature", pat); break; } } catch(e){}
    }
    for (const g of sig.globals || []) if (globals.has(g)) hit(30, "JS global", g);
    for (const c of sig.cookies || []) if (cookieNames.some(n => n.startsWith(c))) hit(25, "Cookie", c + "*");
    for (const sel of sig.dom || []) if ((snapshot.domHits||[]).includes(sel)) hit(20, "DOM element", sel);
    if (!version) {
      const mm = html.match(new RegExp(sig.slug + "[^\"']{0,40}?(?:ver(?:sion)?[=/])\\s*([0-9]+\\.[0-9]+(?:\\.[0-9]+)?)", "i"));
      if (mm) version = mm[1];
    }
    if (score > 0) results.push({ slug: sig.slug, name: sig.name, category: sig.category, color: sig.color,
      score, confidence: Math.min(99, score), version, evidence });
  }
  results.sort((a,b) => b.score - a.score);
  const top = results[0] || null;
  const detected = top && top.score >= 30 ? top : null;
  let addons = [];
  if (detected && detected.slug === "wordpress") {
    const woo = results.find(r => r.slug === "woocommerce" && r.score >= 30);
    if (woo) addons.push(woo);
  }
  const intel = extractSiteIntel(snapshot, detected && detected.slug);
  const health = [];
  if (typeof checkHealth === "function") {
    if (detected && detected.version) { const h = checkHealth(detected.slug, detected.version); if (h) health.push(h); }
    for (const t of intel.technologies) { if (t.version) { const h = checkHealth(t.name.toLowerCase().replace(/\.js$/, ""), t.version); if (h) health.push(h); } }
  }
  let domain = ""; try { domain = new URL(snapshot.url).hostname; } catch(e){}
  return { detected, addons, candidates: results.slice(0,5), url: snapshot.url, title: snapshot.title,
           domain, generator, plugins: intel.plugins, theme: intel.theme, technologies: intel.technologies,
           lastModified: snapshot.lastModified || null, health, serverInfo: null, headerSignals: [],
           detectedAt: new Date().toISOString() };
}
if (typeof module !== "undefined") module.exports = { detectCMS, extractSiteIntel };
