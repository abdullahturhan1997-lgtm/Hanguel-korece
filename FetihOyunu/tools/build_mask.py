# Kıta haritası resminden arazi maskesi üretir.
# Kullanım: python3 build_mask.py harita.png kita_mask.js
# Çıktı 768x512 hücre: 0 çayır, 1 orman, 2 dağ, 3 çöl, 4 derin su, 5 sığ su (yürünür), 6 nehir (yürünür)
from PIL import Image; import numpy as np, sys
from collections import deque
src=sys.argv[1]; out=sys.argv[2]
im0=Image.open(src).convert('RGB').resize((1536,1024))
big=np.asarray(im0).astype(int); R,G,B=big[...,0],big[...,1],big[...,2]
K=2; Hh,Ww=1024//K,1536//K   # 512 x 768
wm=(B>R+2).reshape(Hh,K,Ww,K).mean((1,3))>0.35
def nb(m,f,r=1):
    p=np.pad(m,r,mode='edge'); return f([p[i:i+Hh,j:j+Ww] for i in range(2*r+1) for j in range(2*r+1)])
for _ in range(2):
    wm=nb(wm,lambda L:sum(l.astype(int) for l in L)>=5)
# açma: ince nehirler ayrılır (yürünür nehir), geniş su kalır
er=nb(wm,lambda L:np.logical_and.reduce(L),2); water=nb(er,lambda L:np.logical_or.reduce(L),2)
river=wm&~water
im=im0.resize((Ww,Hh),Image.BOX)
hsv=np.asarray(im.convert('HSV')).astype(float); H=hsv[...,0]*360/255; S=hsv[...,1]/255; V=hsv[...,2]/255
cls=np.zeros((Hh,Ww),np.uint8)
cls[(H>=28)&(H<58)&(V>0.72)]=3
cls[(S<0.32)|((H<34)&(V<0.62))]=2
cls[(H>=62)&(H<160)&(S>0.35)&(V<0.62)]=1
cls[water]=4
F=2  # 384x256 ızgarasında tanımlı dikdörtgenler
for x0,x1,y0,y1 in [(5,52,8,55),(25,100,0,30),(0,24,25,80),(0,10,0,256),(0,40,188,206),(0,70,205,256),(70,120,222,256),(340,384,112,148),(320,384,188,256),(300,384,0,15),(362,384,0,30),(0,384,0,9),(0,384,247,256),(375,384,0,256)]:
    cls[y0*F:y1*F,x0*F:x1*F]=4; river[y0*F:y1*F,x0*F:x1*F]=False
mt=cls[85*F:120*F,190*F:225*F]; mt[mt==4]=2
def comps(mask):
    lab=-np.ones((Hh,Ww),int); out=[]
    for y in range(Hh):
      for x in range(Ww):
        if mask[y,x] and lab[y,x]<0:
          q=deque([(y,x)]); lab[y,x]=len(out); cells=[]
          while q:
            cy,cx=q.popleft(); cells.append((cy,cx))
            for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
              ny,nx=cy+dy,cx+dx
              if 0<=ny<Hh and 0<=nx<Ww and mask[ny,nx] and lab[ny,nx]<0: lab[ny,nx]=len(out); q.append((ny,nx))
          out.append(cells)
    return out
for c in comps(cls!=4):
    if len(c)<320:
        for y,x in c: cls[y,x]=4
# karaya en fazla 6 hücre uzak su sığdır (yürünür)
dist=np.full((Hh,Ww),99); q=deque()
for y,x in zip(*np.nonzero(cls!=4)): dist[y,x]=0; q.append((y,x))
while q:
    y,x=q.popleft()
    for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
        ny,nx=y+dy,x+dx
        if 0<=ny<Hh and 0<=nx<Ww and dist[ny,nx]>dist[y,x]+1: dist[ny,nx]=dist[y,x]+1; q.append((ny,nx))
cls[(cls==4)&(dist<=6)]=5
d=cls[72*F:112*F,255*F:292*F]; d[d==4]=5   # nehir deltası: kuzeydoğu adasına geçit
cls[river&(cls<4)]=6
s=''.join(map(str,cls.flatten()))
rle=[]; i=0
while i<len(s):
    j=i
    while j<len(s) and s[j]==s[i] and j-i<1295: j+=1
    rle.append(s[i]+np.base_repr(j-i,36).lower().rjust(2,'0')); i=j
open(out,'w').write("/* Kıta haritası arazi maskesi (%dx%d): 0 çayır, 1 orman, 2 dağ, 3 çöl, 4 derin su, 5 sığ su, 6 nehir. tools/build_mask.py ile resimden üretildi. */\n'use strict';\nconst KITA_MASK = { w: %d, h: %d, rle: '%s' };\n" % (Ww,Hh,Ww,Hh,''.join(rle)))
print('rle', len(''.join(rle)), {k:int((cls==k).sum()) for k in range(7)})
if len(sys.argv)>3:
    pal=np.array([[170,190,90],[40,110,40],[120,100,90],[235,200,120],[40,80,200],[120,200,230],[20,160,255]],np.uint8)
    Image.blend(im0.resize((1536,1024)),Image.fromarray(pal[cls]).resize((1536,1024),Image.NEAREST),0.5).save(sys.argv[3])
