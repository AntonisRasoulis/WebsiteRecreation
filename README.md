# NeighbrHub website copy (for design mockups)

A working copy of **neighbrhub.com**: every public page, looking and behaving like
the real site, so design and UX changes can be tried out and shown without touching
the live site. Nothing here connects to NeighbrHub's servers: there are no accounts,
and forms never send anything.

The copy was first taken on **November 17, 2026** and brought up to date on
**December 2, 2026** (the volunteering relaunch: the "Jobs & Volunteering" menu, the
Volunteer Opportunities and For Community pages, the new sign-up first step, and the
latest job listings). Job listings, partners and event photos are as they were on
the live site that day.

## Opening it

**From the folder (easiest):** download the repository (green **Code** button, then
**Download ZIP**), unzip it, and open `index.html` in Chrome. Every page and link
works straight from the folder. The fonts come from Google Fonts, so you need an
internet connection for the text to look right.

**With a small local server** (gives tidier addresses):

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## What works like the real site

- **All 131 public pages**, at every screen size (phone layout with the bottom
  bar, tablet, desktop), and **dark mode** (the moon/sun button; it follows your
  device's setting until you pick one).
- **Header menus** ("Know More", "Jobs & Volunteering", the phone bar's search menu), the
  **cookie banner**, the **help chat** (it gives the same "please sign in"
  answer the real site gives visitors), the **feedback form** with its checks and
  messages, and the **newsletter** box in the footer.
- **Homepage carousels**: the job cards and "How NeighbrHub Works" move on by
  themselves, and can be dragged, swiped or stepped with the arrows, pills and dots.
- **Search Jobs**: typing, every filter (category, price, minimum age, hide
  hazardous), sorting, the grid/list switch, each job's Details pop-up and its
  Share menu. Links like the homepage's job type buttons open it with a category
  picked.
- **Sign in / Sign up**: both tabs, show password, the Account recovery dialog,
  and sign-up's first step ("How will you use NeighbrHub?") with its three forms
  (person, volunteer only, organization) and Back link, each with the
  date-of-birth calendar, phone formatting and the form checks.
- **Volunteer Opportunities**: the Filters panel (category, near me, when, sort
  by). Like the real site when it was copied, it lists no opportunities yet.
- **Legal Center**: all 18 documents, picked from the side list (a dropdown on
  phones) or by links such as Privacy Policy and Terms.
- **FAQ and guide pages**: the answers open and close like the real ones.
- **Contact form**, **event photo galleries** (view, download, request removal),
  **partner links**, **testimonial filters** and the **Interno** page (film, "Read
  this instead", "Notify me").
- Fade-in on scroll, hover effects and all the small animations come from the real
  site's own stylesheet, so they match exactly.

## What's different from the real site

- **No accounts.** Signing in always gives the real site's "Invalid email or
  password" message, and pages that need an account (Post a Job, Feedback,
  Referrals...) send you to sign in, just as they do for a visitor who isn't
  signed in.
- **Forms don't send anything.** After their checks they show the message the real
  site shows when it works ("Message sent!", "Account created successfully!",
  "Feedback Submitted"...).
- **Job search covers the 9 jobs in the snapshot.** The real site searches its
  live database (so it can also find older jobs that aren't listed).
- **Not included:** address suggestions while typing on the sign-up form, and the
  robot check on the Interno sign-up (the copy skips it).
- **Addresses end in `/index.html`** (for example `faq/index.html`), so that pages
  also open straight from the folder.
- Event photos were resized to 1280 px to keep the download small.
- Every page is marked `noindex`, so search engines won't list the copy.

## Making changes

| To change...                                                  | Edit                                                                                     |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| A page's content                                              | that page's `index.html` (e.g. `for-providers/index.html`; the homepage is `index.html`) |
| The header, footer, menus, chat, feedback form, cookie banner | `assets/js/layout.js` (one place for every page)                                         |
| What buttons, menus and forms do                              | `assets/js/site.js`, and `assets/js/pages/` for single pages                             |
| Colours, spacing, new styles                                  | `assets/css/changes.css`                                                                 |
| Images                                                        | `assets/img/`                                                                            |

Good to know:

- The pages use the real site's class names (Tailwind CSS). `neighbrhub.css` is
  the real site's own stylesheet, so it only has the classes the real site uses. A
  class the real site never uses (say `bg-purple-900`) does nothing until you add
  it to `changes.css`. Keep `neighbrhub.css` untouched, so it always matches the
  real site.
- `changes.css` loads last, so anything in it wins. Emptying it shows the site as
  it is today: handy for a before/after.
- To keep the original next to your ideas, make each set of changes on its own git
  branch.

## Where things are

```
index.html                 homepage
search/                    Search Jobs
auth/                      Sign in / Sign up
for-residents/, for-providers/, for-young-entrepreneurs/, why-us/, ...
legal/                     Legal Center (all 18 documents)
teen-jobs/, babysitting-jobs/, lawn-care-jobs/, guides/   local landing pages and guides
community-engagement/      events and their photo galleries
jobs/<id>/                 single job pages
interno/                   Interno (coming soon, its legal pages and FAQ)
404.html                   "page not found"
assets/css/                neighbrhub.css (the real stylesheet), mockup.css, changes.css
assets/js/                 theme.js, layout.js, site.js, pages/
assets/img/, assets/media/ images and the Interno film
tools/                     how the copy was made (see below)
```

Some folders (`privacy/`, `terms/`, `post-job/`, `feedback/`...) only forward you
to another page, like the real site does.

## How the copy was made

The real pages were opened in a headless browser; anything hidden behind a click
(FAQ answers, tabs, menus, pop-ups) was opened and recorded too. `tools/` turns
those recordings into these pages: `import_site.py` (all pages), `import_special.py`
(the extra steps for pages like Search and Sign in) and `make_layout.py` (the shared
header, footer and pop-ups). Every page was then compared with the real one,
screenshot against screenshot, at desktop and phone sizes.

The pages are now edited directly. Running the tools again would replace them
(and your changes) with a fresh copy, so only do that on purpose.

Keep this repository private: it's a copy of NeighbrHub's site, including the job
listings and names shown on it.
