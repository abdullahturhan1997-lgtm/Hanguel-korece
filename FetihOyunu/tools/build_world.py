# Yuvarlak (oval) dünya haritası üretir: eski kıta + yanında iklim kuşaklı büyük yeni ada,
# kutup buzulları, irili ufaklı adalar ve korsan adaları.
# Kullanım: python3 build_world.py kita_mask.js(eski) kita_mask.js(yeni) [önizleme.png]
# Arazi (T): 0 çayır, 1 orman, 2 dağ, 3 çöl, 4 derin su, 5 sığ su (yürünür), 6 nehir (yürünür)
# İklim (B): 0 ılıman, 1 kar/buz, 2 tayga/tundra, 3 tropik orman, 4 savan, 5 bataklık, 6 volkanik, 7 dünyanın dışı
import numpy as np, re, sys
from PIL import Image
from collections import deque

SEED = 20261214
rng = np.random.default_rng(SEED)
W, H = 1536, 1152
CX, CY, RX, RY = W / 2, H / 2, W / 2 - 4, H / 2 - 4
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ell = ((xx - CX) / RX) ** 2 + ((yy - CY) / RY) ** 2

def noise(scale, seed=None):
    r = np.random.default_rng(seed if seed is not None else rng.integers(1 << 30))
    gw, gh = W // scale + 3, H // scale + 3
    small = r.random((gh, gw)).astype(np.float32)
    im = Image.fromarray(small, 'F').resize((gw * scale, gh * scale), Image.BICUBIC)
    return np.asarray(im)[:H, :W]

def fbm(base, octs=5):
    s, a, tot = 0, 1.0, 0
    for o in range(octs):
        sc = max(2, base >> o); s = s + noise(sc) * a; tot += a; a *= 0.5
    return s / tot

def bfs_dist(src, cap=99):
    d = np.full((H, W), cap, np.int32); q = deque()
    for y, x in zip(*np.nonzero(src)): d[y, x] = 0; q.append((y, x))
    while q:
        y, x = q.popleft(); nd = d[y, x] + 1
        if nd >= cap: continue
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and d[ny, nx] > nd: d[ny, nx] = nd; q.append((ny, nx))
    return d

def comps(mask):
    lab = -np.ones((H, W), np.int32); out = []
    for y0, x0 in zip(*np.nonzero(mask)):
        if lab[y0, x0] >= 0: continue
        q = deque([(y0, x0)]); lab[y0, x0] = len(out); cells = []
        while q:
            y, x = q.popleft(); cells.append((y, x))
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and lab[ny, nx] < 0: lab[ny, nx] = len(out); q.append((ny, nx))
        out.append(cells)
    return out, lab

# ---------- eski kıta ----------
src = open(sys.argv[1]).read()
ow, oh = int(re.search(r'w: (\d+)', src).group(1)), int(re.search(r'h: (\d+)', src).group(1))
rle = re.search(r"rle: '([^']*)'", src).group(1)
old = np.empty(ow * oh, np.uint8); i = 0
for k in range(0, len(rle), 3):
    n = int(rle[k + 1:k + 3], 36); old[i:i + n] = int(rle[k]); i += n
old = old.reshape(oh, ow)
T = np.full((H, W), 4, np.uint8); B = np.zeros((H, W), np.uint8)
OX, OY = 40, 300
T[OY:OY + oh, OX:OX + ow] = old
oldLand = np.zeros((H, W), bool); oldLand[OY:OY + oh, OX:OX + ow] = old != 4
lost = int((oldLand & (ell > 0.97)).sum())
# ---------- boğaz: eski kıta ile kuzeydoğusundaki ada arasında, iki yakası kara, ortası gemilerin geçtiği dar su ----------
SX0, SX1, SY0, SY1 = 587, 592, 452, 518          # boğazın suyu (hücre)
BY0, BY1 = 483, 486                               # köprü satırları
_nz = noise(14, 777) * 0.6 + noise(5, 778) * 0.4
for (a, b) in ((570, SX0), (SX1, 609)):
    # şehrin kuracağı dikdörtgen tamamen kara; çevresi dalgalı kıyıyla eski karaya kaynaşır
    ddx = np.maximum(np.maximum(a - xx, xx - (b - 1)), 0); ddy = np.maximum(np.maximum(472 - yy, yy - 495), 0)
    m = (np.hypot(ddx, ddy) < 3 + _nz * 7) & ((xx < SX0 - 0) | (xx >= SX1))
    T[m & (T >= 4)] = 0; oldLand[m] = True
