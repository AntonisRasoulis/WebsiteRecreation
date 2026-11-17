# Finds every image/media URL in the captures, downloads new ones into assetdl/
# (and the repo's assets/), and updates asset-map.json.
import json, glob, re, os, subprocess, urllib.parse, shutil
S=os.environ.get('CAPTURE_DIR', '.').rstrip('/')+'/'
REPO=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'assets')+'/'
texts=[open(h).read() for h in glob.glob(S+'crawl2/*.html')]
for j in ('ui.json','legal-tabs.json','search-ui.json','auth-ui.json'):
    if os.path.exists(S+j): texts.append(open(S+j).read().replace('\\"','"').replace('\\/','/'))
urls=set()
for j in glob.glob(S+'crawl2/*.json'):
    for r in json.load(open(j))['resources']:
        t,u=r.split(' ',1)
        if t in('image','media'): urls.add(u)
for s in texts:
    for m in re.finditer(r'(?:src|poster)="([^"]+)"',s): urls.add(m.group(1))
    for m in re.finditer(r'srcset="([^"]+)"',s):
        for part in m.group(1).split(','): urls.add(part.strip().split(' ')[0])
    for m in re.finditer(r'url\((?:&quot;|")?([^)"&]+)(?:&quot;|")?\)',s): urls.add(m.group(1))
mapping=json.load(open(S+'asset-map.json'))
used={v:k for k,v in mapping.items()}
def norm(u):
    u=u.replace('&amp;','&')
    if u.startswith('/'): u='https://neighbrhub.com'+u
    return u.replace('https://www.neighbrhub.com','https://neighbrhub.com')
def clean(u):
    p=urllib.parse.urlparse(u); path=p.path
    if 'supabase.co' in p.netloc:
        m=re.search(r'/storage/v1/(?:object|render/image)/(?:public|sign)/([^/]+)/(.+)$',path)
        name=m.group(2).replace('/','-')
        name=re.sub(r'--?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}','',name)
        return f'img/{m.group(1)}/{name}'
    if path.startswith('/__l5e/'): return 'media/'+os.path.basename(path)
    if path.startswith('/assets/'):
        return 'img/'+re.sub(r'-[A-Za-z0-9_-]{8}(\.[a-z0-9]+)$',r'\1',os.path.basename(path))
    return 'img/'+path.strip('/').replace('/','-')
new=0; fail=[]
for raw in urls:
    if raw.startswith('data:') or raw.startswith('blob:'): continue
    u=norm(raw)
    if not u.startswith('http'): continue
    host=urllib.parse.urlparse(u).netloc
    if host not in ('neighbrhub.com','cfxejoygyczkdhyejkwc.supabase.co'): continue
    base=u.split('?')[0]
    if u in mapping or any(k.split('?')[0]==base for k in mapping): 
        if u not in mapping:
            mapping[u]=next(v for k,v in mapping.items() if k.split('?')[0]==base)
        continue
    local=clean(u)
    if local in used and used[local].split('?')[0]!=base:
        b,e=os.path.splitext(local); k=2
        while f'{b}-{k}{e}' in used: k+=1
        local=f'{b}-{k}{e}'
    dest=S+'assetdl/'+local
    os.makedirs(os.path.dirname(dest),exist_ok=True)
    r=subprocess.run(['curl','-sS','-L','-o',dest,'-w','%{http_code}',u],capture_output=True,text=True)
    if r.stdout!='200':
        fail.append((r.stdout,u[:140]))
        if os.path.exists(dest): os.remove(dest)
        continue
    mapping[u]=local; used[local]=u; new+=1
    os.makedirs(os.path.dirname(REPO+local),exist_ok=True); shutil.copy(dest,REPO+local)
json.dump(mapping,open(S+'asset-map.json','w'),indent=1)
print('new',new,'total',len(mapping))
for f in fail: print('FAIL',*f)
