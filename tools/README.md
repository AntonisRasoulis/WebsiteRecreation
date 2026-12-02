# Tools: how the copy was made

You don't need any of this to view or edit the site. It's here so the copy can be
refreshed from the live neighbrhub.com later, and so it's clear where everything
came from.

**Running these again replaces the pages (and any changes made to them).**

## 1. Capture the live site (`capture/`)

Node scripts that drive a headless Chromium with [Playwright](https://playwright.dev).
Set `CAPTURE_DIR` to a folder to save the recordings in, then run from this repo:

| Script               | What it records                                                                 |
| -------------------- | ------------------------------------------------------------------------------- |
| `crawl2.mjs`         | Each page's HTML after it has loaded, with accordion answers and tab panels opened (`crawl2/`) |
| `buttons-all.mjs`    | Where each button leads (`buttons.json`)                                        |
| `capture-ui.mjs`     | Menus, help chat, feedback dialog, cookie banner, toasts (`ui.json`)            |
| `legal.mjs`          | The 18 Legal Center documents (`legal-tabs.json`)                               |
| `search-ui.mjs`, `search-details.mjs` | Search Jobs filters, list view and each job's Details (`search-ui.json`, `search-details.json`) |
| `auth-ui.mjs`        | Sign-in pop-ups and calendar (`auth-ui.json`)                                   |
| `signup-flow.mjs`    | Sign-up's first step and its three forms (`signup-flow.json`)                   |
| `volunteer-ui.mjs`   | The Volunteer Opportunities filter panel (`volunteer-ui.json`)                  |
| `misc-ui.mjs`        | Gallery viewer, removal form, contact and Interno forms (`misc-ui.json`)        |
| `gallery.mjs`        | Event gallery photos (their links expire after 10 minutes)                      |
| `collect_assets.py`  | Downloads every other image into `assets/` (`asset-map.json`)                    |
| `batch-compare.mjs`  | Screenshots each real page and its copy and reports how much they differ        |
| `whatchanged.py`     | Lists, page by page, the text, links and images that differ between two captures |

Example:

```
CAPTURE_DIR=/tmp/nh node tools/capture/crawl2.mjs routes.txt /tmp/nh/crawl2 4
```

(`routes.txt` lists one page address per line, like `/faq`.)

## 2. Build the pages

```
python3 tools/make_layout.py /tmp/nh      # the shared header, footer and pop-ups
python3 tools/import_site.py /tmp/nh      # every page (or name pages: ... /tmp/nh /faq /search)
```

`import_special.py` holds the extra steps for pages with their own behaviour
(homepage carousels, Search Jobs, Sign in, Legal Center, galleries...).

The pages were then formatted with Prettier (`--parser html --print-width 120`).

## Refreshing from the live site

What was done on Dec 2, 2026: capture every page again into a new folder, run
`whatchanged.py <old>/crawl2 <new>/crawl2` to see what changed, re-run the captures
for the parts that changed (menus, forms, pop-ups), copy the unchanged capture files
(`legal-tabs.json`, `misc-ui.json`, `auth-ui.json`, `asset-map.json`, `crawl/`...) into
the new folder, then rebuild with both scripts above and compare with
`batch-compare.mjs`. Only do this when nobody has edited the pages by hand (check
`git log`), or their edits will be lost.
