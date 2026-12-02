#!/usr/bin/env python3
"""
Turns the captured pages of neighbrhub.com into the static copy in this repo.

How the copy was made:
  1. tools/capture/*.mjs opened every public page of the real site in a headless
     browser, opened anything hidden behind a click (FAQ answers, tabs, menus,
     dialogs) and saved the rendered HTML, plus the images it used.
  2. This script turns those captures into one plain HTML file per page:
       - the header, footer and floating buttons are swapped for <site-header>
         and <site-footer> (filled in by assets/js/layout.js), so they live in
         one place;
       - links point at the local pages (relative paths, so the site also works
         when opened straight from the folder);
       - images point at assets/img;
       - the real site's scripts (React, analytics) are left out; what the
         buttons, menus and carousels do is re-done in assets/js/site.js.

Usage:
  python3 tools/import_site.py <capture folder> [route ...]
The capture folder holds crawl2/ (pages), ui.json, legal-tabs.json,
asset-map.json and buttons.json. With routes given, only those pages are
rebuilt.
"""
import json
import os
import re
import sys
import glob
import urllib.parse
from bs4 import BeautifulSoup, NavigableString, Comment

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = sys.argv[1] if len(sys.argv) > 1 else '.'
ONLY = set(sys.argv[2:])

ASSETS = json.load(open(os.path.join(CAP, 'asset-map.json')))
BUTTONS = json.load(open(os.path.join(CAP, 'buttons.json'))) if os.path.exists(os.path.join(CAP, 'buttons.json')) else {}

# ---------------------------------------------------------------- the pages

def load_pages():
    """Every captured page, keyed by the route that was asked for."""
    pages = {}
    for j in glob.glob(os.path.join(CAP, 'crawl2', '*.json')):
        meta = json.load(open(j))
        meta['file'] = j[:-5] + '.html'
        final = meta['url'].replace('https://neighbrhub.com', '') or '/'
        meta['final'] = final
        pages[meta['route']] = meta
    return pages

PAGES = load_pages()

def split(href):
    p = urllib.parse.urlsplit(href)
    path = p.path.rstrip('/') or '/'
    return path, p.query, p.fragment

# Where each page is written. The real site sends some routes elsewhere
# (for example /privacy -> /legal?tab=privacy, /post-job -> sign in); those
# become small redirect pages, and links go straight to where they end up.
BUILT = {}       # path -> meta of the capture used to build it
REDIRECTS = {}   # requested path (+query) -> final href
for route, meta in PAGES.items():
    rpath, rq, _ = split(route)
    fpath, fq, _ = split(meta['final'])
    if route == '/this-page-does-not-exist':
        continue
    if rpath != fpath or (rq != fq and rpath not in ('/legal', '/auth')):
        REDIRECTS[route] = meta['final']
    if rq and rpath in ('/legal', '/auth'):
        continue  # the tab versions are built into the one page
    if fpath not in BUILT or not fq:
        BUILT[fpath] = meta
# Routes the first crawl (crawl/) found to redirect, like /privacy and /post-job.
for j in glob.glob(os.path.join(CAP, 'crawl', '*.json')):
    meta = json.load(open(j))
    route = meta['route']
    final = meta['url'].replace('https://neighbrhub.com', '') or '/'
    if route not in PAGES and split(route)[0] != split(final)[0]:
        REDIRECTS[route] = final
# Partner detail links all land on the partners list on the real site.
for k in [r for r in list(BUILT) if r.startswith('/partners/')]:
    del BUILT[k]

def is_page(path):
    return path in BUILT

def file_for(path):
    return 'index.html' if path == '/' else path.strip('/') + '/index.html'

def depth_of(path):
    return 0 if path == '/' else len(path.strip('/').split('/'))

def resolve(href):
    """Follow the real site's redirects for an internal href (path?query#hash)."""
    path, q, frag = split(href)
    for key in (path + ('?' + q if q else ''), path):
        if key in REDIRECTS:
            target = REDIRECTS[key]
            tpath, tq, _ = split(target)
            return tpath, tq, frag
    if path.startswith('/partners/'):
        return '/partners', '', frag
    if path.startswith('/jobs/') and not is_page(path):
        return '/search', '', frag
    return path, q, frag

def local_href(href, prefix):
    """Turn a link on the real site into a relative link to the local copy."""
    if href.startswith('https://www.neighbrhub.com') or href.startswith('https://neighbrhub.com'):
        href = re.sub(r'^https://(www\.)?neighbrhub\.com', '', href) or '/'
    if not href.startswith('/') or href.startswith('//'):
        return href
    path, q, frag = resolve(href)
    if not is_page(path):
        return prefix + '404.html'
    out = prefix + file_for(path)
    if q:
        out += '?' + q
    if frag:
        out += '#' + frag
    return out

def local_asset(url, prefix):
    u = url.replace('&amp;', '&')
    if u.startswith('/'):
        u = 'https://neighbrhub.com' + u
    u = u.replace('https://www.neighbrhub.com', 'https://neighbrhub.com')
    if u in ASSETS:
        return prefix + 'assets/' + ASSETS[u]
    # Signed storage links change every visit: match them without the token.
    base = u.split('?')[0]
    for k, v in ASSETS.items():
        if k.split('?')[0] == base:
            return prefix + 'assets/' + v
    return url

