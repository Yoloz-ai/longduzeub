# Réunit les couches de rendre.py en deux images par tank (NOM-3d2.png et NOM-3d2-canon.png), 350 Ko au plus à elles deux.
#   python(de Blender) assembler.py RENDUS SORTIE [noms]    Affiche les mesures à recopier dans NEUFS (casse-boulons/dessin.js).
# Feuille : le corps en haut à gauche et, à sa droite, les poses de l'étendard ou du sac vocal ; puis 8 bas (4 par ligne), puis 4 têtes.
import json, os, sys
from images import *
R, J, *noms = sys.argv[1:]
U = dict(fournaise=20.6, givral=20.4, neant=20., crapule=18.8, bourrin=18.8)   # unités du jeu par unité Blender
LC = dict(fournaise=80, givral=84, neant=82, crapule=80, bourrin=78); AXE = dict(fournaise=-12, givral=-12, neant=-14, crapule=-10, bourrin=-10)
VIF = dict(fournaise=(1.25, 1.1), givral=(1.15, 1.08), neant=(1.35, 1.08), crapule=(1.08, 1.06), bourrin=(1.3, 1.08))
PLIE = [.298, .202, .101, 0, -.101, -.202, -.298, -.399]; PAS = 4*1.45/21
def redresser(a, k, ox):   # la caméra voit le sol un peu penché : chaque colonne glisse pour remettre le sol et la vitre droits
    h, w = a.shape[:2]; d = k*(np.arange(w)-ox); y = np.arange(h)[:, None] + d[None]; i = np.floor(y).astype(int); f = (y-i)[..., None].astype(np.float32); c = np.arange(w)[None]
    return a[np.clip(i, 0, h-1), c]*(1-f) + a[np.clip(i+1, 0, h-1), c]*f
