(function () {
  "use strict";
  const form = document.getElementById("check-form");
  const input = document.getElementById("url-input");
  const button = document.getElementById("check-button");
  const statusEl = document.getElementById("status");
  const resultEl = document.getElementById("result");
  const pasteBox = document.getElementById("paste-box");
  const htmlInput = document.getElementById("html-input");
  const pasteButton = document.getElementById("paste-button");
  let currentResult = null;
  let currentMeta = null;

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const setStatus = (text, kind) => {
    statusEl.textContent = text || "";
    statusEl.className = "status" + (kind ? " " + kind : "");
  };

  function normalizeUrl(raw) {
    let value = String(raw || "").trim();
    if (!value) throw new Error("Enter a website URL first.");
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value = "https://" + value;
    let url;
    try { url = new URL(value); } catch (e) { throw new Error("That does not look like a valid website URL."); }
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("Only public http and https websites can be checked.");
    if (url.username || url.password) throw new Error("Remove the username and password from the URL before checking.");
    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".local") || host === "::1" || host.startsWith("fe80:") || host.startsWith("fc") || host.startsWith("fd")) {
      throw new Error("Local and private network addresses cannot be checked here.");
    }
    const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (ipv4) {
      const a = Number(ipv4[1]), b = Number(ipv4[2]);
      if (a === 10 || a === 127 || a === 0 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 169 && b === 254)) {
        throw new Error("Local and private network addresses cannot be checked here.");
      }
    }
    for (const key of url.searchParams.keys()) {
      if (/^(token|access_token|api_key|apikey|key|password|secret|auth|signature)$/i.test(key)) {
        throw new Error("This URL contains a secret-looking parameter. Remove it before checking so it is not sent to a fetch proxy.");
      }
    }
    return url;
  }

  async function fetchWithTimeout(url, ms) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      return await fetch(url, { method: "GET", credentials: "omit", redirect: "follow", signal: controller.signal, headers: { "Accept": "text/html,application/xhtml+xml" } });
    } finally {
      clearTimeout(timer);
    }
  }

  function looksLikeHtml(text) {
    const head = String(text || "").slice(0, 4000).toLowerCase();
    return head.includes("<html") || head.includes("<!doctype html") || head.includes("<head") || head.includes("<body") || head.includes("<title") || head.includes("<meta");
  }

  async function fetchSite(url) {
    const target = url.href;
    const routes = [
      { name: "Direct fetch", url: target },
      { name: "cors.dev proxy", url: "https://proxy.cors.dev/" + target },
      { name: "AllOrigins proxy", url: "https://api.allorigins.win/raw?url=" + encodeURIComponent(target) },
      { name: "CodeTabs proxy", url: "https://api.codetabs.com/v1/proxy/?quest=" + encodeURIComponent(target) }
    ];
    const errors = [];
    for (const route of routes) {
      setStatus("Fetching the page via " + route.name + "...");
      try {
        const response = await fetchWithTimeout(route.url, 18000);
        if (!response.ok) throw new Error("HTTP " + response.status);
        const text = await response.text();
        if (!looksLikeHtml(text)) throw new Error("Response was not HTML");
        return {
          html: text.slice(0, 2000000),
          route: route.name,
          finalUrl: route.name === "Direct fetch" && response.url ? response.url : target,
          lastModified: response.headers.get("last-modified") || null,
          bytes: new Blob([text]).size
        };
      } catch (e) {
        errors.push(route.name + ": " + (e && e.name === "AbortError" ? "timed out" : (e.message || "failed")));
      }
    }
    throw new Error("The site could not be fetched from this static page. " + errors.join("; ") + ". Paste the page HTML below, or use the Chrome extension on the live page.");
  }

  function inferGlobals(html) {
    const found = new Set();
    const checks = [
      ["bigcartel", /window\.bigcartel\s*=/i], ["_bcaq", /\b_bcaq\b/i],
      ["Shopify", /window\.Shopify\b|var\s+Shopify\s*=/i],
      ["Drupal", /window\.Drupal\b|drupalSettings/i], ["drupalSettings", /drupalSettings/i],
      ["Joomla", /window\.Joomla\b|Joomla\./i], ["Squarespace", /SQUARESPACE_CONTEXT/i],
      ["Webflow", /window\.Webflow\b/i], ["Ghost", /window\.Ghost\b/i],
      ["__NEXT_DATA__", /__NEXT_DATA__/i], ["__NUXT__", /__NUXT__/i],
      ["__bolt", /__bolt\b/i], ["__websim", /__websim/i]
    ];
    for (const [name, re] of checks) if (re.test(html)) found.add(name);
    return [...found];
  }

  function snapshotFromHtml(html, url, lastModified) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const assets = [];
    doc.querySelectorAll("script[src], link[href], img[src], iframe[src], source[src]").forEach(el => {
      const raw = el.getAttribute("src") || el.getAttribute("href");
      if (!raw) return;
      try { assets.push(new URL(raw, url).href); } catch (e) { assets.push(raw); }
    });
    const domHits = [];
    for (const sig of CMS_SIGNATURES) {
      for (const selector of sig.dom || []) {
        try { if (doc.querySelector(selector)) domHits.push(selector); } catch (e) {}
      }
    }
    const generator = doc.querySelector("meta[name='generator']")?.getAttribute("content") || "";
    return {
      html,
      assets: [...new Set(assets)],
      globals: inferGlobals(html),
      cookies: [],
      domHits,
      generator,
      url,
      title: doc.title || "",
      lastModified: lastModified || null
    };
  }

  function evidenceTable(evidence) {
    if (!evidence || !evidence.length) return '<p class="muted">No evidence signals fired.</p>';
    return `<table><thead><tr><th>Signal</th><th>Detail</th><th>Points</th></tr></thead><tbody>${
      evidence.map(e => `<tr><td>${esc(e.type)}</td><td><code>${esc(e.detail)}</code></td><td>${esc(e.points)}</td></tr>`).join("")
    }</tbody></table>`;
  }

  function render(result, meta) {
    currentResult = result;
    currentMeta = meta;
    const d = result.detected;
    const ai = result.ai;
    const cmsCard = d ? `
      <article class="card verdict-card">
        <div class="kicker">CMS / platform</div>
        <div class="cms-title">
          <div class="tile" style="background:${esc(d.color || "#312e81")}">${esc(d.initials || d.name.slice(0, 2))}</div>
          <div><h3>${esc(d.name)}${d.version ? " " + esc(d.version) : ""}</h3><div class="sub">${esc(d.category)}</div></div>
        </div>
        <div class="confidence"><b>${esc(d.confidence)}%</b><div class="meter" aria-hidden="true"><span style="width:${Math.min(100, d.confidence)}%"></span></div><span class="muted">match</span></div>
        <div class="chips">
          ${result.theme ? `<span class="chip">Theme: ${esc(result.theme)}</span>` : ""}
          ${(result.addons || []).map(a => `<span class="chip">Add-on: ${esc(a.name)}</span>`).join("")}
          <span class="chip">${esc(d.evidence.length)} evidence signals</span>
        </div>
      </article>` : `
      <article class="card verdict-card">
        <div class="kicker">CMS / platform</div>
        <div class="cms-title"><div class="tile" style="background:#64748b">?</div>
        <div><h3>No CMS detected</h3><div class="sub">Hand-coded, static, JavaScript-rendered, or hiding its fingerprints.</div></div></div>
        <p class="note">None of the ${CMS_SIGNATURES.length} signatures matched strongly enough in the fetched HTML.</p>
      </article>`;

    const aiCard = `
      <article class="card verdict-card ai-card ${esc(ai.verdict)}">
        <div class="kicker">AI builder check</div>
        <h3 class="ai-title" style="margin-top:14px">${esc(ai.tool ? ai.tool.name : ai.label)}</h3>
        <div class="sub">${esc(ai.tool ? ai.label : "Fingerprint result")}</div>
        <div class="confidence"><b>${esc(ai.confidence)}%</b><div class="meter" aria-hidden="true"><span style="width:${Math.min(100, ai.confidence)}%"></span></div><span class="muted">evidence</span></div>
        <p class="note">${esc(ai.note)}</p>
      </article>`;

    const tech = result.technologies && result.technologies.length
      ? `<div class="chips">${result.technologies.map(t => `<span class="chip">${esc(t.name)}${t.version ? " <small>v" + esc(t.version) + "</small>" : ""} <small>${esc(t.category)}</small></span>`).join("")}</div>`
      : '<p class="muted">No tracked technologies were exposed in the fetched HTML.</p>';
    const plugins = result.plugins && result.plugins.length
      ? `<div class="chips">${result.plugins.map(p => `<span class="chip">${esc(p.name)}${p.version ? " <small>v" + esc(p.version) + "</small>" : ""}</span>`).join("")}</div>`
      : '<p class="muted">No plugins or extensions were exposed.</p>';
    const candidates = result.candidates && result.candidates.length > 1
      ? `<table><tbody>${result.candidates.map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.score)} pts</td></tr>`).join("")}</tbody></table>`
      : '<p class="muted">No runner-up candidates.</p>';

    resultEl.innerHTML = `
      <div class="result-head">
        <div><h2>Result for ${esc(result.domain || meta.url)}</h2>
        <p>${esc(meta.url)}<br><span class="small">Fetched via ${esc(meta.route)} · ${esc(Math.round((meta.bytes || 0) / 1024))} KB HTML · ${esc(new Date(result.detectedAt).toLocaleString())}</span></p></div>
        <div class="actions">
          <button type="button" id="copy-link">Copy share link</button>
          <button type="button" id="copy-json">Copy JSON</button>
          <button type="button" id="download-json">Download JSON</button>
        </div>
      </div>
      <div class="verdict-grid">${cmsCard}${aiCard}</div>
      <div class="grid-2">
        <section class="card"><h3 class="section">CMS evidence</h3>${evidenceTable(d ? d.evidence : [])}</section>
        <section class="card"><h3 class="section">AI evidence</h3>${evidenceTable(ai.evidence)}</section>
      </div>
      <div class="grid-2">
        <section class="card"><h3 class="section">Technologies</h3>${tech}</section>
        <section class="card"><h3 class="section">Plugins and extensions</h3>${plugins}</section>
      </div>
      <section class="card"><h3 class="section">Other CMS candidates</h3>${candidates}
        <p class="muted small">The web checker cannot read cookies, response headers or live JavaScript globals. The Chrome extension checks those on the open page and can be more accurate.</p>
      </section>`;
    wireActions();
    resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function wireActions() {
    const copyLink = document.getElementById("copy-link");
    const copyJson = document.getElementById("copy-json");
    const downloadJson = document.getElementById("download-json");
    if (copyLink) copyLink.onclick = async () => {
      const link = location.origin + location.pathname + "?url=" + encodeURIComponent(currentMeta.url);
      await navigator.clipboard.writeText(link);
      copyLink.textContent = "Copied";
      setTimeout(() => copyLink.textContent = "Copy share link", 1500);
    };
    if (copyJson) copyJson.onclick = async () => {
      await navigator.clipboard.writeText(JSON.stringify({ ...currentResult, fetch: currentMeta }, null, 2));
      copyJson.textContent = "Copied";
      setTimeout(() => copyJson.textContent = "Copy JSON", 1500);
    };
    if (downloadJson) downloadJson.onclick = () => {
      const blob = new Blob([JSON.stringify({ ...currentResult, fetch: currentMeta }, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "cms-report-" + (currentResult.domain || "site") + ".json";
      a.click();
      URL.revokeObjectURL(a.href);
    };
  }

  async function checkUrl(raw) {
    const url = normalizeUrl(raw);
    input.value = url.href;
    button.disabled = true;
    resultEl.innerHTML = "";
    try {
      const fetched = await fetchSite(url);
      setStatus("Analyzing fingerprints...", "");
      const snapshot = snapshotFromHtml(fetched.html, fetched.finalUrl, fetched.lastModified);
      const result = detectCMS(snapshot);
      render(result, { url: url.href, finalUrl: fetched.finalUrl, route: fetched.route, bytes: fetched.bytes });
      setStatus("Done. " + (result.detected ? result.detected.name + " detected. " : "No CMS detected. ") + result.ai.label + ".", "ok");
      history.replaceState(null, "", "?url=" + encodeURIComponent(url.href));
    } catch (e) {
      setStatus(e.message || "The check failed.", "error");
      pasteBox.open = true;
      resultEl.innerHTML = `<section class="card error-card"><h3 class="section">Fetch blocked</h3><p>${esc(e.message || "The check failed.")}</p></section>`;
    } finally {
      button.disabled = false;
    }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    checkUrl(input.value);
  });
  document.querySelectorAll("[data-sample]").forEach(el => {
    el.addEventListener("click", () => checkUrl(el.dataset.sample));
  });
  pasteButton.addEventListener("click", () => {
    const html = htmlInput.value.trim();
    if (!html) { setStatus("Paste the page HTML first.", "error"); return; }
    let url = "https://pasted-html.example/";
    try { url = normalizeUrl(input.value || url).href; } catch (e) {}
    const snapshot = snapshotFromHtml(html.slice(0, 2000000), url, null);
    const result = detectCMS(snapshot);
    render(result, { url, finalUrl: url, route: "Pasted HTML", bytes: new Blob([html]).size });
    setStatus("Pasted HTML analyzed locally in your browser.", "ok");
  });

  const initial = new URLSearchParams(location.search).get("url");
  if (initial) checkUrl(initial);
})();
