#!/usr/bin/env python3
"""
Builds assets/js/layout.js: the parts every page shares (header, footer, menus,
help chat, feedback dialog, cookie banner, toasts), taken from the captured
homepage of neighbrhub.com.

Usage: python3 tools/make_layout.py <capture folder>

After the first build, layout.js is edited by hand like any other file; this
script is only needed to start again from a fresh capture.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
from bs4 import BeautifulSoup

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = sys.argv[1]
sys.argv = [sys.argv[0], CAP]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import import_site as imp  # reuse its link and image rewriting

PRETTIER = '/opt/node22/lib/node_modules/prettier/bin/prettier.cjs'
UI = json.load(open(os.path.join(CAP, 'ui.json')))
HOME = BeautifulSoup(open(os.path.join(CAP, 'crawl2', 'home.html')).read(), 'lxml')
ROOT = '{R}'  # replaced by the path back to the site's top folder

def frag(html):
    return BeautifulSoup(html, 'html.parser')

def fix(soup):
    """Local links and images; drop the ids React made up."""
    for a in soup.find_all('a', href=True):
        a['href'] = imp.local_href(a['href'], ROOT)
    for el in soup.find_all(src=True):
        el['src'] = imp.local_asset(el['src'], ROOT)
    for el in soup.find_all(srcset=True):
        el['srcset'] = ', '.join(' '.join([imp.local_asset(p.strip().split(' ')[0], ROOT)] + p.strip().split(' ')[1:]) for p in el['srcset'].split(','))
    for el in soup.find_all(True):
        for att in ('id', 'aria-controls', 'aria-labelledby', 'aria-describedby'):
            if el.get(att, '').startswith('radix-'):
                del el[att]
    return soup

def pretty(html):
    with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False) as f:
        f.write(html)
        name = f.name
    out = subprocess.run(['node', PRETTIER, '--parser', 'html', '--print-width', '120', name], capture_output=True, text=True)
    os.unlink(name)
    return out.stdout.strip() if out.returncode == 0 else html

def js_string(html):
    return '`\n' + pretty(html).replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${') + '\n`'

INACTIVE = 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
ACTIVE = 'bg-primary text-primary-foreground shadow-md'

# ------------------------------------------------------------------ header
def header_html():
    root = HOME.find(id='root')
    header = root.find('header', class_='mobile-header-light')
    parent = header.parent
    skip = parent.find('a', href='#main-content', recursive=False)
    spacer = header.find_next_sibling('div')
    bottom = spacer.find_next_sibling('div')
    soup = frag(str(skip) + str(header) + str(spacer) + str(bottom))
    # Active tab is set per page by layout.js (data-nav), not baked in.
    for el in soup.find_all(attrs={'data-active': True}):
        del el['data-active']
    for el in soup.find_all(class_='nav-mega-tab'):
        if el.name == 'a' and el.get('href') == '/':
            el['data-nav'] = 'home'
        elif (el.get('aria-label') or '').startswith('Jobs'):  # "Jobs & Volunteering"
            el['data-nav'] = 'jobs'
            el['data-menu'] = 'jobs'
    for b in soup.find_all('button'):
        lab = b.get('aria-label') or b.get_text(' ', strip=True)
        if lab == 'Know More':
            b['data-menu'] = 'knowmore'
        if (b.get('aria-label') or '').startswith('Switch to'):
            b['data-theme-toggle'] = ''
    nav = soup.find('nav', attrs={'aria-label': 'Mobile navigation'})
    for el in nav.find_all(['button']):
        cls = ' '.join(el.get('class', []))
        host = el.find_parent('a')
        lab = (host.get('aria-label') if host else el.get('aria-label')) or ''
        if lab == 'Home':
            # Orange only on the homepage; the "+" button is always orange.
            el['class'] = cls.replace(ACTIVE, INACTIVE).split()
            el['data-nav'] = 'home'
        if lab.startswith('Jobs'):
            el['data-nav'] = 'jobs'
            el['data-menu'] = 'jobs-mobile'
    for b in soup.find_all(attrs={'data-state': True}):
        if b.get('aria-haspopup') == 'menu':
            b['data-state'] = 'closed'
    return str(fix(soup))

def footer_html():
    return str(fix(frag(str(HOME.find('footer', class_='mt-auto')))))

def floating_html():
    out = {}
    for key, lab in (('chatButton', 'Open help chat'), ('feedbackButton', 'Send Feedback')):
        out[key] = str(fix(frag(str(HOME.find('button', attrs={'aria-label': lab})))))
    return out

# ------------------------------------------------------------------- menus
def menu(key, side_offset):
    html = [h for h in UI[key]['html'] if 'data-radix-popper-content-wrapper' in h][0]
    soup = frag(html)
    wrap = soup.find(attrs={'data-radix-popper-content-wrapper': True})
    content = wrap.find(attrs={'role': 'menu'})
    z = re.search(r'z-index:\s*(\d+)', wrap.get('style', ''))
    for att in ('style',):
        if content.get(att):
            content[att] = 'outline: none;'
    return {
        'side': content.get('data-side'),
        'align': content.get('data-align'),
        'offset': side_offset,
        'z': int(z.group(1)) if z else 50,
        'html': str(fix(frag(str(content)))),
    }

def offsets():
    km = UI['menuKnowMore']
    jm = UI['menuJobs']
    def ty(key):
        h = [x for x in UI[key]['html'] if 'popper-content-wrapper' in x][0]
        return float(re.search(r'translate\(([-\d.]+)px, ([-\d.]+)px\)', h).group(2))
    kt = km['trigger']
    jt = jm['trigger']
    return round(ty('menuKnowMore') - (kt['y'] + kt['height'])), round(ty('menuJobs') - (jt['y'] + jt['height']))

# ------------------------------------------------------------- the pop-ups
def cookie_html():
    return str(fix(frag(UI['cookieBanner'])))

def chat_html():
    panel = [h for h in UI['chat'] if 'NeighbrHub Help' in h][0]
    soup = frag(panel)
    # Keep only the greeting; site.js adds the rest of the conversation.
    view = soup.find(attrs={'data-radix-scroll-area-viewport': True})
    view['style'] = 'overflow: hidden scroll;'
    table = view.find('div')
    table['data-chat-log'] = ''
    soup.find('form')['data-chat-form'] = ''
    return str(fix(soup))

def chat_bubbles():
    h = UI['chatAnswered']
    soup = frag(h)
    log = soup.find(attrs={'data-radix-scroll-area-viewport': True}).find('div')
    rows = log.find_all('div', recursive=False)
    ai, user = str(rows[0]), str(rows[1])
    ai = ai.replace("Hi! I'm your NeighbrHub assistant. How can I help you today?", '{text}')
    user = user.replace('What is NeighbrHub?', '{text}')
    return ai, user

def feedback_html():
    overlay = [h for h in UI['feedback'] if 'bg-scrim/80' in h][0]
    dialog = [h for h in UI['feedback'] if 'role="dialog"' in h][0]
    soup = frag(dialog)
    soup.find('form')['data-feedback-form'] = ''
    # The close (X) button Radix adds.
    return str(fix(frag(overlay))), str(fix(soup))

def toast_html():
    t = UI['subscribeEmpty']['toasts'][0]
    soup = frag(t)
    li = soup.find('li')
    li['data-toast'] = ''
    for d in li.find_all('div'):
        if d.get('class') == ['text-sm', 'font-semibold']:
            d.string = '{title}'
        elif d.get('class') == ['text-sm', 'opacity-90']:
            d.string = '{description}'
    cls = ' '.join(li['class'])
    li['class'] = cls.replace('destructive group border-destructive bg-destructive text-destructive-foreground', '{variant}').split()
    region = soup.find('ol')
    return str(region.find('li'))

def main():
    ko, jo = offsets()
    menus = {
        'knowmore': menu('menuKnowMore', ko),
        'jobs': menu('menuJobs', jo),
        'jobs-mobile': menu('menuJobsMobile', 4),
    }
    fl = floating_html()
    ov, dlg = feedback_html()
    ai, user = chat_bubbles()
    parts = []
    parts.append(HEADER_COMMENT)
    parts.append('NH.tpl.header = ' + js_string(header_html()) + ';\n')
    parts.append('NH.tpl.footer = ' + js_string(footer_html()) + ';\n')
    parts.append('NH.tpl.chatButton = ' + js_string(fl['chatButton']) + ';\n')
    parts.append('NH.tpl.feedbackButton = ' + js_string(fl['feedbackButton']) + ';\n')
    parts.append('NH.tpl.cookieBanner = ' + js_string(cookie_html()) + ';\n')
    parts.append('// Header menus: where each opens relative to its button (like the real site),\n// and what is inside.\nNH.tpl.menus = {};\n')
    for k, m in menus.items():
        parts.append('NH.tpl.menus[%s] = {\n  side: %s,\n  align: %s,\n  offset: %d,\n  z: %d,\n  html: %s,\n};\n' % (
            json.dumps(k), json.dumps(m['side']), json.dumps(m['align']), m['offset'], m['z'], js_string(m['html'])))
    parts.append('NH.tpl.chatPanel = ' + js_string(chat_html()) + ';\n')
    parts.append('// One message in the help chat: {text} is filled in.\nNH.tpl.chatAI = ' + js_string(ai) + ';\n')
    parts.append('NH.tpl.chatUser = ' + js_string(user) + ';\n')
    parts.append('NH.tpl.dialogOverlay = ' + js_string(ov) + ';\n')
    parts.append('NH.tpl.feedbackDialog = ' + js_string(dlg) + ';\n')
    parts.append('// A toast: {variant} is "" or the destructive (red) classes.\nNH.tpl.toast = ' + js_string(toast_html()) + ';\n')
    parts.append(FOOTER_CODE)
    dest = os.path.join(REPO, 'assets', 'js', 'layout.js')
    open(dest, 'w').write('\n'.join(parts))
    print('wrote', dest)

HEADER_COMMENT = """/*
 * The parts of NeighbrHub that every page shares: the header (with the phone
 * bottom bar), the footer, the floating help-chat and feedback buttons, the
 * cookie banner, the header menus, the help chat, the feedback dialog and the
 * toast messages. Change them here and every page changes.
 *
 * {R} in a template stands for the path back to the site's top folder, so the
 * same links work from every page (and when the site is opened from a folder).
 *
 * Pages use <site-header active="home|jobs|none"> and <site-footer>; those tags
 * are swapped for the templates below as the page loads (see the end of this
 * file). What the buttons do is in site.js.
 */
