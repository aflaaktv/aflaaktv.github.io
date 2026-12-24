# run from anywhere: python3 scripts/photos.py (reads R below: the original pictures and list.txt with author and licence)
# raw pictures -> public/photo/<name>-{1500,800,400}.webp plus the credits file src/data/photos.json
import json,os,re
from PIL import Image,ImageFilter
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));R=os.environ.get('RAW',B+'/photos-original')+'/';O=B+'/public/photo/'
C={}
for l in open(R+'list.txt',encoding='utf8'):
    p=l.rstrip('\n').split('|')
    if len(p)>3:C[p[0]]=p
# name: (focus x%, focus y%, colour, crop box in shares or None)
F=dict(tut=(38,42,'#c88a1e',None),tutmask=(50,40,'#b98a2c',None),tutwall=(50,50,'#a87b35',None),tutdig=(50,50,'#8a8a86',None),valley=(50,50,'#a98a5a',None),
sphinx=(55,35,'#c9935a',None),sphinx2=(55,45,'#c39a68',None),nose=(44,28,'#a58d68',None),roberts=(48,45,'#c99b6b',None),sphinxnight=(35,30,'#9a9a9a',None),paws=(45,30,'#b69a68',(0.01,0.0,0.99,0.93)),
giza=(50,60,'#d8ac68',None),gizasun=(60,45,'#d8823c',(0,0,1,0.74)),gallery=(50,55,'#b99a72',None),vent=(65,45,'#3f8f8a',None),
bismuth=(70,30,'#c25fae',None),naica=(55,50,'#a9b7b0',None),fluorite=(50,50,'#3f9cc0',None),moai=(35,30,'#b8814a',None),moai2=(60,35,'#7f8f45',None),
dodeca=(50,45,'#8a7a5a',None),dodeca2=(48,42,'#d9b21e',None),orion=(42,40,'#c0506e',None),dexter=(65,40,'#8f9a6a',None),wombat=(50,50,'#a08a5c',None),wombat2=(52,45,'#ab8c70',None),
whale=(50,50,'#1f6fd0',None),whale2=(55,45,'#3a63b8',None),papyrus=(50,50,'#b7693c',(0.02,0.02,0.96,0.95)),felucca=(45,55,'#e08a24',None),
saqqara=(50,45,'#cba878',None),planet=(35,45,'#c8506a',(0,0,1,0.86)),incense=(60,50,'#a9824a',None),desert=(55,45,'#b9623a',None),lascaux=(45,40,'#a8552c',None),earth=(50,50,'#2a4a6a',None),milky=(60,45,'#5f8f6a',None),stars=(40,45,'#4a8a80',None))
out={}
for n,(x,y,c,box) in F.items():
    big=R+n+'_big.png';im=Image.open(big if os.path.exists(big) else R+n+'.png').convert('RGB')
    if box:
        w,h=im.size;im=im.crop((int(w*box[0]),int(h*box[1]),int(w*box[2]),int(h*box[3])))
    w,h=im.size
    for size,q in ((1500,80),(800,76),(400,74)):
        k=im if w<=size else im.resize((size,round(h*size/w)),Image.LANCZOS)
        k.save(f'{O}{n}-{size}.webp',quality=q,method=5)
    p=C[n];lic='https://creativecommons.org/'+p[4]+'/' if p[4] else ''
    out[n]=dict(w=w,h=h,x=x,y=y,c=c,by=p[2],lic=p[3],licUrl=lic,src='https://commons.wikimedia.org/wiki/File:'+p[1].replace(' ','_'))
json.dump(out,open(B+'/src/data/photos.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
s=sum(os.path.getsize(O+f) for f in os.listdir(O));print(len(out),'pictures',round(s/1e6,1),'MB')
