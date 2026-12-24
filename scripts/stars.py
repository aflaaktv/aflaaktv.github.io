# Builds public/data/sky.json: bright stars (HYG v4.1, CC BY-SA 4.0), constellation lines (d3-celestial, BSD-3)
# and long-term precession matrices (ERFA ltpb: Vondrak, Capitaine & Wallace 2011).
import csv,json,math,erfa,numpy as np
S=[]
for r in csv.DictReader(open('/home/user/dl/hygdata_v41.csv')):
    try: m=float(r['mag'])
    except: continue
    if r['proper']=='Sol' or m>5.6: continue
    S.append(dict(ra=float(r['ra'])*15,de=float(r['dec']),m=m,ci=float(r['ci'] or .5),pr=float(r['pmra']),pd=float(r['pmdec']),n=r['proper']))
C=json.load(open('node_modules/d3-celestial/data/constellations.lines.json'))
def vec(ra,de):
    a,d=math.radians(ra),math.radians(de);return np.array([math.cos(d)*math.cos(a),math.cos(d)*math.sin(a),math.sin(d)])
V=np.array([vec(s['ra'],s['de']) for s in S])
used=set();edges=[];ids=[]
for f in C['features']:
    seg=[]
    for line in f['geometry']['coordinates']:
        idx=[]
        for ra,de in line:
            d=V@vec(ra,de); near=np.where(d>math.cos(math.radians(.6)))[0]
            i=int(min(near,key=lambda k:S[k]['m'])) if len(near) else int(np.argmax(d))
            idx.append(i)
        for a,b in zip(idx,idx[1:]):
            if a!=b: seg.append((a,b)); used|={a,b}
    ids.append(f['id']); edges.append(seg)
keep=[i for i,s in enumerate(S) if s['m']<=4.9 or i in used]
keep.sort(key=lambda i:S[i]['m']); mp={k:j for j,k in enumerate(keep)}
stars=[];names={}
for k in keep:
    s=S[k]; stars+= [round(s['ra'],3),round(s['de'],3),round(s['m'],1),round(s['ci'],1),round(s['pr']),round(s['pd'])]
    if s['n'] and s['m']<2.3 or s['n'] in('Alnitak','Alnilam','Mintaka','Regulus','Denebola','Algieba','Alcyone'): names[mp[k]]=s['n']
yrs=list(range(-10600,2101,100)); M=[]
for y in yrs: M.append([round(float(x),5) for x in erfa.ltpb(float(y)).flatten()])
out=dict(stars=stars,names=names,con={i:[mp[x] for e in seg for x in e] for i,seg in zip(ids,edges)},y0=-10600,step=100,mat=M)
json.dump(out,open('public/data/sky.json','w'),separators=(',',':'),ensure_ascii=False)
print(len(keep),len(names))
# check: declination of Alnilam and altitude at Giza at culmination
al=[k for k in names if names[k]=='Alnilam'][0];o=al*6
for y in(-10500,-2560,-1400,2000):
    m=np.array(M[(y+10600)//100 if y%100==0 else round((y+10600)/100)]).reshape(3,3);dt=y-2000
    ra=stars[o]+stars[o+4]/3.6e6*dt/math.cos(math.radians(stars[o+1]));de=stars[o+1]+stars[o+5]/3.6e6*dt
    v=m@vec(ra,de);d=math.degrees(math.asin(v[2]));print(y,'dec',round(d,2),'alt',round(90-29.979+d,2))