T[SY0:SY1, SX0:SX1] = 4; oldLand[SY0:SY1, SX0:SX1] = False

# ---------- yeni büyük ada ----------
ICX, ICY, IRX, IRY = 1120, 590, 320, 390
# alan bükmesi: kıyıya körfez ve yarımadalar
wx = (noise(120) - 0.5) * 110 + (noise(40) - 0.5) * 30; wy = (noise(120) - 0.5) * 110 + (noise(40) - 0.5) * 30
dI = np.sqrt(((xx + wx - ICX) / IRX) ** 2 + ((yy + wy - ICY) / IRY) ** 2)
e = fbm(160, 6) * 1.0 + (1 - dI) * 1.1 - 0.74
e += (fbm(28, 3) - 0.5) * 0.32 + (noise(8) - 0.5) * 0.06
dOld = bfs_dist(oldLand, 60)
e[dOld < 40] -= 1.0
e -= np.clip((ell - 0.72) * 5, 0, 2)
land = e > 0
cs, lab = comps(land)
big = max(range(len(cs)), key=lambda c: len(cs[c]))
newLand = lab == big
for c in range(len(cs)):  # kopan küçük parçalar ada olarak kalır (çok küçükse silinir)
    if c != big and len(cs[c]) < 50:
        for y, x in cs[c]: land[y, x] = False
