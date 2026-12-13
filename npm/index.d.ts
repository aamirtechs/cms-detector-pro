export interface Evidence {
  type: string;
  detail: string;
  points: number;
}

export interface CmsMatch {
  slug: string;
  name: string;
  category: string;
  color: string;
  initials?: string;
  score: number;
  confidence: number;
  version: string | null;
  evidence: Evidence[];
}

export interface PluginInfo {
  name: string;
  version: string | null;
}

export interface TechnologyInfo {
  name: string;
  category: string;
  version: string | null;
}

export interface HealthFlag {
  key: string;
  label: string;
  version: string;
  status: 'eol' | 'outdated' | 'current';
  note: string;
}

export interface AiToolRef {
  slug: string;
  name: string;
}

export interface AiCandidate extends AiToolRef {
  builderOnly: boolean;
  score: number;
  confidence: number;
  evidence: Evidence[];
}

export interface AiResult {
  verdict: 'confirmed' | 'likely' | 'possible' | 'builder_only' | 'no_evidence';
  label: string;
  confidence: number;
  tool: AiToolRef | null;
  evidence: Evidence[];
  candidates: AiCandidate[];
  note: string;
}

export interface AiToolSignature {
  slug: string;
  name: string;
  builderOnly?: boolean;
  aliases?: string[];
  hosts?: Array<[number, RegExp, string]>;
  generator?: Array<[number, RegExp, string]>;
  assets?: Array<[number, RegExp, string]>;
  html?: Array<[number, RegExp, string]>;
  globals?: Array<[number, string, string]>;
}

export interface Snapshot {
  html?: string;
  assets?: string[];
  globals?: string[];
  cookies?: string[];
  domHits?: string[];
  generator?: string;
  url?: string;
  title?: string;
  headers?: HeaderInput[] | Record<string, string> | null;
  lastModified?: string | null;
}

export interface DetectResult {
  detected: CmsMatch | null;
  addons: CmsMatch[];
  candidates: CmsMatch[];
  url: string | undefined;
  title: string | undefined;
  domain: string;
  generator: string;
  plugins: PluginInfo[];
  theme: string | null;
  technologies: TechnologyInfo[];
  ai: AiResult;
  lastModified: string | null;
  health: HealthFlag[];
  serverInfo: unknown;
  headerSignals: unknown[];
  detectedAt: string;
}

export interface SiteIntel {
  plugins: PluginInfo[];
  theme: string | null;
  technologies: TechnologyInfo[];
}

export interface Signature {
  slug: string;
  name: string;
  color: string;
  initials: string;
  category: string;
  generator?: string;
  html?: string[];
  assets?: string[];
  globals?: string[];
  cookies?: string[];
  dom?: string[];
}

export interface HeaderInput {
  name: string;
  value: string;
}

export interface ServerInfo {
  server: string | null;
  serverVersion: string | null;
  php: string | null;
  platform: string | null;
  cdn: string | null;
  generatorHeader: string | null;
  poweredBy?: string;
}

export interface HeaderSignal {
  slug: string;
  points: number;
  type: string;
  detail: string;
  version?: string | null;
}

export interface ParsedHeaders {
  headers: Record<string, string>;
  serverInfo: ServerInfo;
  signals: HeaderSignal[];
}

export interface DetectFromHtmlOptions {
  url?: string;
  title?: string;
  generator?: string;
  assets?: string[];
  globals?: string[];
  cookies?: string[];
  domHits?: string[];
  headers?: HeaderInput[] | Record<string, string> | null;
  lastModified?: string | null;
}

/** Score a page snapshot against the 51 CMS signatures. */
export declare function detectCMS(snapshot: Snapshot): DetectResult;

/** Detect a CMS from a raw HTML string. Convenience wrapper over detectCMS. */
export declare function detectFromHtml(html: string, options?: DetectFromHtmlOptions): DetectResult;

/** Analyse HTTP response headers. Convenience wrapper over parseHeaders. */
export declare function detectFromHeaders(headerArray: HeaderInput[]): ParsedHeaders;

/** Detect direct AI-builder fingerprints and weak AI scaffold clues. */
export declare function detectAIBuilder(snapshot: Snapshot): AiResult;

/** Extract plugins, theme and technologies from a page snapshot. */
export declare function extractSiteIntel(snapshot: Snapshot, detectedSlug?: string): SiteIntel;

/** Parse HTTP response headers into server info and CMS signals. */
export declare function parseHeaders(headerArray: HeaderInput[]): ParsedHeaders;

/** Compare a detected version against the bundled health reference. */
export declare function checkHealth(key: string, version: string): HealthFlag | null;

/** Compare two dotted version strings. Returns -1, 0 or 1. */
export declare function cmpVer(a: string, b: string): number;

export declare const CMS_SIGNATURES: Signature[];
export declare const AI_TOOL_SIGNATURES: AiToolSignature[];
export declare const VERSION_HEALTH: Record<string, { label: string; min: string; eolBelow?: string }>;

declare const api: {
  detectCMS: typeof detectCMS;
  detectFromHtml: typeof detectFromHtml;
  detectFromHeaders: typeof detectFromHeaders;
  extractSiteIntel: typeof extractSiteIntel;
  detectAIBuilder: typeof detectAIBuilder;
  AI_TOOL_SIGNATURES: typeof AI_TOOL_SIGNATURES;
  parseHeaders: typeof parseHeaders;
  CMS_SIGNATURES: typeof CMS_SIGNATURES;
  VERSION_HEALTH: typeof VERSION_HEALTH;
  checkHealth: typeof checkHealth;
  cmpVer: typeof cmpVer;
};

export default api;