window.NH = window.NH || {};
NH.root = document.documentElement.getAttribute("data-root") || "";
NH.fill = function (html) {
  return html.replace(/\\{R\\}/g, NH.root);
};
NH.tpl = {};
"""

FOOTER_CODE = """
// Class lists for the phone bottom bar buttons (the current page's is orange).
NH.bottomNavActive = "bg-primary text-primary-foreground shadow-md";
NH.bottomNavInactive = "text-muted-foreground hover:text-foreground hover:bg-muted/50";

NH.headerHTML = function (active) {
  var box = document.createElement("div");
  box.innerHTML = NH.fill(NH.tpl.header);
  box.querySelectorAll('[data-nav="' + active + '"]').forEach(function (el) {
    if (el.classList.contains("nav-mega-tab")) {
      el.setAttribute("data-active", "true");
    } else {
      NH.bottomNavInactive.split(" ").forEach(function (c) { el.classList.remove(c); });
      NH.bottomNavActive.split(" ").forEach(function (c) { el.classList.add(c); });
    }
  });
  return box.innerHTML;
};

// <site-header active="home"> and <site-footer>: replaced by the real markup as
// soon as the browser reads them, so there is no flash.
customElements.define(
  "site-header",
  class extends HTMLElement {
    connectedCallback() {
      this.outerHTML = NH.headerHTML(this.getAttribute("active") || "none");
    }
  }
);
customElements.define(
  "site-footer",
  class extends HTMLElement {
    connectedCallback() {
      this.outerHTML = NH.fill(NH.tpl.footer);
    }
  }
);
"""

if __name__ == '__main__':
    main()
