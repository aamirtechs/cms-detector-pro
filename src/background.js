/* CMS Detector Pro - service worker.
   v1.3: captures main-frame response headers per tab, merges header signals into the
   page result, records scan history (with CMS-change/migration detection) and swaps
   the toolbar icon to the detected CMS, per tab. */
importScripts("signatures.js", "headers.js", "health.js", "detector.js");
const store = {};       // tabId -> result
const headersByTab = {}; // tabId -> parseHeaders() output
const HISTORY_KEY = "scanHistory";
const HISTORY_MAX = 50;

function iconPaths(slug) {
  const base = slug ? `icons/cms/${slug}` : "icons/default";
  return { 16: `${base}/16.png`, 32: `${base}/32.png`, 48: `${base}/48.png`, 128: `${base}/128.png` };
}

if (chrome.webRequest && chrome.webRequest.onHeadersReceived) {
  chrome.webRequest.onHeadersReceived.addListener(details => {
    if (details.tabId >= 0 && details.type === "main_frame") {
      try { headersByTab[details.tabId] = parseHeaders(details.responseHeaders); } catch(e){}
    }
  }, { urls: ["<all_urls>"] }, ["responseHeaders"]);
}

function mergeHeaders(result, tabId) {
  const parsed = headersByTab[tabId];
  if (!parsed) return result;
  result.serverInfo = parsed.serverInfo;
  result.headerSignals = parsed.signals;
  const headerAI = detectAIBuilder({ url: result.url, generator: parsed.serverInfo.generatorHeader || "", headers: parsed.headers, html: "", assets: [] });
  if (headerAI.confidence > ((result.ai && result.ai.confidence) || 0)) result.ai = headerAI;
  const bySlug = {};
  for (const s of parsed.signals) bySlug[s.slug] = s;
  // PHP health flag from X-Powered-By
  if (parsed.serverInfo.php) {
    const h = checkHealth("php", parsed.serverInfo.php);
    if (h && !result.health.some(x => x.key === "php")) result.health.push(h);
  }
  const d = result.detected;
  if (d && bySlug[d.slug]) {
    const s = bySlug[d.slug];
    if (!d.evidence.some(e => e.type === s.type)) {
      d.evidence.push({ type: s.type, detail: s.detail, points: s.points });
      d.score += s.points; d.confidence = Math.min(99, d.score);
    }
    if (!d.version && s.version) d.version = s.version;
  } else if (!d) {
    // A strong header signal alone (X-Generator / platform header) can identify the CMS.
    const strong = parsed.signals.find(s => s.points >= 45);
    if (strong) {
      const sig = CMS_SIGNATURES.find(x => x.slug === strong.slug);
      if (sig) result.detected = { slug: sig.slug, name: sig.name, category: sig.category, color: sig.color, initials: sig.initials,
        score: strong.points, confidence: Math.min(99, strong.points), version: strong.version || null,
        evidence: [{ type: strong.type, detail: strong.detail, points: strong.points }] };
    }
  }
  return result;
}

async function recordHistory(result) {
  if (!result || !result.domain) return result;
  const data = await chrome.storage.local.get(HISTORY_KEY);
  const history = data[HISTORY_KEY] || [];
  const prev = history.find(h => h.domain === result.domain);
  result.migration = null;
  if (prev && prev.cmsSlug !== (result.detected ? result.detected.slug : null) && prev.cmsSlug && result.detected) {
    result.migration = { from: prev.cmsName, to: result.detected.name, when: prev.ts };
  }
  result.previousScan = prev ? { cmsName: prev.cmsName, ts: prev.ts } : null;
  const entry = { domain: result.domain, url: result.url, cmsSlug: result.detected ? result.detected.slug : null,
    cmsName: result.detected ? result.detected.name : null, version: result.detected ? result.detected.version : null,
    confidence: result.detected ? result.detected.confidence : 0,
    aiVerdict: result.ai ? result.ai.verdict : null, aiTool: result.ai && result.ai.tool ? result.ai.tool.name : null,
    aiConfidence: result.ai ? result.ai.confidence : 0, ts: result.detectedAt };
  const rest = history.filter(h => h.domain !== result.domain);
  await chrome.storage.local.set({ [HISTORY_KEY]: [entry, ...rest].slice(0, HISTORY_MAX) });
  return result;
}

async function applyResult(tabId, rawResult) {
  let result = mergeHeaders(rawResult, tabId);
  result = await recordHistory(result);
  store[tabId] = result;
  const d = result.detected;
  try {
    if (d) {
      await chrome.action.setIcon({ tabId, path: iconPaths(d.slug) });
      await chrome.action.setBadgeText({ tabId, text: "" });
      await chrome.action.setTitle({ tabId, title: `CMS Detector Pro - ${d.name}${d.version ? " " + d.version : ""} (${d.confidence}% confidence)` });
    } else {
      await chrome.action.setIcon({ tabId, path: iconPaths(null) });
      await chrome.action.setBadgeText({ tabId, text: "?" });
      await chrome.action.setBadgeBackgroundColor({ tabId, color: "#6B7280" });
      await chrome.action.setTitle({ tabId, title: "CMS Detector Pro - No known CMS detected" });
    }
  } catch (e) { /* tab may have closed */ }
  chrome.storage.session.set({ ["tab_" + tabId]: result }).catch(()=>{});
}
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type === "CMS_RESULT" && sender.tab) applyResult(sender.tab.id, msg.result);
});
chrome.tabs.onRemoved.addListener(tabId => { delete store[tabId]; delete headersByTab[tabId]; chrome.storage.session.remove("tab_" + tabId); });
chrome.tabs.onUpdated.addListener((tabId, info) => { if (info.status === "loading") { delete store[tabId]; } });
