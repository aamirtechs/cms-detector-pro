'use strict';
/*
 * cms-detector entry point (CommonJS).
 *
 * Thin adapter only. The engine files in this package (signatures.js,
 * detector.js, headers.js, health.js) are byte-identical copies of the
 * CMS Detector Pro extension engine in src/. detector.js expects two
 * globals, CMS_SIGNATURES and checkHealth, which the extension provides
 * by loading the scripts side by side. This file wires the same globals
 * in Node, then re-exports the engine functions. No engine logic is
 * rewritten here.
 */
global.CMS_SIGNATURES = require('./signatures.js');
const health = require('./health.js');
global.checkHealth = health.checkHealth;

const { detectCMS, extractSiteIntel, detectAIBuilder, AI_TOOL_SIGNATURES } = require('./detector.js');
const { parseHeaders } = require('./headers.js');
const CMS_SIGNATURES = global.CMS_SIGNATURES;

/**
 * Convenience wrapper: detect a CMS from a raw HTML string.
 * Builds the snapshot shape detectCMS expects. Asset URLs are pulled
 * from src and href attributes in the HTML, and the generator meta tag
 * is read when present. Callers who already have assets, globals,
 * cookies or DOM hits should call detectCMS(snapshot) directly.
 */
function detectFromHtml(html, options) {
  const opts = options || {};
  const text = String(html || '');
  const assets = [];
  const assetRe = /(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = assetRe.exec(text)) !== null) assets.push(m[1]);
  const genMatch = text.match(/<meta[^>]+name\s*=\s*["']generator["'][^>]+content\s*=\s*["']([^"']*)["']/i)
    || text.match(/<meta[^>]+content\s*=\s*["']([^"']*)["'][^>]+name\s*=\s*["']generator["']/i);
  return detectCMS({
    html: text,
    assets: opts.assets || assets,
    globals: opts.globals || [],
    cookies: opts.cookies || [],
    domHits: opts.domHits || [],
    generator: opts.generator !== undefined ? opts.generator : (genMatch ? genMatch[1] : ''),
    url: opts.url || '',
    title: opts.title || '',
    headers: opts.headers || null,
    lastModified: opts.lastModified || null
  });
}

/**
 * Convenience wrapper: run header analysis on a header array shaped
 * like [{ name, value }], the shape parseHeaders already accepts.
 */
function detectFromHeaders(headerArray) {
  return parseHeaders(headerArray);
}

module.exports = {
  detectCMS,
  detectFromHtml,
  detectFromHeaders,
  extractSiteIntel,
  detectAIBuilder,
  AI_TOOL_SIGNATURES,
  parseHeaders,
  CMS_SIGNATURES,
  VERSION_HEALTH: health.VERSION_HEALTH,
  checkHealth: health.checkHealth,
  cmpVer: health.cmpVer
};
