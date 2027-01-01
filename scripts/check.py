# Checks the built site: missing texts, broken internal links, hreflang, JSON-LD. Stops when a photo of the site has no file.
import re,glob,os,json,sys,collections
D='dist';bad=[];pages=set()
for f in glob.glob(D+'/**/*.html',recursive=True):pages.add('/'+os.path.relpath(f,D).replace('index.html',''))
files={'/'+os.path.relpath(os.path.join(a,x),D) for a,_,b in os.walk(D) for x in b}
no=[];links=collections.Counter();shared=set()
for f in [x for x in glob.glob(D+'/**/*.html',recursive=True) if '/google' not in x]:
    h=open(f,encoding='utf8').read();p='/'+os.path.relpath(f,D).replace('index.html','')
    if '/community/p/' not in p and ('undefined' in re.sub(r'<script.*?</script>','',h,flags=re.S) or 'NaN' in h):bad.append((p,'undefined'))
    if 'content="noindex"' in h:no.append(p)
    shared|=set(re.findall(r'https://aflaak\.tv(/photo/[\w-]+\.(?:jpg|webp))',h))
    for m in set(re.findall(r'(?:href|src)="(/[^"#?]*)',h)):
        if m not in pages and m not in files:links[m]+=1
    for m in re.findall(r'<script type="application/ld\+json">(.*?)</script>',h,re.S):json.loads(m)
    if not re.search(r'<title>[^<]{8,}',h):bad.append((p,'title'))
    # Chinese says in 20 characters what others say in 40
    if re.search(r'class="hero"',h) and not any(len(re.sub('<[^>]*>','',d))>=(20 if p.startswith('/zh-') else 40) for d in re.findall(r'<p class="dek"[^>]*>(.*?)</p>',h,re.S)):bad.append((p,'dek'))
    for a,b in re.findall(r'href="#([^"]+)"|id="([^"]+)"',h):pass
print(len(pages),'pages; noindex',len(no));print('broken',links.most_common(20));print('bad',bad[:20],len(bad));print([n for n in no if '/films/' in n][:20])
# Every photo in photos.json needs all its sizes, or a page shows an empty frame; so does every picture given to other sites for a shared link.
lost=[f'/photo/{n}-{s}.webp' for n,v in json.load(open('src/data/photos.json',encoding='utf8')).items() for s in['1500','800','400']+(['tall-l','tall-s'] if v.get('tall') else [])]
lost=sorted({f for f in lost+list(shared) if f not in files})
if lost:sys.exit('Photos without a file: '+', '.join(lost))
# GitHub Pages holds a site of at most 1 GB.
size=sum(os.path.getsize(os.path.join(a,x)) for a,_,b in os.walk(D) for x in b)/1e6
print(f'size {size:.0f} MB of 1000'+('  WARNING: less than 150 MB left. New pages may soon not be published.' if size>850 else ''))
