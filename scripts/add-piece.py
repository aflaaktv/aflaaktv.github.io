# Adds the photo of one object to "Guess the Artifact": two sizes in public/guess, and its name, size and colour in content/guess/photos.json.
# python3 scripts/add-piece.py <number of the museum's record> <picture file> [--crop x0,y0,x1,y1] [--see 50,40] [--colour "#a9824a"]
# --see: the point to keep in view, in percent. --colour: a strong colour of the object; left out, it is measured in the middle of the photo.
import argparse,colorsys,json,os,secrets
from PIL import Image
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a=argparse.ArgumentParser();a.add_argument('met');a.add_argument('file');a.add_argument('--crop');a.add_argument('--see',default='50,45');a.add_argument('--colour');a=a.parse_args()
J=B+'/content/guess/photos.json';D=json.load(open(J)) if os.path.exists(J) else {}
im=Image.open(a.file).convert('RGB')
if a.crop:im=im.crop(tuple(int(v) for v in a.crop.split(',')))
w,h=im.size;k=D.get(a.met,{}).get('id') or secrets.token_hex(4);O=B+'/public/guess/';os.makedirs(O,exist_ok=True)
assert min(w,h)>=360 and max(w,h)>=900,f'too small: {w} x {h}'
for n,s in(('l',1300),('s',620)):
    f=min(1,s/max(w,h));im.resize((round(w*f),round(h*f)),Image.LANCZOS).save(f'{O}{k}-{n}.webp',quality=80,method=6)
if not a.colour:
    t=im.crop((w//4,h//4,w*3//4,h*3//4)).resize((60,60));best=sorted((colorsys.rgb_to_hsv(*(v/255 for v in p)) for p in t.get_flattened_data()),key=lambda c:-c[1]*min(c[2],.8))[:600]
    m=[sum(c[i] for c in best)/len(best) for i in(1,2)];hue=sorted(c[0] for c in best)[len(best)//2];a.colour='#%02x%02x%02x'%tuple(round(v*255) for v in colorsys.hsv_to_rgb(hue,min(.62,m[0]),max(.55,min(.8,m[1]))))
D[a.met]=dict(id=k,w=w,h=h,see=[int(v) for v in a.see.split(',')],col=a.colour)
json.dump(D,open(J,'w'),indent=0);print(a.met,k,w,h,a.colour)
