const app = document.getElementById("app");
const heroEl = document.getElementById("hero");
const subtitle = document.getElementById("subtitle");
subtitle.textContent = CMS_SIGNATURES.length + " CMS signatures · AI check · evidence-based";
let current = null;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
const fmtDate = iso => { if (!iso) return "Not reported"; const d = new Date(iso); return isNaN(d) ? iso : d.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}); };
const parseLM = s => { if (!s) return null; const d = new Date(s); return isNaN(d) ? s : fmtDate(d.toISOString()); };
const ICONS = {
  ev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg>',
  pl: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  tech: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
  cand: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
  chev: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>'
};
function ring(conf, color) {
  const r = 35, c = 2 * Math.PI * r;
  return `<div class="ring"><svg width="84" height="84" viewBox="0 0 84 84">
    <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${color}"/><stop offset="100%" stop-color="${color}99"/></linearGradient></defs>
    <circle class="track" cx="42" cy="42" r="${r}" fill="none" stroke-width="8"/>
    <circle class="val" cx="42" cy="42" r="${r}" fill="none" stroke="url(#rg)" stroke-width="8" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${c.toFixed(1)}" data-off="${(c * (1 - conf / 100)).toFixed(1)}"/></svg>
    <div class="pct"><b>${conf}%</b><span>match</span></div></div>`;
}
function accordion(id, icon, title, count, innerHTML) {
  if (!innerHTML) return "";
  return `<section class="acc" id="${id}"><button type="button"><span class="ic">${icon}</span>${title}${count != null ? `<span class="count">${count}</span>` : ""}
    <span class="chev">${ICONS.chev}</span></button><div class="body"><div class="inner"><div class="pad">${innerHTML}</div></div></div></section>`;
}
function wireReport(tabIdHint) { const b = document.getElementById("fullreport"); if (b) b.onclick = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    chrome.tabs.create({ url: chrome.runtime.getURL("report/report.html") + "?tab=" + (tab ? tab.id : "") }); }; }
function wireAccordions() { app.querySelectorAll(".acc > button").forEach(b => b.onclick = () => b.parentElement.classList.toggle("open")); }
function animateRing() { requestAnimationFrame(() => requestAnimationFrame(() => {
  const v = app.querySelector(".ring .val"); if (v) v.style.strokeDashoffset = v.dataset.off; })); }

