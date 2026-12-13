# Privacy Policy for CMS Detector Pro

Effective date: December 1, 2026
Developer: AamirTechs (Amir Hussain)
Contact: reach@aamirtechs.com

CMS Detector Pro is a Chrome extension that identifies the content management
system (CMS) and AI builder fingerprints behind the website in the current tab. This policy explains
exactly what the extension accesses, what it stores, and what it never does.

## The short version

CMS Detector Pro collects no personal data, sends nothing anywhere, and has
no servers, no analytics, and no tracking. All detection runs locally in your
browser. The extension makes no network requests of its own.

## What the extension accesses on pages you visit

To identify a site's CMS, the extension reads technical fingerprints that the
page already exposes to any visitor, including:

- Markup patterns in the page HTML, such as the meta generator tag and
  CMS-specific class names or element structures.
- URLs of scripts and assets the page loads, such as /wp-content/ paths.
- The presence of JavaScript globals the CMS sets, such as window.Shopify.
- HTTP response headers sent by the site, such as X-Generator.
- Cookie names only. The extension reads the names of cookies a site sets
  (for example, a cookie named wordpress_logged_in_) because the name itself
  is a CMS fingerprint. It never reads cookie values.

The extension does not read page text for any other purpose, and it never
reads passwords, form inputs, payment details, or the contents of your
accounts on any site.

## What the extension stores, and where

Everything is stored only on your own device, in Chrome's extension storage:

- Per-tab result (session storage): the detection result for each open tab,
  so the popup and toolbar icon can show it. This is deleted automatically
  when the tab is closed.
- Scan history (local storage): the most recent 50 scanned sites. Each entry
  holds the site's domain, the page URL, the detected CMS name and version,
  confidence scores, the AI builder verdict, and the date and time of the scan. History powers the
  report view and lets the extension notice when a site has migrated to a
  different CMS since your last visit.

No data is copied to any server. There is no account, no sign-in, and no
sync. Uninstalling the extension deletes all of its stored data.

## What the extension never does

- It never transmits your browsing data, scan results, or any other
  information to the developer or to any third party.
- It contains no analytics, advertising, or tracking code.
- It never sells or shares data. There is nothing to sell or share, because
  nothing leaves your device.
- It never reads cookie values.

## Your controls

- Clear your scan history at any time from the Clear history button on the
  extension's report page.
- Export is in your hands only: the popup can copy a short text summary to
  your clipboard, and the report page can download a JSON report file. Both
  happen only when you click them, and both stay on your device.
- Remove the extension at any time from chrome://extensions, which deletes
  everything it stored.

## Permissions, in plain words

- activeTab, tabs, and scripting: to run detection on the page you are
  viewing and to show the result for the right tab.
- host permission for all sites: CMS detection only works if the extension
  can read the fingerprints of whatever site you visit. It reads them
  locally and sends them nowhere.
- webRequest: to read response headers, which are one of the detection
  signals. Headers are used locally and are never stored beyond the tab's
  session or sent anywhere.
- storage: to keep the per-tab result and the on-device scan history
  described above.

## Changes to this policy

If a future version changes how data is handled, this page will be updated
before that version is published, and the effective date above will change.

## Contact

Questions about this policy: reach@aamirtechs.com
