# Chrome Web Store listing notes for CMS Detector Pro

## Privacy policy URL

https://aamirtechs.github.io/cms-detector-pro/privacy-policy.html

## Privacy practices answers (store dashboard)

- Single purpose: Identify the content management system (CMS), AI builder
  fingerprints and key technologies behind the website in the current tab,
  with the evidence for the verdict.
- Data collected: none leaves the device. The extension stores a local scan
  history (domain, URL, detected CMS, version, confidence, AI verdict,
  timestamp) on the
  user's device only, for the report view and migration detection. No data is
  transmitted, sold, or shared. No analytics.
- Data use certification: data is not sold, not used for unrelated purposes,
  not used for creditworthiness or lending.

## Permission justifications (paste into the dashboard fields)

- activeTab: Runs detection on the tab the user is viewing when the user
  opens the popup, and shows the result for that tab.
- tabs: Keeps the toolbar icon and result matched to the right tab as the
  user navigates, and clears a tab's result when the tab closes.
- scripting: Injects the detection scripts into the page to read CMS
  fingerprints (markup, asset URLs, JavaScript globals) locally.
- storage: Stores the per-tab result for the session and a local scan
  history of the last 50 sites (domain, URL, detected CMS, version,
  confidence, AI verdict, timestamp) on the user's device only, for the report view and
  CMS migration detection. Nothing is transmitted.
- webRequest: Reads HTTP response headers (for example X-Generator and
  platform headers), which are one of the CMS detection signals. Headers are
  processed locally and never sent anywhere.
- Host permission (all URLs): CMS detection must work on any website the
  user visits. The extension reads page fingerprints locally on the device
  and makes no network requests of its own.

## Remote code

None. The extension contains no remote code, loads no external scripts, and
makes no network requests.