def franc(a, n):   # plus clair, plus de contraste, un peu de netteté : le tank ne fait que 100 pixels sur la TV
    k, s = VIF[n]; c = depre(a)[..., :3]*k; g = c.mean(2, keepdims=True); c = np.clip(g+(c-g)*s, 0, 1); c = np.clip(c+.15*(c*c*(3-2*c)-c), 0, 1); p = pre(np.dstack([c, a[..., 3]]))
    f = sum(np.roll(np.roll(p, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1))/9; p[..., :3] = np.clip(p[..., :3]+.5*(p[..., :3]-f[..., :3])*(p[..., 3:] > .98), 0, a[..., 3:]); return p
def bord(a, r, sauf=None):   # un fin contour foncé, comme le reste du jeu ; sauf : là où le corps est déjà dessiné
    A = a[..., 3]; g = np.zeros_like(A); k = int(np.ceil(r))+1; P = np.pad(A, k); h, w = A.shape
    for dy in range(-k, k+1):
        for dx in range(-k, k+1):
            p = np.clip(r+.5-np.hypot(dx, dy), 0, 1)
            if p: g = np.maximum(g, p*P[k+dy:k+dy+h, k+dx:k+dx+w])
    if sauf is not None: g = g*(1-sauf)
    b = a.copy(); r_ = g*(1-A); b[..., :3] += r_[..., None]*np.array([27, 24, 56])/255; b[..., 3] += r_; return b
def boite(L): a = np.max([v[..., 3] for v in L], 0) > .02; y = np.where(a.any(1))[0]; x = np.where(a.any(0))[0]; return max(0, x[0]-1), x[-1]+2, max(0, y[0]-1), y[-1]+2
def faire(n, pu, cache={}):   # pu : pixels par unité Blender
    D = f'{R}/{n}/'; c = json.load(open(D+'cadre.json')); o, ux, uz, uy = c['origine'], c['x'], c['z'], c['y']; k = (ux[1]-o[1])/(ux[0]-o[0]); e = pu/(ux[0]-o[0])
    def une(f, t=e):
        if (n, f) not in cache: cache[n, f] = redresser(pre(lire(D+f+'.png')), k, o[0])
        a = cache[n, f]; return franc(reduire(a, round(a.shape[1]*t), round(a.shape[0]*t)), n)
    def pt(x, y, z): a, b = [o[i]+x*(ux[i]-o[i])+y*(uy[i]-o[i])+z*(uz[i]-o[i]) for i in (0, 1)]; return a*e, (b-k*(a-o[0]))*e
    ep = 2.3*pu/80; serie = lambda p, m: [une(p % i) for i in range(m) if os.path.exists(D+p % i+'.png')]
    brut = une('corps'); C = bord(brut, ep); plein = (brut[..., 3] > .5)*1.
    bas = [bord(a, ep) for a in serie('bas-%d', 8)]; tete = [bord(a, ep) for a in serie('tete-%d', 4)]; anim = [bord(a, ep, plein if n == 'bourrin' else None) for a in serie('anim-%02d', 16)]
    x0, x1, y0, y1 = boite([C]+anim); bb = boite(bas); bt = boite(tete) if tete else None; X0 = min(x0, bb[0], bt[0] if bt else x0); X1 = max(x1, bb[1], bt[1] if bt else x1); l = X1-X0; h = [y1-y0, bb[3]-bb[2]] + ([bt[3]-bt[2]] if bt else [])
    js = dict(cel=[l]+h); F = np.zeros((h[0]+2*h[1]+(h[2] if bt else 0), 4*l, 4), np.float32); F[:h[0], :l] = C[y0:y1, X0:X1]
    if anim:
        a0, a1, b0, b1 = boite(anim); la, ha = a1-a0, b1-b0; par = 3*l//la; assert ha*-(-len(anim)//par) <= h[0], (n, 'étendard ou sac trop grand')
        for i, a in enumerate(anim): F[i//par*ha:(i//par+1)*ha, l+i%par*la:l+(i%par+1)*la] = a[b0:b1, a0:a1]
        js['anim'] = [len(anim), par, a0-X0, b0-y0, la, ha]
    for i, a in enumerate(bas): y = h[0]+i//4*h[1]; F[y:y+h[1], i%4*l:(i%4+1)*l] = a[bb[2]:bb[3], X0:X1]
    for i, a in enumerate(tete): y = h[0]+2*h[1]; F[y:, i*l:(i+1)*l] = a[bt[2]:bt[3], X0:X1]
    f = f'{J}/{n}-3d2.png'; palette(f, depre(F), trame=.35); u = U[n]; q = lambda v: round(float(v), 1)
    v = c['vitre']; A = pt(v[0], v[4], v[3]); B = pt(v[1], v[4], v[2]); s = np.where((bas[3][..., 3] > .5).any(1))[0][-1]-round(ep)
    js.update(corps=[q(l/pu*u), q(pt(0, 0, 0)[0]-X0)], bas=[bb[2]-y0]+([bt[2]-y0] if bt else []), sol=s-y0, vitre=[q(A[0]-X0), q(A[1]-y0), q(B[0]-A[0]), q(B[1]-A[1])])
    t = e*1.15; a = bord(une('canon', t), ep*.95); x0, x1, y0, y1 = boite([a]); g = f'{J}/{n}-3d2-canon.png'; palette(g, depre(a[y0:y1, x0:x1]), trame=.35); p = c['pivot']
    js.update(canon=[LC[n], q(p[0]*t-x0), q((p[1]-k*(p[0]-o[0]))*t-y0)], axe=AXE[n])
    if n in ('bourrin', 'givral', 'fournaise'): js['pas'] = round(PAS*u, 2)
    if n == 'crapule': js['plie'] = [q(z*u) for z in PLIE]
    return [os.path.getsize(f), os.path.getsize(g)], {k: [int(i) if isinstance(i, np.integer) else i for i in w] if isinstance(w, list) else int(w) if isinstance(w, np.integer) else w for k, w in js.items()}, F.shape
for n in noms or list(U):
    pu = 92
    while True:
        t, js, s = faire(n, pu)
        if sum(t) < 3.5e5: break
        pu = int(pu*max(.88, (3.45e5/sum(t))**.55))
    print('NEUF', n, json.dumps(js), '#', pu, s, t, flush=True)
