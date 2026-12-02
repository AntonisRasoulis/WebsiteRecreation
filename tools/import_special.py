"""
Extra import steps for pages that need more than the general clean-up in
import_site.py: marking the parts their page script (assets/js/pages/*.js)
works with, and filling in what the capture couldn't see.

handlers() returns {path: function(soup, root, prefix) -> [page scripts]}.
"""
import json
import os
import re
from bs4 import BeautifulSoup


def handlers(cap, imp):
    local_href = imp['local_href']

    def find_heading(root, text, tags=('h1', 'h2', 'h3')):
        for h in root.find_all(tags):
            if text in h.get_text(' ', strip=True):
                return h
        return None

    def climb(el, test, limit=8):
        for _ in range(limit):
            el = el.parent
            if el is None:
                return None
            if test(el):
                return el
        return None

    def strip_transform(el):
        if el.get('style'):
            st = re.sub(r'transform:\s*translate3d\([^)]*\);?\s*', '', el['style']).strip()
            if st:
                el['style'] = st
            else:
                del el['style']

    # ----------------------------------------------------------- homepage
    def home(soup, root, prefix):
        # "Jobs Posted by Your Neighbors" moves on by itself every 3 seconds.
        car = root.find(attrs={'aria-roledescription': 'carousel'})
        if car:
            car['data-autoplay'] = '3000'
        # "How NeighbrHub Works": four slides picked by pills, arrows or dots,
        # moving on every 6 seconds.
        h = find_heading(root, 'How NeighbrHub Works')
        sec = climb(h, lambda e: len(e.find_all('button')) > 8)
        if sec is not None:
            sec['data-hiw'] = ''
            buttons = sec.find_all('button')
            for b in buttons[:4]:
                b['data-hiw-tab'] = ''
            track = sec.select_one('.overflow-hidden.rounded-2xl > .flex')
            track['data-hiw-track'] = ''
            strip_transform(track)
            for s in track.find_all(recursive=False):
                strip_transform(s)
            for b in buttons:
                lab = b.get('aria-label') or ''
                if lab == 'Previous':
                    b['data-hiw-prev'] = ''
                elif lab == 'Next':
                    b['data-hiw-next'] = ''
                elif lab.startswith('Go to slide'):
                    b['data-hiw-dot'] = ''
        # Buttons on the hidden slides (the click-through couldn't reach them).
        signup = local_href('/auth?tab=signup', prefix)
        signin = local_href('/auth', prefix)
        for b in root.find_all('button'):
            lab = b.get_text(' ', strip=True)
            if lab in ('Sign Up Free', 'Get Started', 'Explore Volunteering'):
                b['data-href'] = signup
            elif lab == 'Sign In':
                b['data-href'] = signin
        return ['pages/home.js']

    # ------------------------------------------------------- legal center
    legal_tabs = json.load(open(os.path.join(cap, 'legal-tabs.json')))

    def legal(soup, root, prefix):
        # All 18 documents go in the page; pages/legal.js shows the one named
        # by ?tab= (Terms of Use when there is none), like the real site.
        main = root.find('main')
        box = main.select_one('.flex-1.min-w-0')
        box.clear()
        for t in legal_tabs['tabs']:
            tab_id = t['search'].split('=', 1)[1]
            holder = soup.new_tag('div')
            holder['data-legal-tab'] = tab_id
            holder['data-title'] = t['title']
            if tab_id != 'terms':
                holder['hidden'] = ''
            for node in list(BeautifulSoup(t['html'], 'html.parser').contents):
                holder.append(node)
            box.append(holder)
        for b, t in zip(main.find('aside').find_all('button'), legal_tabs['tabs']):
            b['data-legal-tab-button'] = t['search'].split('=', 1)[1]
        picker = main.find('button', attrs={'role': 'combobox'})
        if picker:
            picker['data-legal-picker'] = ''
            span = picker.find('span')
            span.string = 'Terms of Use'
        return ['pages/legal.js']

    # --------------------------------------------------------- job search
    # The real site's job categories (id and name), from its code.
    CATEGORIES = [
        ('lawn-care', 'Lawn & Yard Care'), ('cleaning', 'House Cleaning'), ('babysitting', 'Babysitting'),
        ('handyman', 'Handyman Services'), ('tech-help', 'Tech Support'), ('moving', 'Moving'), ('pet-care', 'Pet Care'),
        ('auto', 'Auto Services'), ('repairs', 'Repairs'), ('delivery', 'Delivery'), ('education', 'Education'),
        ('errands', 'Errands & Pickup'), ('food-services', 'Cooking & Catering'), ('elderly-care', 'Elderly Care'),
        ('painting', 'Painting'), ('plumbing', 'Plumbing'), ('electrical', 'Electrical'), ('landscaping', 'Landscaping'),
        ('event-help', 'Event Help'), ('shopping', 'Shopping & Grocery'), ('fitness', 'Fitness & Wellness'),
        ('legal', 'Legal Services'), ('financial', 'Financial Services'), ('woodworking', 'Woodworking & Carpentry'),
        ('junk-removal', 'Junk Removal & Hauling'), ('furniture-assembly', 'Furniture Assembly'),
        ('photography', 'Photography & Video'), ('snow-removal', 'Snow Removal'), ('beauty', 'Beauty & Grooming'),
        ('other', 'Other'),
    ]
    MONTHS = {m: i + 1 for i, m in enumerate(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'])}

    def add_template(soup, parent, attr, value, html):
        t = soup.new_tag('template')
        t[attr] = value
        for node in list(BeautifulSoup(html, 'html.parser').contents):
            t.append(node)
        parent.append(t)
        return t

    def search(soup, root, prefix):
        main = root.find('main')
        su = json.load(open(os.path.join(cap, 'search-ui.json')))
        sd = json.load(open(os.path.join(cap, 'search-details.json')))
        main.find('input', attrs={'type': 'search'})['data-search-input'] = ''
        for a in main.find_all(attrs={'role': 'alert'}):
            if 'Location access' in a.get_text():
                a.parent['data-location-alert'] = ''
                a.parent['hidden'] = ''
                for b in a.find_all('button'):
                    if 'Reload' in b.get_text():
                        b['data-reload'] = ''
        fh = [h for h in main.find_all('h3') if 'Filters' in h.get_text()][0]
        fh.parent.find('button')['data-filters-toggle'] = ''
        card = fh.find_parent(class_='rounded-xl')
        body = [d for d in card.find_all('div', recursive=False) if 'lg:block' in d.get('class', [])][0]
        body['data-filters-body'] = ''
        for b in main.find_all('button'):
            t = b.get_text(' ', strip=True)
            if t == 'One-Time':
                b['data-filter-onetime'] = ''
            elif t == 'All Categories' and b.get('aria-haspopup') == 'dialog':
                b['data-filter-category'] = ''
            elif b.get('role') == 'combobox' and t == 'All Prices':
                b['data-filter-price'] = ''
            elif b.get('role') == 'combobox' and t == 'All Jobs':
                b['data-filter-age'] = ''
            elif b.get('role') == 'combobox' and t == 'Most Recent':
                b['data-sort'] = ''
            elif b.get('title') == 'Descending':
                b['data-sort-dir'] = ''
            elif t == 'Clear All Filters':
                b['data-filter-clear'] = ''
        tog = main.select_one('.bg-muted\\/50.rounded-full')
        for b, v in zip(tog.find_all('button'), ('grid', 'list')):
            b['data-view'] = v
        h2 = [h for h in main.find_all('h2') if 'Available Jobs' in h.get_text()][0]
        h2['data-results-heading'] = ''
        h2.find_next_sibling('p')['data-results-count'] = ''
        grid = main.select_one('.grid.gap-2.xl\\:grid-cols-3')
        grid['data-results-grid'] = ''
        results = grid.parent
        titles = []
        for i, c in enumerate(grid.find_all('div', recursive=False)):
            badges = [b.get_text(strip=True) for b in c.select('.rounded-full.border')]
            top = c.find('div')
            age = re.search(r'(\d+)\+', top.get_text(' ', strip=True))
            cells = c.select('.grid.grid-cols-2 > div')
            price = re.search(r'\$([\d,.]+)', cells[0].get_text()) if cells else None
            jd = re.match(r'([A-Z][a-z]{2}) (\d+)', cells[1].get_text(strip=True)) if len(cells) > 1 else None
            poster = c.select_one('.border-t .truncate')
            title = c.find('h3').get_text(strip=True)
            titles.append(title)
            c['data-job'] = str(i)
            c['data-category'] = badges[0] if badges else ''
            c['data-hazard'] = '1' if 'Hazardous' in badges else ''
            c['data-age'] = age.group(1) if age else ''
            c['data-price'] = price.group(1).replace(',', '') if price else ''
            c['data-jobdate'] = '%02d-%02d' % (MONTHS[jd.group(1)], int(jd.group(2))) if jd else ''
            c['data-location'] = cells[2].get_text(strip=True) if len(cells) > 2 else ''
            c['data-poster'] = re.sub(r'^by\s+', '', poster.get_text(strip=True)) if poster else ''
        # The list (table) view, the "no results" card, the category picker, the
        # share menu and each job's Details dialog are kept as templates.
        tview = BeautifulSoup(su['afterToggle'], 'lxml').select_one('.flex-1.lg\\:overflow-y-auto')
        table = tview.find_all(recursive=False)[1]
        for tr in table.select('tbody tr'):
            # The title cell can also hold badges ("Urgent"...), so match its start.
            name = tr.find('td').get_text(' ', strip=True)
            for k, title in sorted(enumerate(titles), key=lambda kt: -len(kt[1])):
                if name.startswith(title):
                    tr['data-job'] = str(k)
                    break
        add_template(soup, results, 'data-results-table', '', str(table))
        nview = BeautifulSoup(su['searchNone'], 'lxml').select_one('.flex-1.lg\\:overflow-y-auto')
        add_template(soup, results, 'data-results-empty', '', str(nview.find_all(recursive=False)[1]))
        cat_html = [h for h in su['category'] if 'Auto Services' in h][0]
        cat = BeautifulSoup(cat_html, 'html.parser')
        pop = cat.find(attrs={'role': 'dialog'})
        names = dict((n, i) for i, n in CATEGORIES)
        for row in pop.select('div.cursor-pointer'):
            name = row.get_text(strip=True)
            if name in names:
                row['data-cat'] = names[name]
        for b in pop.find_all('button'):
            t = b.get_text(strip=True)
            if t == 'All Categories':
                b['data-cat-all'] = ''
            elif t == 'Select All':
                b['data-cat-select-all'] = ''
        del pop['style']
        add_template(soup, results, 'data-category-popover', '', str(pop))
        share = [h for h in sd['shareAdded'] if 'role="menu"' in h[:300]]
        if share:
            add_template(soup, results, 'data-share-menu', '', share[0])
        ids = {}
        for j in glob_jobs():
            ids[j[0]] = j[1]
        for i, title in enumerate(titles):
            dlg = sd['dialogs'].get(title)
            if dlg:
                t = add_template(soup, results, 'data-job-details', str(i), dlg)
                if title in ids:
                    t['data-job-id'] = ids[title]
        cats = soup.new_tag('script')
        cats['type'] = 'application/json'
        cats['data-categories'] = ''
        cats.string = json.dumps(CATEGORIES)
        results.append(cats)
        return ['pages/search.js']

    def glob_jobs():
        """(title, id) of every captured job page."""
        import glob as g
        out = []
        for j in g.glob(os.path.join(cap, 'crawl2', 'jobs__*.json')):
            m = json.load(open(j))
            out.append((m['title'].replace(' | NeighbrHub', ''), m['route'].split('/')[-1]))
        return out

    # ------------------------------------------------- sign in / sign up
    def auth(soup, root, prefix):
        au = json.load(open(os.path.join(cap, 'auth-ui.json')))
        # The sign-in and sign-up versions of the page differ in more than the
        # form (headings, the list on the photo), so both are kept and
        # pages/auth.js shows one: ?tab=signup or the Sign Up tab picks it.
        signin = root.find('div', class_='consent-safe')
        other = BeautifulSoup(open(imp['PAGES']['/auth?tab=signup']['file']).read(), 'lxml')
        signup = other.find('div', class_='consent-safe')
        for view, keep in ((signin, 'signin'), (signup, 'signup')):
            view['data-auth-view'] = keep
            for p in view.find_all(attrs={'role': 'tabpanel'}):
                if not p.get('id', '').endswith(keep):
                    p.clear()
            for t in view.find_all(attrs={'role': 'tab'}):
                t['data-no-auto'] = ''
                t['data-auth-tab'] = 'signin' if t.get('aria-controls', '').endswith('signin') else 'signup'
        signup['hidden'] = ''
        signin.insert_after(signup)
        # Sign up starts with "How will you use NeighbrHub?"; each of its three
        # cards opens a different form. The forms are kept as templates and
        # pages/auth.js swaps one in (they share some field ids, so only one
        # may be on the page at a time).
        flow_file = os.path.join(cap, 'signup-flow.json')
        if os.path.exists(flow_file):
            flow = json.load(open(flow_file))
            panel = signup.find(attrs={'role': 'tabpanel', 'data-state': 'active'})
            for k, card in enumerate(panel.find_all('button')[:3]):
                card['data-signup-choice'] = ('person', 'volunteer', 'organization')[k]
            for kind in ('person', 'volunteer', 'organization'):
                step = BeautifulSoup(flow['paths'][kind]['panel'], 'html.parser').find(attrs={'role': 'tabpanel'})
                holder = soup.new_tag('template')
                holder['data-signup-step'] = kind
                for node in list(step.contents):
                    holder.append(node)
                signup.append(holder)
        # The "Account recovery" dialog (Forgot password? and Resend it here).
        dlg = [h for h in au['forgot'] if 'role="dialog"' in h][0]
        add_template(soup, root, 'data-recovery-dialog', '', dlg)
        # The date-of-birth calendar; pages/auth.js fills in the days.
        cal = [h for h in au['dob'] if 'data-radix-popper-content-wrapper' in h][0]
        cal_soup = BeautifulSoup(cal, 'html.parser')
        add_template(soup, root, 'data-dob-calendar', '', str(cal_soup.find(attrs={'role': 'dialog'})))
        return ['pages/auth.js']

    # --------------------------------------------- smaller page behaviours
    misc = json.load(open(os.path.join(cap, 'misc-ui.json')))

    def contact(soup, root, prefix):
        return ['pages/contact.js']

    def event(soup, root, prefix):
        # The photo viewer and the removal form, taken from one event and
        # filled in with this event's title and photo by pages/gallery.js.
        photo = [h for h in misc['photo'] if 'role="dialog"' in h][0]
        removal = [h for h in misc['removal'] if 'role="dialog"' in h][0]
        main = root.find('main') or root
        add_template(soup, main, 'data-photo-dialog', '', photo)
        add_template(soup, main, 'data-removal-dialog', '', removal)
        return ['pages/gallery.js']

    # Where each partner's "Visit Website" goes (from the partners page data).
    PARTNER_SITES = {
        'Naperville Area Chamber of Commerce': 'https://www.naperville.net',
        'Innovation DuPage': 'https://innovationdupage.org',
        'INDUS Connect': 'https://www.indusconnect.org/',
        'Aurora Regional Economic Alliance': 'https://auroraalliance.org/',
    }

    def partners(soup, root, prefix):
        for b in root.find_all('button'):
            if b.get_text(strip=True) != 'Visit Website':
                continue
            card = b
            for _ in range(8):
                card = card.parent
                h = card.find(['h3', 'h2'])
                if h:
                    site = PARTNER_SITES.get(h.get_text(strip=True))
                    if site:
                        b['data-partner-site'] = site
                    break
        return ['pages/extras.js']

    def extras(soup, root, prefix):
        return ['pages/extras.js']

    def volunteer(soup, root, prefix):
        # Volunteer Opportunities: the Filters button opens a panel of filters
        # under the search box (kept as a template for pages/volunteer.js).
        vu = json.load(open(os.path.join(cap, 'volunteer-ui.json')))
        after = BeautifulSoup(vu['after'], 'html.parser')
        panel = [d for d in after.find_all('div') if {'bg-muted/50', 'border', 'rounded-lg', 'p-4', 'mb-6'} <= set(d.get('class', []))][0]
        for b in root.find_all('button'):
            if b.get_text(strip=True) == 'Filters':
                b['data-volunteer-filters'] = ''
        add_template(soup, root.find('main') or root, 'data-volunteer-filter-panel', '', str(panel))
        return ['pages/volunteer.js']

    out = {
        '/': home,
        '/legal': legal,
        '/search': search,
        '/auth': auth,
        '/contact': contact,
        '/partners': partners,
        '/testimonials': extras,
        '/interno/coming-soon': extras,
        '/volunteer': volunteer,
    }
    for slug in ('ashbury-5k', 'aurora-farmers-market', 'cavalcade-of-planes', 'labor-day-parade', 'naperville-childrens-business-fair'):
        out['/community-engagement/' + slug] = event
    return out
