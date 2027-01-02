# Petits outils d'image avec le Python de Blender : lire, réduire, écrire en PNG à palette.
import OpenImageIO as oiio, numpy as np, zlib, struct, sys
def lire(f):
    i = oiio.ImageInput.open(f); s = i.spec(); a = i.read_image(oiio.FLOAT).reshape(s.height, s.width, s.nchannels); i.close()
    if a.shape[2] == 3: a = np.dstack([a, np.ones(a.shape[:2], np.float32)])
    return a
def reduire(a, l, h):   # a en alpha multiplié
    b = oiio.ImageBuf(np.ascontiguousarray(a.astype(np.float32))); r = oiio.ImageBufAlgo.resize(b, filtername='lanczos3', filterwidth=0, roi=oiio.ROI(0, l, 0, h, 0, 1, 0, a.shape[2])); return np.clip(r.get_pixels(oiio.FLOAT), 0, 1)
def pre(a): b = a.copy(); b[..., :3] *= a[..., 3:]; return b
def depre(a): b = a.copy(); b[..., :3] = np.where(a[..., 3:] > 1e-3, a[..., :3] / np.maximum(a[..., 3:], 1e-3), 0); return np.clip(b, 0, 1)
def _bloc(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
def _filtrer(q, bpp):
    q = q.astype(np.int16); h, w = q.shape; g = np.zeros_like(q); g[:, bpp:] = q[:, :-bpp]; u = np.zeros_like(q); u[1:] = q[:-1]; ug = np.zeros_like(q); ug[1:, bpp:] = q[:-1, :-bpp]
    p = g + u - ug; pa, pb, pc = abs(p-g), abs(p-u), abs(p-ug); pae = np.where((pa <= pb) & (pa <= pc), g, np.where(pb <= pc, u, ug))
    c = np.stack([(q - v) & 255 for v in (0*q, g, u, (g+u) >> 1, pae)]).astype(np.uint8); k = np.where(c > 127, 256 - c.astype(int), c).sum(2).argmin(0); return b''.join(bytes([k[y]]) + c[k[y], y].tobytes() for y in range(h))
def png(f, a):   # vraies couleurs
    q = (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8); h, w, c = q.shape; q[q[..., -1] == 0] = 0
    open(f, 'wb').write(b'\x89PNG\r\n\x1a\n' + _bloc(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, {3: 2, 4: 6}[c], 0, 0, 0)) + _bloc(b'IDAT', zlib.compress(_filtrer(q.reshape(h, -1), c), 9)) + _bloc(b'IEND', b''))
def palette(f, a, n=256, trame=.6, tours=14):   # 256 couleurs avec transparence, tramage léger
    h, w, _ = a.shape; q = (np.clip(a, 0, 1) * 255).astype(np.float32); q[q[..., 3] < 2] = 0; P = q.copy(); P[..., :3] *= q[..., 3:] / 255; P = P.reshape(-1, 4); vis = P[P[:, 3] > 0]; al = np.random.default_rng(1); E = vis[al.choice(len(vis), min(60000, len(vis)), False)]
    boites = [E]
    while len(boites) < n - 1:
        k = max(range(len(boites)), key=lambda i: (np.ptp(boites[i], 0).max() * len(boites[i]) ** .35) if len(boites[i]) > 1 else 0); b = boites.pop(k); d = np.ptp(b, 0).argmax(); b = b[b[:, d].argsort()]; m = len(b) // 2; boites += [b[:m], b[m:]]
    C = np.array([b.mean(0) for b in boites])
    def proche(X):
        r = np.empty(len(X), np.int64); cc = (C**2).sum(1)
        for i in range(0, len(X), 40000): r[i:i+40000] = (cc - 2 * X[i:i+40000] @ C.T).argmin(1)
        return r
    for _ in range(tours):
        k = proche(E); s = np.zeros_like(C); np.add.at(s, k, E); c = np.bincount(k, minlength=len(C)); C = np.where(c[:, None] > 0, s / np.maximum(c, 1)[:, None], C)
    B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; T = np.tile(B, (h // 4 + 1, w // 4 + 1))[:h, :w].reshape(-1, 1) * 9 * trame; X = P + T * (P[:, 3:] > 250) * np.array([1, 1, 1, 0]); k = proche(X) + 1; k[P[:, 3] == 0] = 0
    C = np.vstack([[0, 0, 0, 0], C]); C[1:, :3] = C[1:, :3] / np.maximum(C[1:, 3:], 1) * 255; C = np.clip(C + .5, 0, 255).astype(np.uint8); o = np.argsort(C[:, 3], kind='stable'); inv = np.argsort(o); C = C[o]; k = inv[k].astype(np.uint8).reshape(h, w)
    L = b''.join(b'\0' + k[y].tobytes() for y in range(h)); L2 = _filtrer(k, 1); d = min((zlib.compress(L, 9), zlib.compress(L2, 9)), key=len)
    open(f, 'wb').write(b'\x89PNG\r\n\x1a\n' + _bloc(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 3, 0, 0, 0)) + _bloc(b'PLTE', C[:, :3].tobytes()) + _bloc(b'tRNS', C[:, 3].tobytes()) + _bloc(b'IDAT', d) + _bloc(b'IEND', b''))
def jpg(f, a, q=86):
    s = oiio.ImageSpec(a.shape[1], a.shape[0], 3, oiio.UINT8); s.attribute('Compression', 'jpeg:%d' % q); o = oiio.ImageOutput.create(f); o.open(f, s); o.write_image((np.clip(a[..., :3], 0, 1) * 255 + .5).astype(np.uint8).copy()); o.close()
