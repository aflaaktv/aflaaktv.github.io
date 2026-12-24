# Adds one photo to the site: three sizes, the picture for shared links, and its credit and caption.
# python3 scripts/add-photo.py <name> <picture file> --at 50,40 --colour "#a9824a" --author "Name" --licence "CC BY-SA 4.0" --url licenses/by-sa/4.0 --commons "File name.jpg" --en "What it shows" --ar "ماذا تُظهر" [--crop x0,y0,x1,y1]
# --at: the point of interest in percent, kept in view on phones and wide screens. --url: the path at creativecommons.org (leave it out for public domain).
import argparse,json,os,re
from PIL import Image
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a=argparse.ArgumentParser();a.add_argument('name');a.add_argument('file')
for k in('at','colour','author','licence','commons','en','ar'):a.add_argument('--'+k,required=True)
a.add_argument('--url',default='');a.add_argument('--crop');a=a.parse_args()
assert re.fullmatch(r'[a-z0-9]+',a.name),'name: small letters and digits only'
assert re.fullmatch(r'#[0-9a-f]{6}',a.colour),'colour: like #a9824a'
J=B+'/src/data/photos.json';D=json.load(open(J,encoding='utf8'));assert a.name not in D,'this name is taken'
im=Image.open(a.file).convert('RGB')
if a.crop:im=im.crop(tuple(int(v) for v in a.crop.split(',')))
w,h=im.size;x,y=(float(v) for v in a.at.split(','));O=B+'/public/photo/'+a.name
assert w>=1000,f'too small: {w} px wide, 1000 is the least and 1500 is right'
for size,q in((1500,80),(800,76),(400,74)):
    (im if w<=size else im.resize((size,round(h*size/w)),Image.LANCZOS)).save(f'{O}-{size}.webp',quality=q,method=5)
s=max(1200/w,630/h);g=im.resize((round(w*s),round(h*s)),Image.LANCZOS);L=min(max(0,g.width*x/100-600),g.width-1200);U=min(max(0,g.height*y/100-315),g.height-630)
g.crop((round(L),round(U),round(L)+1200,round(U)+630)).save(B+'/public/photo/og-'+a.name+'.jpg',quality=84)
n=lambda v:int(v) if v==int(v) else v
D[a.name]=dict(w=w,h=h,x=n(x),y=n(y),c=a.colour,by=a.author,lic=a.licence,licUrl='https://creativecommons.org/'+a.url.strip('/')+'/' if a.url else '',src='https://commons.wikimedia.org/wiki/File:'+a.commons.replace(' ','_'),cap=[a.en,a.ar])
json.dump(D,open(J,'w',encoding='utf8'),ensure_ascii=False,indent=1);print(a.name,w,h,'added')
