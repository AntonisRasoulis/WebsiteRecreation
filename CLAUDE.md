# NeighbrHub copy: notes for working on this repo

A static copy of neighbrhub.com (131 pages, last refreshed Dec 2, 2026) that an intern on NeighbrHub's marketing
and UX team uses to try out and show changes. Read README.md first: it explains what
works, what's different from the real site, and where things live.

## Rules

- Plain HTML, CSS and JavaScript; no build step. Every page must keep working when
  opened straight from the folder (`file://`): relative links to `.../index.html`,
  classic `<script>` tags (no modules), no `fetch()` of local files.
- `assets/css/neighbrhub.css` is the real site's stylesheet: never edit it. It only
  has the Tailwind classes the real site uses, so new styles go in
  `assets/css/changes.css` (loads last).
- Shared parts (header, footer, menus, chat, feedback dialog, cookie banner, toasts)
  live once in `assets/js/layout.js`; pages use `<site-header active="...">` and
  `<site-footer>`. Behaviour is in `assets/js/site.js` and `assets/js/pages/`.
- Nothing may talk to NeighbrHub's servers. Forms check input like the real ones,
  then show the real site's success message (texts were taken from its code).
- Keep `<meta name="robots" content="noindex, nofollow">` on every page, and don't
  publish the copy anywhere public: it carries NeighbrHub's branding.
- Pages are edited directly now. Don't re-run `tools/import_site.py` or
  `tools/make_layout.py` unless asked to refresh from the live site: they overwrite
  the pages and `layout.js`.
- Job descriptions use `whitespace-pre-wrap` and sit after a
  `<!-- prettier-ignore -->` comment; keep it if you reformat with Prettier.

## Checking changes

- Playwright with Chromium is pre-installed in the cloud sessions. Open pages with
  `file:///.../index.html`; set `localStorage['nh-cookie-consent']` to hide the
  cookie banner in screenshots.
- `tools/capture/batch-compare.mjs` screenshots real pages next to the copy and
  reports the % of pixels that differ (neighbrhub.com must be reachable). Before any
  changes, desktop and phone sizes matched within ~0.5% (the homepage carousels and
  resized event photos account for the rest).
- The owner's way of working (from their other project): before a big change, ask
  questions first as lettered options (A / B / C) in plain text, several numbered
  questions in one message, with a recommendation; don't use the AskUserQuestion
  tool (they couldn't see its options). Show screenshots of visual changes.
