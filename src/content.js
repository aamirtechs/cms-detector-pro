/* CMS Detector Pro - content script: collects a page snapshot, never page content for storage. */
(function () {
  function collectAndDetect() {
    const assets = [];
    document.querySelectorAll("script[src], link[href]").forEach(el => {
      const u = el.src || el.href; if (u) assets.push(u);
    });
    // JS globals must be read in page context - inject a tiny probe.
    const wanted = [...new Set([...CMS_SIGNATURES.flatMap(s => s.globals || []),
      "jQuery","React","Vue","ng","tailwind","gsap","gtag","dataLayer","fbq","hj","clarity","grecaptcha","__NEXT_DATA__","__NUXT__","__bolt","__websim"])];
    const domHits = [];
    for (const sig of CMS_SIGNATURES) for (const sel of sig.dom || []) {
      try { if (document.querySelector(sel)) domHits.push(sel); } catch(e){}
    }
    const snapshot = {
      url: location.href, title: document.title,
      generator: (document.querySelector("meta[name='generator']")||{}).content || "",
      lastModified: document.lastModified || null,
      html: document.documentElement.outerHTML,
      assets, cookies: document.cookie.split(";").map(c => c.trim().split("=")[0]).filter(Boolean),
      globals: [], domHits
    };
    const probe = document.createElement("script");
    probe.textContent = `window.postMessage({__cmsProbe:true, found: ${JSON.stringify(wanted)}.filter(k=>typeof window[k]!=="undefined")}, "*")`;
    const onMsg = (e) => {
      if (e.data && e.data.__cmsProbe) {
        window.removeEventListener("message", onMsg); probe.remove();
        snapshot.globals = e.data.found || [];
        const result = detectCMS(snapshot);
        chrome.runtime.sendMessage({ type: "CMS_RESULT", result }).catch(()=>{});
        window.__cmsDetectorResult = result;
      }
    };
    window.addEventListener("message", onMsg);
    document.documentElement.appendChild(probe);
    setTimeout(() => { // fallback if probe is blocked by CSP
      if (!window.__cmsDetectorResult) {
        const result = detectCMS(snapshot);
        chrome.runtime.sendMessage({ type: "CMS_RESULT", result }).catch(()=>{});
        window.__cmsDetectorResult = result;
      }
    }, 600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", collectAndDetect);
  else collectAndDetect();
  chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    if (msg.type === "RESCAN") { window.__cmsDetectorResult = null; collectAndDetect(); reply({ok:true}); }
    if (msg.type === "GET_RESULT") reply(window.__cmsDetectorResult || null);
  });
})();
