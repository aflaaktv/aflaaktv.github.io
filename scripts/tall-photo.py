# Makes the tall version of an opening photo, which phones held upright get instead of a strip of the wide one.
# python3 scripts/tall-photo.py <name> <picture file> [--crop x0,y0,x1,y1] [--at 50]
# The photo must be in src/data/photos.json already (scripts/add-photo.py). Give the same picture as large as it can be had: about 2000 px high is right.
# The crop is cut to 9:16; --at says which part of the width to keep, in percent. Look at the result: the subject belongs in the upper half, the title covers the lower one.
import argparse,json,os
from PIL import Image
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a=argparse.ArgumentParser();a.add_argument('name');a.add_argument('file');a.add_argument('--crop');a.add_argument('--at',type=float,default=50);a=a.parse_args()
J=B+'/src/data/photos.json';D=json.load(open(J,encoding='utf8'));assert a.name in D,'add the photo first'
im=Image.open(a.file).convert('RGB')
if a.crop:im=im.crop(tuple(int(v) for v in a.crop.split(',')))
w,h=im.size;R=9/16
if w/h>R:n=round(h*R);x=round((w-n)*a.at/100);im=im.crop((x,0,x+n,h))
elif w/h<R:im=im.crop((0,0,w,round(w/R)))
w,h=im.size;assert h>=1100,f'too small: {h} px high'
W=min(1120,w)
for f,s,q in(('l',W,74),('s',min(760,W),74)):(im if s==w else im.resize((s,round(h*s/w)),Image.LANCZOS)).save(f'{B}/public/photo/{a.name}-tall-{f}.webp',quality=q,method=6)
D[a.name]['tall']=W;json.dump(D,open(J,'w',encoding='utf8'),ensure_ascii=False,indent=1);print(a.name,W,round(h*W/w),'tall')