# ------------------------------------------------------------ the rewrites

REVEAL_SHOWN = ['opacity-100', 'translate-y-0', 'translate-x-0', 'blur-0']
REVEAL_HIDDEN = ['opacity-0', 'translate-y-6', 'blur-[2px]']

def label_of(el):
    return re.sub(r'\s+', ' ', (el.get_text(' ', strip=True) or el.get('aria-label') or '')).strip()[:60]

# What a button does when it isn't a link, learnt by clicking each one on the
# real site (tools/capture/buttons-all.mjs). Labels that always go to the same
# place are used on pages that weren't clicked through.
GLOBAL_BUTTONS = {}
for route, found in BUTTONS.items():
    for label, what in found.items():
        if what.startswith('NAV '):
            GLOBAL_BUTTONS.setdefault(label, set()).add(what[4:])
GLOBAL_BUTTONS = {k: next(iter(v)) for k, v in GLOBAL_BUTTONS.items() if len(v) == 1}

def button_target(route, label):
    found = BUTTONS.get(route, {})
    what = found.get(label)
    if what and what.startswith('NAV '):
        return what[4:]
    if what:
        return None
    return GLOBAL_BUTTONS.get(label)

def rewrite(soup, route, prefix):
    # Links.
    for a in soup.find_all(href=True):
        if a.name in ('a', 'area'):
            a['href'] = local_href(a['href'], prefix)
    # Images and media.
    for el in soup.find_all(src=True):
        el['src'] = local_asset(el['src'], prefix)
    for el in soup.find_all(poster=True):
        el['poster'] = local_asset(el['poster'], prefix)
    for el in soup.find_all(srcset=True):
        parts = []
        for part in el['srcset'].split(','):
            bits = part.strip().split(' ')
            bits[0] = local_asset(bits[0], prefix)
            parts.append(' '.join(bits))
        el['srcset'] = ', '.join(parts)
    for el in soup.find_all(style=True):
        st = el['style']
        st = re.sub(r'url\("?([^")]+)"?\)', lambda m: 'url("%s")' % local_asset(m.group(1), prefix) if not m.group(1).startswith('data:') else m.group(0), st)
        el['style'] = st
    # Sections that fade in when scrolled to: start them hidden again.
    for el in soup.find_all(class_='ease-out'):
        cls = el.get('class', [])
        if 'transition-all' in cls and all(c in cls for c in REVEAL_SHOWN):
            el['class'] = [c for c in cls if c not in REVEAL_SHOWN] + REVEAL_HIDDEN
            el['data-reveal'] = ''
    # Carousels: the scroll position is set by site.js.
    for car in soup.find_all(attrs={'aria-roledescription': 'carousel'}):
        for el in car.find_all(style=True):
            st = re.sub(r'transform:\s*translate3d\([^)]*\);?\s*', '', el['style']).strip()
            if st:
                el['style'] = st
            else:
                del el['style']
    # Text that keeps its own line breaks (job descriptions): tell Prettier to
    # leave it exactly as it is when the pages are formatted.
    for el in soup.find_all(class_=lambda c: c and any(x.startswith('whitespace-pre') for x in (c if isinstance(c, list) else c.split()))):
        el.insert_before(Comment(' prettier-ignore '))
    # Buttons that open another page.
    for b in soup.find_all('button'):
        if b.get('aria-expanded') is not None or b.get('role') in ('tab', 'combobox'):
            continue
        target = button_target(route, label_of(b))
        if target:
            b['data-href'] = local_href(target, prefix)

def strip_app_bits(root):
    for s in root.find_all('script'):
        s.decompose()
    for c in root.find_all(string=lambda t: isinstance(t, Comment)):
        c.extract()
    for el in root.find_all(attrs={'aria-label': re.compile(r'^Notifications')}):
        el.decompose()
    for lab in ('Open help chat', 'Send Feedback'):
        for b in root.find_all('button', attrs={'aria-label': lab}):
            b.decompose()
    for el in root.find_all(attrs={'data-radix-focus-guard': True}):
        el.decompose()
    for el in root.find_all(attrs={'data-radix-popper-content-wrapper': True}):
        el.decompose()

