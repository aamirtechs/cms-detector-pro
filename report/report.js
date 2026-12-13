const app = document.getElementById("app");
const sub = document.getElementById("sub");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
const fmt = iso => { const d = new Date(iso); return isNaN(d) ? iso : d.toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}); };
let current = null;

function render(r) {
  current = r;
  if (!r) { sub.textContent = "No scan found - scan a site first, then open the report from the popup."; app.innerHTML = ""; return; }
  const d = r.detected; const si = r.serverInfo || {};
  sub.textContent = (r.domain || "") + " · scanned " + fmt(r.detectedAt);
  const serverRows = [
    ["Server", si.server ? si.server + (si.serverVersion ? " " + si.serverVersion : "") : null],
    ["PHP", si.php], ["Platform / hosting", si.platform], ["CDN", si.cdn],
    ["X-Powered-By", si.poweredBy], ["X-Generator header", si.generatorHeader],
    ["Page last updated", r.lastModified], ["Theme", r.theme]
  ].filter(([,v]) => v);
  app.innerHTML = `
    ${r.migration ? `<div class="mig">🔁 Stack changed since your last scan of this site: <b>${esc(r.migration.from)} → ${esc(r.migration.to)}</b></div>` : ""}
    <div class="card hero">
      ${d ? `<img src="../icons/cms/${d.slug}/128.png" alt="">` : `<img src="../icons/default/128.png" alt="">`}
      <div><h2>${d ? esc(d.name) + (d.version ? " " + esc(d.version) : "") : "No CMS detected"}</h2>
      <div class="muted">${d ? esc(d.category) + " · " + d.confidence + "% confidence · score " + d.score : "No signature matched strongly enough"}</div>
      <div class="muted small">${esc(r.url)}</div></div>
    </div>
    ${(r.health && r.health.length) ? `<div class="card"><h2 class="sec" style="margin-top:0">Version health</h2>${r.health.map(h=>`<div class="flag ${h.status}">${esc(h.note)}</div>`).join("")}</div>` : ""}
    ${r.ai ? `<div class="card ai-report ${esc(r.ai.verdict)}"><h2 class="sec" style="margin-top:0">AI builder check</h2>
      <p><b>${esc(r.ai.tool ? r.ai.tool.name : r.ai.label)}</b> <span class="chip">${esc(r.ai.confidence)}%</span></p>
      <p class="muted">${esc(r.ai.tool ? r.ai.label + ". " : "")}${esc(r.ai.note)}</p>
      ${r.ai.evidence?.length ? `<table><tr><th>Signal</th><th>Detail</th><th>Points</th></tr>${r.ai.evidence.map(e=>`<tr><td>${esc(e.type)}</td><td><code>${esc(e.detail)}</code></td><td>${esc(e.points)}</td></tr>`).join("")}</table>` : ""}</div>` : ""}
    <div class="grid">
      <div class="card"><h2 class="sec" style="margin-top:0">Server & platform</h2>
        ${serverRows.length ? `<table>${serverRows.map(([k,v])=>`<tr><td class="muted">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join("")}</table>` : `<p class="muted">No server details were exposed.</p>`}</div>
      <div class="card"><h2 class="sec" style="margin-top:0">Plugins & extensions (${r.plugins?.length || 0})</h2>
        ${r.plugins?.length ? r.plugins.map(p=>`<span class="tag">${esc(p.name)}${p.version ? ` <small>v${esc(p.version)}</small>` : ""}</span>`).join("") : `<p class="muted">None exposed.</p>`}</div>
    </div>
    <div class="card"><h2 class="sec" style="margin-top:0">Technologies (${r.technologies?.length || 0})</h2>
      ${r.technologies?.length ? r.technologies.map(t=>`<span class="tag">${esc(t.name)}${t.version ? ` <small>v${esc(t.version)}</small>` : ""} <small>${esc(t.category)}</small></span>`).join("") : `<p class="muted">None detected.</p>`}</div>
    ${d ? `<div class="card"><h2 class="sec" style="margin-top:0">Evidence (${d.evidence.length})</h2>
      <table><tr><th>Signal</th><th>Detail</th><th>Points</th></tr>
      ${d.evidence.map(e=>`<tr><td>${esc(e.type)}</td><td><code>${esc(e.detail)}</code></td><td>+${e.points}</td></tr>`).join("")}</table></div>` : ""}
    ${(r.candidates && r.candidates.length > 1) ? `<div class="card"><h2 class="sec" style="margin-top:0">All candidates</h2>
      <table>${r.candidates.map(c=>`<tr><td>${esc(c.name)}</td><td>${c.score} pts</td></tr>`).join("")}</table></div>` : ""}`;
}
async function loadHistory() {
  const data = await chrome.storage.local.get("scanHistory");
  const hist = data.scanHistory || [];
  const el = document.getElementById("history");
  el.innerHTML = hist.length ? hist.map(h => `<div class="hist-row">
      ${h.cmsSlug ? `<img src="../icons/cms/${h.cmsSlug}/32.png" alt="">` : `<img src="../icons/default/32.png" alt="">`}
      <span class="d">${esc(h.domain)}</span><span>${h.cmsName ? esc(h.cmsName) + (h.version ? " " + esc(h.version) : "") : "No CMS"}</span>
      ${h.cmsName ? `<span class="chip">${h.confidence}%</span>` : ""}${h.aiTool ? `<span class="chip ai-chip">AI: ${esc(h.aiTool)} ${esc(h.aiConfidence || 0)}%</span>` : ""}<span class="t">${fmt(h.ts)}</span></div>`).join("")
    : `<p class="muted" style="margin:4px">No scans yet.</p>`;
}
(async () => {
  const tabId = new URLSearchParams(location.search).get("tab");
  let r = null;
  if (tabId) { const s = await chrome.storage.session.get("tab_" + tabId); r = s["tab_" + tabId] || null; }
  if (!r) { const data = await chrome.storage.local.get("scanHistory"); const h = (data.scanHistory || [])[0];
    if (h) { const s = await chrome.storage.session.get(null); r = Object.values(s).find(x => x && x.domain === h.domain) || null; } }
  render(r); loadHistory();
})();
document.getElementById("print").onclick = () => window.print();
document.getElementById("clear").onclick = async () => { await chrome.storage.local.remove("scanHistory"); loadHistory(); };
document.getElementById("export").onclick = () => {
  if (!current) return;
  const blob = new Blob([JSON.stringify(current, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = "cms-report-" + (current.domain || "site") + ".json"; a.click(); URL.revokeObjectURL(a.href);
};
