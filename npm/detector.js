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
  if (!theme) {
    const bcTheme = all.match(/<meta[^>]+name=["']theme_name["'][^>]+content=["']([^"']+)["']/i)
      || all.match(/window\.bigcartel[\s\S]{0,3000}?"theme"\s*:\s*\{\s*"name"\s*:\s*"([^"]+)"/i);
    if (bcTheme) theme = bcTheme[1];
  }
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

/* AI-generated website detection.
   This is fingerprint detection, not authorship proof. A direct builder host,
   generator tag, badge script or explicit attribution can identify the tool.
   A normal platform that merely offers AI features (Framer, Wix, Webflow and
   similar) is reported as builder-only, because the same fingerprint appears
   on hand-built sites. Generic scaffold clues can only reach "possible". */
const AI_TOOL_SIGNATURES = [
  { slug: "muse", name: "Muse (Meta)", aliases: ["Meta Muse", "Muse AI", "Muse"],
    hosts: [[96, /(^|\.)muse\.ai\/library\/artifacts\//i, "Muse artifact URL"], [94, /(^|\.)cf\.metaaiusercontent\.com$/i, "Meta AI content host"]],
    generator: [[96, /\bMeta Muse\b|\bMuse AI\b/i, "Generator names Muse"]],
    html: [[90, /muse\.ai\/library\/artifacts\//i, "Link to a Muse artifact"], [88, /cf\.metaaiusercontent\.com/i, "Meta AI content asset"]] },
  { slug: "claude", name: "Claude", aliases: ["Claude Code", "Anthropic Claude", "Claude"],
    hosts: [[97, /(^|\.)claude\.ai\/public\/artifacts\//i, "Published Claude artifact URL"], [96, /(^|\.)(frame\.)?claudeusercontent\.com$/i, "Claude artifact host"]],
    generator: [[96, /\bClaude(?: Code)?\b/i, "Generator names Claude"]],
    html: [[92, /claude\.ai\/public\/artifacts\//i, "Link to a published Claude artifact"], [90, /claudeusercontent\.com/i, "Claude artifact asset"]] },
  { slug: "chatgpt", name: "ChatGPT", aliases: ["ChatGPT Sites", "OpenAI ChatGPT", "ChatGPT"],
    hosts: [[97, /(^|\.)chatgpt\.site$/i, "ChatGPT Sites host"]],
    generator: [[96, /\bChatGPT(?: Sites)?\b/i, "Generator names ChatGPT"]],
    html: [[90, /(^|[^a-z0-9.-])[a-z0-9.-]+\.chatgpt\.site\b/i, "Link to a ChatGPT Site"]] },
  { slug: "lovable", name: "Lovable", aliases: ["Lovable"],
    hosts: [[97, /(^|\.)lovable(project)?\.app$/i, "Lovable hosting domain"]],
    generator: [[97, /\bLovable\b/i, "Generator names Lovable"]],
    assets: [[96, /(^|\.)gpteng\.co\b/i, "Lovable / GPT Engineer script host"], [94, /\/lovable-uploads\//i, "Lovable uploads path"]],
    html: [[92, /lovable-badge|data-lovable|lovable\.dev\/projects\//i, "Lovable badge or project marker"], [88, /\/lovable-uploads\//i, "Lovable uploads path"]] },
  { slug: "bolt", name: "Bolt.new", aliases: ["Bolt.new", "Bolt"],
    hosts: [[96, /(^|\.)bolt\.host$/i, "Bolt hosting domain"]],
    generator: [[95, /\bBolt\.new\b|\bStackBlitz\b/i, "Generator names Bolt or StackBlitz"]],
    assets: [[92, /bolt\.new\/badge\.js/i, "Bolt badge script"]],
    html: [[90, /bolt\.new\/~|__bolt\b|built with bolt/i, "Bolt source marker"]],
    globals: [[90, "__bolt", "Bolt runtime global"]] },
  { slug: "v0", name: "v0 by Vercel", aliases: ["v0 by Vercel", "v0.dev", "v0.app", "v0"],
    hosts: [[96, /(^|\.)v0\.(app|dev|build)$/i, "v0 hosting domain"], [88, /^v0-[a-z0-9-]+\.vercel\.app$/i, "Default v0 Vercel domain"]],
    generator: [[97, /\bv0(?:\.dev|\.app| by Vercel)?\b/i, "Generator names v0"]],
    assets: [[90, /(^|\.)v0\.dev\b/i, "v0 asset host"]],
    html: [[92, /v0-built-with-button|data-v0-t=|v0\.dev\/chat\//i, "v0 badge or source marker"]] },
  { slug: "replit", name: "Replit Agent", aliases: ["Replit Agent", "Replit AI", "Replit"],
    hosts: [[74, /(^|\.)replit\.(app|dev)$|(^|\.)repl\.co$/i, "Replit hosting domain"]],
    generator: [[88, /\bReplit\b/i, "Generator names Replit"]],
    html: [[90, /replit-badge|__replco\b/i, "Replit badge or runtime marker"], [88, /built on Replit\. Update this description/i, "Default Replit meta description"]] },
  { slug: "durable", name: "Durable", aliases: ["Durable AI", "Durable"],
    hosts: [[94, /(^|\.)(durable\.co|mydurable\.com|durablesites\.com)$/i, "Durable hosting domain"]],
    generator: [[95, /\bDurable\b/i, "Generator names Durable"]],
    assets: [[90, /(^|\.)(durable\.co|durablesites\.com)\b/i, "Durable asset host"]] },
  { slug: "gamma", name: "Gamma", aliases: ["Gamma AI", "Gamma"],
    hosts: [[92, /(^|\.)gamma\.site$/i, "Gamma site host"]],
    generator: [[92, /\bGamma\b/i, "Generator names Gamma"]] },
  { slug: "websim", name: "Websim", aliases: ["Websim AI", "Websim"],
    hosts: [[94, /(^|\.)websim\.(ai|com)$/i, "Websim host"]],
    html: [[92, /__websim[_-]/i, "Websim runtime marker"]],
    globals: [[92, "__websim", "Websim runtime global"]] },
  { slug: "gemini", name: "Gemini", aliases: ["Google Gemini", "Gemini AI", "Gemini"],
    hosts: [[82, /(^|\.)aistudio\.google\.com$/i, "Google AI Studio host"]],
    generator: [[94, /\b(?:Google )?Gemini(?: AI)?\b/i, "Generator names Gemini"]] },
  { slug: "cursor", name: "Cursor", aliases: ["Cursor AI", "Cursor"] },
  { slug: "windsurf", name: "Windsurf", aliases: ["Windsurf AI", "Windsurf"] },
  { slug: "copilot", name: "GitHub Copilot", aliases: ["GitHub Copilot", "Copilot"] },
  { slug: "codex", name: "OpenAI Codex", aliases: ["OpenAI Codex", "Codex"] },
  { slug: "devin", name: "Devin", aliases: ["Devin AI", "Devin"] },
  { slug: "framer-ai", name: "Framer", builderOnly: true, aliases: ["Framer AI"],
    hosts: [[42, /(^|\.)framer\.(website|app|ai)$/i, "Framer hosting domain"]],
    generator: [[42, /\bFramer\b/i, "Generator names Framer"]],
    html: [[38, /data-framer-|framerusercontent\.com/i, "Framer runtime fingerprint"]] },
  { slug: "wix-ai", name: "Wix", builderOnly: true, aliases: ["Wix AI", "Wix ADI"],
    hosts: [[34, /(^|\.)wixsite\.com$/i, "Wix hosting domain"]],
    generator: [[34, /Wix\.com Website Builder/i, "Generator names Wix"]] },
  { slug: "webflow-ai", name: "Webflow", builderOnly: true, aliases: ["Webflow AI"],
    hosts: [[34, /(^|\.)webflow\.io$/i, "Webflow hosting domain"]],
    generator: [[34, /\bWebflow\b/i, "Generator names Webflow"]] },
  { slug: "squarespace-ai", name: "Squarespace", builderOnly: true, aliases: ["Squarespace AI", "Squarespace Blueprint"],
    generator: [[32, /\bSquarespace\b/i, "Generator names Squarespace"]] },
  { slug: "hostinger-ai", name: "Hostinger", builderOnly: true, aliases: ["Hostinger AI"],
    generator: [[44, /Hostinger(?: Website Builder)?/i, "Generator names Hostinger"]] },
  { slug: "10web-ai", name: "10Web", builderOnly: true, aliases: ["10Web AI"],
    generator: [[48, /\b10Web\b/i, "Generator names 10Web"]],
    assets: [[44, /(^|\.)10web\.io\b/i, "10Web asset host"]] },
  { slug: "godaddy-airo", name: "GoDaddy Airo", builderOnly: true, aliases: ["GoDaddy Airo", "GoDaddy AI"],
    generator: [[36, /GoDaddy/i, "Generator names GoDaddy"]] },
];

function aiEscapeRegExp(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function detectAIBuilder(snapshot) {
  const html = String(snapshot.html || "").slice(0, 600000);
  const assets = (snapshot.assets || []).join("\n");
  const generator = String(snapshot.generator || "");
  const title = String(snapshot.title || "");
  const globals = new Set(snapshot.globals || []);
  let host = "", hostPath = "";
  try { const u = new URL(snapshot.url || ""); host = u.hostname.toLowerCase(); hostPath = host + u.pathname; } catch (e) {}
  const headers = {};
  if (Array.isArray(snapshot.headers)) {
    for (const item of snapshot.headers) headers[String(item.name || "").toLowerCase()] = String(item.value || "");
  } else if (snapshot.headers && typeof snapshot.headers === "object") {
    for (const [k, v] of Object.entries(snapshot.headers)) headers[String(k).toLowerCase()] = String(v || "");
  }
  const comments = (html.match(/<!--[\s\S]*?-->/g) || []).join("\n");
  const metaText = (html.match(/<meta\b[^>]*>/gi) || []).join("\n");
  const byTool = new Map();

  const add = (sig, points, type, detail) => {
    if (!byTool.has(sig.slug)) byTool.set(sig.slug, { slug: sig.slug, name: sig.name, builderOnly: !!sig.builderOnly, score: 0, evidence: [] });
    const item = byTool.get(sig.slug);
    if (item.evidence.some(e => e.type === type && e.detail === detail)) return;
    item.score = Math.max(item.score, points) + Math.min(6, item.evidence.length * 2);
    item.evidence.push({ type, detail, points });
  };
  const testRules = (sig, rules, text, type) => {
    for (const [points, re, detail] of rules || []) if (re.test(text)) add(sig, points, type, detail);
  };

  for (const sig of AI_TOOL_SIGNATURES) {
    testRules(sig, sig.hosts, host, "Hosting fingerprint");
    testRules(sig, sig.hosts, hostPath, "Hosting fingerprint");
    testRules(sig, sig.generator, generator, "Meta generator");
    testRules(sig, sig.assets, assets, "Asset fingerprint");
    testRules(sig, sig.html, html, "HTML fingerprint");
    for (const [points, globalName, detail] of sig.globals || []) {
      if (globals.has(globalName) || [...globals].some(g => g.startsWith(globalName))) add(sig, points, "JS global", detail);
    }
    // Explicit attribution is strongest in a comment or meta tag. Visible
    // "built with" text is useful, but it can also be an article about a tool.
    for (const alias of sig.aliases || []) {
      if (sig.slug === "muse" && alias === "Muse" && /Adobe Muse/i.test(html + generator)) continue;
      const a = aiEscapeRegExp(alias);
      const attribution = new RegExp("(?:generated|created|built|made|designed|developed|published)\\s+(?:by|with|using)\\s+(?:the\\s+)?" + a + "\\b|\\b" + a + "\\s+(?:generated|created|built)\\b|AI[- ]generated\\s+(?:by|with|using)\\s+" + a + "\\b", "i");
      if (attribution.test(comments)) add(sig, 94, "Source attribution", "HTML comment names " + sig.name);
      else if (attribution.test(metaText)) add(sig, 94, "Meta attribution", "Meta tag names " + sig.name);
      else if (attribution.test(html)) add(sig, sig.builderOnly ? 88 : 76, "Page attribution", "Page text names " + sig.name);
      const badge = new RegExp("(?:built|made|created|powered)\\s+with\\s+" + a + "\\b", "i");
      if (badge.test(html) && !attribution.test(html)) add(sig, sig.builderOnly ? 84 : 72, "Built-with badge", "Built-with text names " + sig.name);
    }
  }
  if (headers["x-lov-locale"]) {
    const lovable = AI_TOOL_SIGNATURES.find(s => s.slug === "lovable");
    add(lovable, 95, "Response header", "x-lov-locale header present");
  }
  if (headers["x-generator"]) {
    for (const sig of AI_TOOL_SIGNATURES) testRules(sig, sig.generator, headers["x-generator"], "Response header");
  }

  const candidates = [...byTool.values()]
    .map(c => ({ ...c, confidence: Math.min(99, Math.round(c.score)) }))
    .sort((a, b) => b.confidence - a.confidence);
  const top = candidates[0] || null;

  const weak = [];
  const weakHit = (points, detail, ok) => { if (ok) weak.push({ type: "Weak scaffold signal", detail, points }); };
  weakHit(14, "Unedited starter title or description", /^(vite \+ react|create next app|react app|next\.js app|my app|untitled)$/i.test(title.trim()) || /generated by create-next-app|vite \+ react/i.test(html));
  weakHit(12, "Placeholder copy or contact details", /lorem ipsum|your@email\.com|hello@example\.com|123 main street|john doe/i.test(html));
  weakHit(10, "Tailwind browser CDN", /cdn\.tailwindcss\.com/i.test(html + assets));
  weakHit(8, "Inter or Geist default font stack", /family=(Inter|Geist)|font-family:[^;}]*\b(Inter|Geist)\b/i.test(html));
  weakHit(8, "Lucide icon set", /lucide(?:-react)?|data-lucide=/i.test(html + assets));
  weakHit(9, "shadcn or Radix component fingerprints", /data-radix-|radix-ui|shadcn/i.test(html + assets));
  weakHit(7, "Framer Motion runtime", /framer-motion/i.test(html + assets));
  weakHit(8, "Mostly single-file page with inline CSS and JS", html.length > 20000 && /<style\b/i.test(html) && /<script\b(?![^>]*\bsrc=)/i.test(html) && (snapshot.assets || []).length <= 3);
  const weakScore = Math.min(58, weak.reduce((sum, e) => sum + e.points, 0));

  if (top && top.confidence >= 85) {
    return { verdict: "confirmed", label: "AI-built fingerprint confirmed", confidence: top.confidence,
      tool: { slug: top.slug, name: top.name }, evidence: top.evidence, candidates,
      note: "A direct builder fingerprint or explicit attribution was found. The owner may still have edited the result by hand." };
  }
  if (top && top.confidence >= 60) {
    return { verdict: "likely", label: "Likely AI-built", confidence: top.confidence,
      tool: { slug: top.slug, name: top.name }, evidence: top.evidence, candidates,
      note: "The evidence points to this AI builder, but it is not absolute proof of how every part was made." };
  }
  if (top && top.builderOnly && top.confidence >= 30) {
    return { verdict: "builder_only", label: "AI-capable builder detected", confidence: top.confidence,
      tool: { slug: top.slug, name: top.name }, evidence: top.evidence, candidates,
      note: top.name + " offers AI generation, but this fingerprint also appears on hand-built sites. AI generation is not proven." };
  }
  if (weak.length >= 3 && weakScore >= 35) {
    return { verdict: "possible", label: "Possible AI-assisted scaffold", confidence: weakScore,
      tool: top && top.confidence >= 45 ? { slug: top.slug, name: top.name } : null,
      evidence: [...(top && top.confidence >= 45 ? top.evidence : []), ...weak], candidates,
      note: "Only generic scaffold clues were found. Human developers use the same stack, so treat this as a lead, not a verdict." };
  }
  return { verdict: "no_evidence", label: "No AI-builder fingerprint found", confidence: 0,
    tool: null, evidence: weak, candidates,
    note: "This does not prove the site was hand-made. AI code deployed to a custom domain often leaves no tool fingerprint." };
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
    if (score > 0) results.push({ slug: sig.slug, name: sig.name, category: sig.category, color: sig.color, initials: sig.initials,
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
           ai: detectAIBuilder(snapshot),
           lastModified: snapshot.lastModified || null, health, serverInfo: null, headerSignals: [],
           detectedAt: new Date().toISOString() };
}
if (typeof module !== "undefined") module.exports = { detectCMS, extractSiteIntel, detectAIBuilder, AI_TOOL_SIGNATURES };
