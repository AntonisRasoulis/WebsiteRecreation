# Usage: python3 whatchanged.py <old crawl2> <new crawl2> [route ...]
# Compares an earlier capture with a fresh one, page by page: visible text, links
# and images. Prints each page that changed with the lines added/removed.
import json, glob, os, re, sys, difflib
from bs4 import BeautifulSoup
OLD = sys.argv[1].rstrip('/') + '/'  # an earlier capture's crawl2 folder
NEW = sys.argv[2].rstrip('/') + '/'  # a fresh capture's crawl2 folder
TIME = re.compile(r'\b(about |over |almost )?\d+ (second|minute|hour|day|week|month|year)s? ago\b|\bless than a minute ago\b|\b(a|an) (minute|hour|day|month|year) ago\b')
def lines(path):
    s = BeautifulSoup(open(path).read(), 'lxml')
    root = s.find(id='root') or s
    for t in root.find_all(['script', 'style', 'svg']):
        t.decompose()
    out = []
    for t in root.find_all(string=True):
        x = ' '.join(t.split())
        if x:
            out.append('T ' + TIME.sub('<ago>', x))
    for a in root.find_all('a', href=True):
        out.append('L ' + a['href'])
    for i in root.find_all('img', src=True):
        out.append('I ' + i['src'].split('?')[0])
    return out
def meta(path):
    return json.load(open(path[:-5] + '.json'))
olds = {meta(f)['route']: f for f in glob.glob(OLD + '*.html')}
news = {meta(f)['route']: f for f in glob.glob(NEW + '*.html')}
only = set(sys.argv[3:])
changed = 0
for r in sorted(set(olds) | set(news)):
    if only and r not in only: continue
    if r not in news: print('== GONE (not re-captured):', r); continue
    if r not in olds: print('== NEW PAGE:', r, meta(news[r])['title']); changed += 1; continue
    a, b = lines(olds[r]), lines(news[r])
    if meta(olds[r])['url'] != meta(news[r])['url']:
        print('== REDIRECT CHANGED', r, meta(olds[r])['url'], '->', meta(news[r])['url'])
    d = [l for l in difflib.unified_diff(a, b, lineterm='', n=0) if l[:1] in '+-' and not l.startswith(('+++', '---'))]
    if d:
        changed += 1
        print('== %s  (%d lines differ)  title: %s' % (r, len(d), meta(news[r])['title']))
        for l in d[:int(os.environ.get('SHOW', '14'))]:
            print('   ', l[:180])
print('pages changed:', changed)