isl = land & ~newLand
ys, xs = np.nonzero(newLand); iy0, iy1, ix0, ix1 = ys.min(), ys.max(), xs.min(), xs.max()
lat = (yy - iy0) / max(1, iy1 - iy0)          # 0 kuzey .. 1 güney
lon = (xx - ix0) / max(1, ix1 - ix0)          # 0 batı .. 1 doğu
wob = (noise(60) - 0.5) * 0.16 + (noise(18) - 0.5) * 0.05
latw = lat + wob
moist = fbm(90, 4)
ridge = 1 - np.abs(2 * fbm(70, 4) - 1)
Tn = np.zeros((H, W), np.uint8); Bn = np.zeros((H, W), np.uint8)
snow = latw < 0.16; taiga = (latw >= 0.16) & (latw < 0.30)
south = latw > 0.66
jungle = south & (lon + wob > 0.52)
desert = south & (lon + wob <= 0.36)
savanna = south & ~jungle & ~desert
mid = ~snow & ~taiga & ~south
volc = mid & (np.hypot((xx - (ix0 + (ix1 - ix0) * 0.70)) / 90, (yy - (iy0 + (iy1 - iy0) * 0.40)) / 80) + (noise(30) - 0.5) * 0.5 < 1)
swamp = mid & ~volc & (e < 0.16) & (moist > 0.5) & (lon < 0.5)
Bn[snow] = 1; Bn[taiga] = 2; Bn[jungle] = 3; Bn[savanna] = 4; Bn[swamp] = 5; Bn[volc] = 6
Tn[(taiga | mid) & (moist > 0.52)] = 1
Tn[jungle & (moist > 0.36)] = 1
Tn[snow & (moist > 0.66)] = 1
Tn[desert] = 3; Tn[desert & (moist > 0.75)] = 0
Tn[savanna & (moist > 0.8)] = 1
mtn = (ridge > 0.9 + (noise(10) - 0.5) * 0.08) & (e > 0.26)
Tn[mtn & ~swamp] = 2
Tn[volc & (ridge > 0.8) & (e > 0.12)] = 2
# bataklık gölcükleri
Tn[swamp & (noise(6) > 0.72)] = 5
T[newLand] = Tn[newLand]; B[newLand] = Bn[newLand]
# nehirler: dağdan aşağı denize
es = np.asarray(Image.fromarray(e.astype(np.float32), 'F').resize((W // 4, H // 4), Image.BILINEAR).resize((W, H), Image.BILINEAR))
nz8 = noise(5)
srcs = list(zip(*np.nonzero(newLand & (Tn == 2) & ~(Bn == 1))))
rng.shuffle(srcs); nr = 0
for sy, sx in srcs[:400]:
    if nr >= 9: break
    y, x, path, ok = sy, sx, [], False
    for step in range(900):
        path.append((y, x))
        if T[y, x] in (4, 5) and not newLand[y, x]: ok = True; break
        best, bv = None, es[y, x] + 0.002
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and (ny, nx) not in path[-12:] and es[ny, nx] < bv: bv = es[ny, nx]; best = (ny, nx)
        if best is None:
            # çukur: göl olur
            ok = len(path) > 60
            if ok:
                r = rng.uniform(5, 10); y0, y1, x0, x1 = max(0, y - 14), y + 15, max(0, x - 20), x + 21
                m = (np.hypot((xx[y0:y1, x0:x1] - x) / r, (yy[y0:y1, x0:x1] - y) / (r * 0.7)) + (nz8[y0:y1, x0:x1] - 0.5) * 0.8 < 1) & newLand[y0:y1, x0:x1]
                T[y0:y1, x0:x1][m] = 4
            break
        y, x = best
    if ok and len(path) > 40:
        nr += 1
        for y, x in path:
            if newLand[y, x] and T[y, x] != 4: T[y, x] = 6
# ---------- küçük adalar ----------
anyLand = (T != 4)
dl = bfs_dist(anyLand, 50)
cent = []
for k in range(6000):
    if len(cent) >= 46: break
    x, y = rng.uniform(60, W - 60), rng.uniform(60, H - 60)
    if ell[int(y), int(x)] > 0.8 or dl[int(y), int(x)] < 34: continue
    if any(np.hypot(x - a, y - b) < 70 for a, b, _ in cent): continue
    r = rng.uniform(7, 24); cent.append((x, y, r))
pir = []
nz = noise(12)
for (x, y, r) in cent:
    y0, y1, x0, x1 = int(y - r * 1.6), int(y + r * 1.6), int(x - r * 1.6), int(x + r * 1.6)
    sub = (np.hypot((xx[y0:y1, x0:x1] - x) / r, (yy[y0:y1, x0:x1] - y) / (r * 0.8)) + (nz[y0:y1, x0:x1] - 0.5) * 0.9) < 1
    wl = abs(y - CY) / RY
    bi = 1 if wl > 0.74 else 3 if wl < 0.2 else int(rng.choice([0, 0, 4, 2]))
    T[y0:y1, x0:x1][sub] = 0; B[y0:y1, x0:x1][sub] = bi
    m = sub & (nz[y0:y1, x0:x1] > 0.55); T[y0:y1, x0:x1][m] = 1
    if r > 14 and rng.random() < 0.4: T[y0:y1, x0:x1][sub & (nz[y0:y1, x0:x1] < 0.2)] = 2
    if 0.2 <= wl <= 0.74 and r >= 13: pir.append((x, y, r))
# korsan adaları: orta enlemlerdeki büyükçe adalardan 6 tanesi (merkezleri düz çayır)
rng.shuffle(pir); pir = pir[:6]
for (x, y, r) in pir:
    m = (np.hypot(xx - x, yy - y) < r * 0.55) & (T != 4); T[m] = 0
# ---------- geniş maden bölgeleri ----------
wat = (T >= 4)
dist = bfs_dist(wat, 80)
mines = []
for msk in (oldLand & (B == 0), newLand & ((B == 0) | (B == 4))):
    sc = np.where(msk & (T != 4) & (np.hypot(xx - 589, yy - 484) > 90), dist, -1).astype(float)
    sc += noise(40) * 6
    y, x = np.unravel_index(np.argmax(sc), sc.shape)
    r = 26
    m = (np.hypot(xx - x, yy - y) + (noise(9) - 0.5) * 10 < r) & (T != 4) & (T != 6)
    T[m] = 3; B[m] = 0
    rid = m & (noise(7) > 0.68); T[rid] = 2
    mines.append((int(x), int(y), r))
# ---------- kutup buzulları ----------
for top in (True, False):
    band = (yy < 70 + noise(30) * 50) if top else (yy > H - 70 - noise(30) * 50)
    ice = band & (ell < 0.985) & (noise(10) > 0.25)
    T[ice] = 0; B[ice] = 1
# ---------- temizlik: dünyanın dışı, sığ kıyılar ----------
T[ell >= 1] = 4
land = (T != 4) & (T != 5) & (T != 6)
cs, lab = comps((T != 4))
for c in cs:
    if len(c) < 25:
        for y, x in c: T[y, x] = 4
land = (T < 4)
dd = bfs_dist(land, 3)
T[(T == 4) & (dd <= 1)] = 5
T[ell >= 1] = 4
B[(T >= 4) & (T != 6)] = np.where(B[(T >= 4) & (T != 6)] == 1, 1, 0)  # buzlu deniz kalır
B[ell >= 1] = 7
# korsan adası ve ada sınıfları
def enc(a):
    s = ''.join(map(str, a.flatten())); out = []; i = 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i] and j - i < 1295: j += 1
        out.append(s[i] + np.base_repr(j - i, 36).lower().rjust(2, '0')); i = j
    return ''.join(out)
rT, rB = enc(T), enc(B)
pirs = ','.join('[%d,%d,%d]' % (x, y, r) for x, y, r in pir)
mins = ','.join('[%d,%d,%d]' % m for m in mines)
strait = '[%d,%d,%d,%d,%d,%d]' % (SX0, SX1, SY0, SY1, BY0, BY1)
open(sys.argv[2], 'w').write(
    "/* Yuvarlak dünya haritası (%dx%d hücre): T arazi 0 çayır, 1 orman, 2 dağ, 3 çöl, 4 derin su, 5 sığ su, 6 nehir; "
    "B iklim 0 ılıman, 1 kar, 2 tayga, 3 tropik, 4 savan, 5 bataklık, 6 volkanik, 7 dünyanın dışı. tools/build_world.py ile üretildi. */\n"
    "'use strict';\nconst KITA_MASK = { w: %d, h: %d, ox: %d, oy: %d, pir: [%s], mines: [%s], strait: %s, rle: '%s', bio: '%s' };\n" % (W, H, W, H, OX, OY, pirs, mins, strait, rT, rB))
print('mines', mines, 'lost old land', lost, 'rivers', nr, 'islands', len(cent), 'pirates', len(pir), 'rle', len(rT), len(rB))
print({k: int((T == k).sum()) for k in range(7)}, {k: int((B == k).sum()) for k in range(8)})
if len(sys.argv) > 3:
    pal = np.array([[200, 190, 130], [110, 140, 80], [150, 130, 110], [230, 205, 140], [70, 110, 160], [130, 175, 200], [90, 150, 210]], np.uint8)
    img = pal[T].astype(int)
    tint = {1: (240, 244, 246), 2: (150, 160, 130), 3: (40, 120, 50), 4: (205, 180, 90), 5: (100, 110, 70), 6: (80, 60, 55)}
    for b, c in tint.items():
        m = (B == b) & (T < 4); img[m] = (img[m] + np.array(c)) // 2
    img[B == 7] = (40, 30, 25)
    for x, y, r in pir: img[int(y) - 3:int(y) + 3, int(x) - 3:int(x) + 3] = (0, 0, 0)
    Image.fromarray(img.astype(np.uint8)).save(sys.argv[3])