function render(r) {
  current = r;
  if (!r) {
    heroEl.innerHTML = `<div class="hero-empty"><img src="../icons/default/48.png"><h2>Ready when you are</h2><p>Open any website, then click Rescan.</p></div>`;
    app.innerHTML = ""; return;
  }
  const d = r.detected;
  const stats = `<div class="stats">
      <div class="stat"><div class="k">Plugins</div><div class="v">${r.plugins?.length || 0} found</div></div>
      <div class="stat"><div class="k">Technologies</div><div class="v">${r.technologies?.length || 0} found</div></div>
      <div class="stat"><div class="k">Theme</div><div class="v">${esc(r.theme || "-")}</div></div></div>`;
  const healthHTML = (r.health && r.health.length) ? `<div class="health">${r.health.map(h =>
      `<div class="hflag ${h.status}"><span class="dot"></span><span>${esc(h.note)}</span></div>`).join("")}</div>` : "";
  const migHTML = r.migration ? `<div class="migration">🔁 Stack changed since your last scan of this site: <b>${esc(r.migration.from)} → ${esc(r.migration.to)}</b></div>` : "";
  const si = r.serverInfo || {};
  const serverRows = [
      si.server ? `<div class="fact"><span class="k">Server</span><span class="v">${esc(si.server)}${si.serverVersion ? " " + esc(si.serverVersion) : ""}</span></div>` : "",
      si.php ? `<div class="fact"><span class="k">PHP</span><span class="v">${esc(si.php)}</span></div>` : "",
      si.platform ? `<div class="fact"><span class="k">Platform</span><span class="v">${esc(si.platform)}</span></div>` : "",
      si.cdn ? `<div class="fact"><span class="k">CDN</span><span class="v">${esc(si.cdn)}</span></div>` : ""
    ].join("");
  const facts = `<div class="facts">
      <div class="fact"><span class="k">Website</span><span class="v">${esc(r.domain || r.url)}</span></div>
      <div class="fact"><span class="k">Page last updated</span><span class="v">${esc(parseLM(r.lastModified) || "Not reported by the site")}</span></div>
      <div class="fact"><span class="k">Scanned</span><span class="v">${esc(fmtDate(r.detectedAt))}</span></div>${serverRows}</div>
  <button id="fullreport" class="report-btn">View full report
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 17L17 7M9 7h8v8"/></svg></button>`;
  const techAcc = r.technologies?.length ? accordion("acc-tech", ICONS.tech, "Technologies", r.technologies.length,
    `<div class="tags">${r.technologies.map(t=>`<span class="tag">${esc(t.name)}${t.version ? ` <small>v${esc(t.version)}</small>` : ""} <small>${esc(t.category)}</small></span>`).join("")}</div>`) : "";
  const ai = r.ai || { verdict: "no_evidence", label: "No AI-builder fingerprint found", confidence: 0, tool: null, evidence: [], note: "Rescan to run the AI builder check." };
  const aiHTML = `<section class="ai-card ${esc(ai.verdict)}">
      <div class="ai-top"><span class="ai-badge">AI check</span><b>${esc(ai.confidence)}%</b></div>
      <h3>${esc(ai.tool ? ai.tool.name : ai.label)}</h3>
      <p>${esc(ai.tool ? ai.label + ". " : "")}${esc(ai.note)}</p></section>`;
  const aiAcc = ai.evidence?.length ? accordion("acc-ai", ICONS.tech, "AI evidence", ai.evidence.length,
    `<ul>${ai.evidence.map(e=>`<li><b>${esc(e.type)}:</b> <code>${esc(e.detail)}</code> <small>${esc(e.points)} pts</small></li>`).join("")}</ul>`) : "";
  if (!d) {
    heroEl.innerHTML = `<div class="hero-empty"><img src="../icons/default/48.png"><h2>No CMS detected</h2>
      <p>None of the ${CMS_SIGNATURES.length} signatures matched strongly enough.<br>Hand-coded, static, or hiding its fingerprints.</p></div>`;
    app.innerHTML = `${aiHTML}${stats}${facts}
      ${accordion("acc-weak", ICONS.cand, "Weak signals", r.candidates?.length || 0,
        r.candidates?.length ? r.candidates.map(c=>`<div class="cand"><span>${esc(c.name)}</span><b>${c.score} pts</b></div>`).join("") : "")}
      ${aiAcc}${techAcc}`;
    wireAccordions(); wireReport(); return;
  }
  const label = d.confidence >= 85 ? "High confidence" : d.confidence >= 55 ? "Likely match" : "Possible match";
  heroEl.innerHTML = `<div class="hero-card">
      <div class="tile"><img src="../icons/cms/${d.slug}/128.png" alt=""></div>
      <div><h2>${esc(d.name)}</h2><div class="cat">${esc(d.category)}</div>
      <div class="chips">${d.version ? `<span class="chip ver">v${esc(d.version)}</span>` : ""}
      ${(r.addons||[]).map(a=>`<span class="chip addon">+ ${esc(a.name)}</span>`).join("")}
      <span class="chip">${esc(label)}</span></div></div></div>`;
  const pluginHTML = [
    r.theme ? `<p style="margin:0 0 9px"><b>Theme:</b> ${esc(r.theme)}</p>` : "",
    r.plugins?.length ? `<div class="tags">${r.plugins.map(p=>`<span class="tag">${esc(p.name)}${p.version ? ` <small>v${esc(p.version)}</small>` : ""}</span>`).join("")}</div>` : (r.theme ? "" : "<p style='margin:0'>No plugins or extensions exposed by this page.</p>")
  ].join("");
  app.innerHTML = `
    <div class="score-card">${ring(d.confidence, d.color)}<div><div class="lbl">${label}</div>
      <div class="sub">Verified by ${d.evidence.length} independent signal${d.evidence.length > 1 ? "s" : ""}. Open Evidence to audit every one.</div></div></div>
    ${migHTML}${aiHTML}${stats}${facts}${healthHTML}
    ${accordion("acc-ev", ICONS.ev, "Evidence", d.evidence.length,
      `<ul>${d.evidence.map(e=>`<li><b>${esc(e.type)}:</b> <code>${esc(e.detail)}</code> <small>+${e.points}</small></li>`).join("")}</ul>`)}
    ${accordion("acc-pl", ICONS.pl, "Plugins & extensions", (r.plugins?.length || 0) + (r.theme ? 1 : 0), pluginHTML)}
    ${aiAcc}${techAcc}
    ${accordion("acc-cand", ICONS.cand, "Other candidates", Math.max(0, (r.candidates?.length || 1) - 1),
      (r.candidates||[]).filter(c=>c.slug !== d.slug).map(c=>`<div class="cand"><span>${esc(c.name)}</span><b>${c.score} pts</b></div>`).join(""))}`;
  wireAccordions(); wireReport(); animateRing();
}
async function load() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return render(null);
  const saved = await chrome.storage.session.get("tab_" + tab.id);
  if (saved["tab_" + tab.id]) return render(saved["tab_" + tab.id]);
  try { const r = await chrome.tabs.sendMessage(tab.id, { type: "GET_RESULT" }); render(r || null); }
  catch(e) { render(null); }
}
document.getElementById("rescan").onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  app.innerHTML = `<div class="skel"><div class="sk w40"></div><div class="sk w90"></div><div class="sk w70"></div></div>`;
  try { await chrome.tabs.sendMessage(tab.id, { type: "RESCAN" }); } catch(e) {
    try { await chrome.scripting.executeScript({ target:{tabId:tab.id}, files:["src/signatures.js","src/health.js","src/detector.js","src/content.js"] }); } catch(_){}
  }
  setTimeout(load, 900);
};
document.getElementById("copy").onclick = async (ev) => {
  if (!current) return;
  const d = current.detected;
  const aiLine = current.ai ? `AI check: ${current.ai.tool ? current.ai.tool.name + " - " : ""}${current.ai.label} (${current.ai.confidence}%)` : null;
  const lines = d ? [
    `CMS: ${d.name}${d.version ? " " + d.version : ""} (${d.confidence}% confidence)`,
    aiLine,
    `Website: ${current.url}`,
    current.theme ? `Theme: ${current.theme}` : null,
    current.plugins?.length ? `Plugins/extensions (${current.plugins.length}): ${current.plugins.map(x=>x.name + (x.version ? " " + x.version : "")).join(", ")}` : null,
    current.technologies?.length ? `Technologies: ${current.technologies.map(t=>t.name + (t.version ? " " + t.version : "")).join(", ")}` : null,
    `Page last updated: ${parseLM(current.lastModified) || "Not reported"}`,
    `Scanned: ${fmtDate(current.detectedAt)}`,
    `Evidence:`, ...d.evidence.map(e=>`- ${e.type}: ${e.detail}`)
  ] : [`No CMS detected`, aiLine, current.url];
  await navigator.clipboard.writeText(lines.filter(Boolean).join("\n"));
  const btn = ev.currentTarget; const old = btn.innerHTML;
  btn.innerHTML = "Copied ✓"; setTimeout(() => btn.innerHTML = old, 1500);
};
load();
