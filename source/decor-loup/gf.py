import numpy as np,cv2
# Filtre guidé couleur, écrit en clair : sortie = a·base + b, localement (He et al.)
def gf(I,p,r,eps):
    B=lambda x:cv2.blur(x,(2*r+1,2*r+1))
    I=I.astype(np.float64);p=p.astype(np.float64);h,w,_=I.shape
    mI=B(I);mp=B(p);S=np.empty((h,w,3,3))
    for i in range(3):
        for j in range(3): S[...,i,j]=B(I[...,i]*I[...,j])-mI[...,i]*mI[...,j]+(eps if i==j else 0)
    q=np.empty_like(p);inv=np.linalg.inv(S)
    for c in range(3):
        cov=np.stack([B(I[...,i]*p[...,c])-mI[...,i]*mp[...,c] for i in range(3)],-1)
        a=np.einsum('hwij,hwj->hwi',inv,cov);b=mp[...,c]-(a*mI).sum(-1)
        q[...,c]=(B(a)*I).sum(-1)+B(b)
    return np.clip(q,0,1).astype(np.float32)