def swap_layout(root):
    """Replace the shared header/footer with <site-header>/<site-footer>."""
    header = root.find('header', class_='mobile-header-light')
    info = {'header': False, 'footer': False}
    if header:
        active = 'none'
        tab = header.find(attrs={'data-active': 'true'})
        if tab is not None:
            label = (tab.get('aria-label') or tab.get_text(strip=True)).lower()
            # The tab says "Jobs & Volunteering"; layout.js calls it "jobs".
            active = 'home' if tab.get('href') == '/' else ('jobs' if label.startswith('jobs') else label)
        parent = header.parent
        skip = parent.find('a', href='#main-content', recursive=False)
        if skip:
            skip.decompose()
        spacer = header.find_next_sibling('div')
        if spacer is not None and 'h-16' in spacer.get('class', []) and 'md:hidden' in spacer.get('class', []):
            bottom = spacer.find_next_sibling('div')
            spacer.decompose()
            if bottom is not None and bottom.find('nav', attrs={'aria-label': 'Mobile navigation'}):
                bottom.decompose()
        new = BeautifulSoup('<site-header active="%s"></site-header>' % active, 'html.parser')
        header.replace_with(new)
        info['header'] = True
    footer = root.find('footer', class_='mt-auto')
    if footer:
        footer.replace_with(BeautifulSoup('<site-footer></site-footer>', 'html.parser'))
        info['footer'] = True
    return info

# --------------------------------------------------------------- the output

HEAD = """<!doctype html>
<html lang="en" data-root="{prefix}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes, viewport-fit=cover" />
    <title>{title}</title>
    <meta name="description" content="{description}" />
    <!-- A copy of neighbrhub.com for trying out design changes: keep it out of search engines. -->
    <meta name="robots" content="noindex, nofollow" />
    <meta name="theme-color" content="#f97316" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#1a1a2e" media="(prefers-color-scheme: dark)" />
    <link rel="icon" href="{prefix}favicon.ico" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&amp;display=swap" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&amp;display=swap" />
    <link rel="stylesheet" href="{prefix}assets/css/neighbrhub.css" />
    <link rel="stylesheet" href="{prefix}assets/css/mockup.css" />
    <link rel="stylesheet" href="{prefix}assets/css/changes.css" />
    <script src="{prefix}assets/js/theme.js"></script>
    <script src="{prefix}assets/js/layout.js"></script>
    <script src="{prefix}assets/js/site.js" defer></script>{extra_head}
  </head>
"""

def esc(s):
    return (s or '').replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')

def page_id(path):
    return 'home' if path == '/' else path.strip('/').replace('/', '-')

def build_page(path, meta, extra=None):
    prefix = '../' * depth_of(path) if path != '/404' else ''
    html = open(meta['file']).read()
    soup = BeautifulSoup(html, 'lxml')
    root = soup.find(id='root')
    strip_app_bits(root)
    layout = swap_layout(root)
    scripts = []
    if extra:
        scripts = extra(soup, root, prefix) or []
    rewrite(root, meta['route'], prefix)
    attrs = {'data-page': page_id(path)}
    if root.find('site-header') is None:
        attrs['data-floating'] = 'none' if path.startswith('/interno') else 'default'
    if path == '/auth':
        attrs['data-chat'] = 'desktop'
    body_attrs = ' '.join('%s="%s"' % (k, esc(v)) for k, v in attrs.items())
    # A page's own script (assets/js/pages/...) loads after site.js.
    extra_head = ''.join('\n    <script src="%sassets/js/%s" defer></script>' % (prefix, s) for s in scripts)
    # Interno has its own look: an extra stylesheet and two more fonts.
    if path.startswith('/interno'):
        extra_head += ('\n    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&amp;family=Manrope:wght@400;500;600&amp;display=swap" />'
                       '\n    <link rel="stylesheet" href="%sassets/css/interno.css" />' % prefix)
    out = HEAD.format(prefix=prefix, title=esc(meta['title']), description=esc(meta['description']), extra_head=extra_head)
    out += '  <body %s>\n' % body_attrs
    out += str(root) + '\n  </body>\n</html>\n'
    dest = os.path.join(REPO, '404.html' if path == '/404' else file_for(path))
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest, 'w').write(out)
    return dest

REDIRECT_PAGE = """<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="robots" content="noindex, nofollow" />
    <!-- The real site sends {route} here, so the copy does the same. -->
    <meta http-equiv="refresh" content="0; url={target}" />
    <title>Redirecting…</title>
  </head>
  <body>
    <a href="{target}">Continue</a>
  </body>
</html>
"""

def build_redirect(route, target):
    path, q, _ = split(route)
    if q or is_page(path):
        return None
    prefix = '../' * depth_of(path)
    dest = os.path.join(REPO, file_for(path))
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest, 'w').write(REDIRECT_PAGE.format(route=route, target=esc(local_href(target, prefix))))
    return dest

# Pages with their own extra steps live in tools/import_special.py.
try:
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import import_special
    SPECIAL = import_special.handlers(CAP, globals())
except ImportError:
    SPECIAL = {}

def main():
    written = []
    for path, meta in sorted(BUILT.items()):
        if ONLY and path not in ONLY:
            continue
        written.append(build_page(path, meta, SPECIAL.get(path)))
    if not ONLY or '/404' in ONLY:
        nf = PAGES.get('/this-page-does-not-exist')
        if nf:
            written.append(build_page('/404', nf))
    if not ONLY:
        for route, target in sorted(REDIRECTS.items()):
            d = build_redirect(route, target)
            if d:
                written.append(d)
    print('\n'.join(os.path.relpath(w, REPO) for w in written))

if __name__ == '__main__':
    main()
