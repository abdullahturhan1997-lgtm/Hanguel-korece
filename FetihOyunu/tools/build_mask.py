from PIL import Image; import numpy as np, sys
from collections import deque
# Kullanım: python3 build_mask.py harita.png kita_mask.js
src=sys.argv[1]; out=sys.argv[2]
im0=Image.open(src).convert('RGB')
big=np.asarray(im0).astype(int); R,G,B=big[...,0],big[...,1],big[...,2]
Hh,Ww=256,384
wm=(B>R+2).reshape(Hh,4,Ww,4).mean((1,3))>0.35
def nb(m,f):
    p=np.pad(m,1,mode='edge'); return f([p[i:i+Hh,j:j+Ww] for i in range(3) for j in range(3)])
for _ in range(2):
    wm=nb(wm,lambda L:sum(l.astype(int) for l in L)>=5)
er=nb(wm,lambda L:np.logical_and.reduce(L)); water=nb(er,lambda L:np.logical_or.reduce(L))
im=im0.resize((Ww,Hh),Image.BOX)
hsv=np.asarray(im.convert('HSV')).astype(float); H=hsv[...,0]*360/255; S=hsv[...,1]/255; V=hsv[...,2]/255
cls=np.zeros((Hh,Ww),np.uint8)
cls[(H>=28)&(H<58)&(V>0.72)]=3
cls[(S<0.32)|((H<34)&(V<0.62))]=2
cls[(H>=62)&(H<160)&(S>0.35)&(V<0.62)]=1
cls[water]=4
for x0,x1,y0,y1 in [(5,52,8,55),(25,100,0,30),(0,24,25,80),(0,70,205,256),(70,120,222,256),(340,384,112,148),(320,384,188,256),(300,384,0,15),(362,384,0,30),(0,10,0,256),(0,40,188,206),(0,384,0,9),(0,384,247,256),(375,384,0,256)]:
    cls[y0:y1,x0:x1]=4
mt=cls[85:120,190:225]; mt[mt==4]=2
land=cls!=4; lab=-np.ones((Hh,Ww),int); n=0
for y in range(Hh):
  for x in range(Ww):
    if land[y,x] and lab[y,x]<0:
      q=deque([(y,x)]); lab[y,x]=n; cells=[]
      while q:
        cy,cx=q.popleft(); cells.append((cy,cx))
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
          ny,nx=cy+dy,cx+dx
          if 0<=ny<Hh and 0<=nx<Ww and land[ny,nx] and lab[ny,nx]<0: lab[ny,nx]=n; q.append((ny,nx))
      n+=1
      if len(cells)<80:
        for a,b in cells: cls[a,b]=4
# sığ su: karaya en fazla 3 hücre uzak su (yürünür)
from collections import deque as dq
dist=np.full((Hh,Ww),99); q=dq()
for y in range(Hh):
  for x in range(Ww):
    if cls[y,x]!=4: dist[y,x]=0; q.append((y,x))
while q:
  y,x=q.popleft()
  for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
    ny,nx=y+dy,x+dx
    if 0<=ny<Hh and 0<=nx<Ww and dist[ny,nx]>dist[y,x]+1: dist[ny,nx]=dist[y,x]+1; q.append((ny,nx))
sh=(cls==4)&(dist<=3)
cls[sh]=5
d=cls[72:112,255:292]; d[d==4]=5   # nehir deltası: kuzeydoğu adasına geçit
s=''.join(map(str,cls.flatten()))
# RLE: char+count base36
rle=[]; i=0
while i<len(s):
    j=i
    while j<len(s) and s[j]==s[i] and j-i<1295: j+=1
    rle.append(s[i]+np.base_repr(j-i,36).lower().rjust(2,'0')); i=j
open(out,'w').write("/* Kıta haritası arazi maskesi (384x256): 0 çayır, 1 orman, 2 dağ, 3 çöl, 4 derin su, 5 sığ su (yürünür). build_mask.py ile resimden üretildi. */\n'use strict';\nconst KITA_MASK = { w: %d, h: %d, rle: '%s' };\n" % (Ww,Hh,''.join(rle)))
print(len(''.join(rle)))

# erişilebilirlik: yürünür bileşenler
walk=cls!=4; lab=-np.ones((Hh,Ww),int); sizes=[]
for y in range(Hh):
  for x in range(Ww):
    if walk[y,x] and lab[y,x]<0:
      q=deque([(y,x)]); lab[y,x]=len(sizes); c=0
      while q:
        cy,cx=q.popleft(); c+=1
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
          ny,nx=cy+dy,cx+dx
          if 0<=ny<Hh and 0<=nx<Ww and walk[ny,nx] and lab[ny,nx]<0: lab[ny,nx]=len(sizes); q.append((ny,nx))
      sizes.append(c)
print('yürünür bileşenler', sorted(sizes,reverse=True)[:8])
