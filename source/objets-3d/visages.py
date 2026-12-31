# La sorcière et la voyante du village, avec un visage simple : python visages.py 640 760 48 [noms]  -> out/plat/<nom>.png, puis source/decor-loup/7-appels.py (noms en « -visage » : l'appli garde les anciennes images).
# Mêmes pions que dans vie.py, avec les yeux et la bouche de rodeurs.py ; deux regards à elles, sérieux, qui se lisent de loin.
import rodeurs as R_, coiffes as C
from rodeurs import *
C.installer(); Z = 1.55
def tete(peau, cheveux):   # la tête, et des cheveux qui suivent le crâne
    crane(peau); n = len(O); P.cheveux(cheveux, 1); [group((0, 0, 0), (0, 0, -Z), 1, O[n:]), group((0, 0, 0), (0, .0, Z), 1.1, O[-1:])]
def visage(peau, iris, pente, ecart, haut, ouvert, cils):
    for s in (1, -1):
        oeil(s * ecart, haut, .105, ouvert, (-.25, 0), .062, iris, None, .0, .0, pente * s, z=Z); sourcil(s * (ecart + 1), haut + 17, .12, pente * s * 1.3, .012, .032, cils, z=Z)
def sorciere():   # le regard en coin sous le chapeau, le nez crochu, un rictus d'un seul côté
    p = '#a9c778'; P.corps('#4a3a78'); P.col('#5f8f3a'); tete(p, '#c2561f'); P.bord('#3b2f68', 1.8, .78, .37, pointe=.84); A.cyl(.39, .1, (0, 0, 1.88), m('#c2561f'), bev=.02)
    visage(p, '#4b2a6e', 14, 21, 0, .125, '#5a2a14'); k = len(O); q = tube([(0, -.38, Z + .02), (0, -.55, Z - .03), (0, -.62, Z - .15)], 1, m('#93b062')); [setattr(b, 'radius', e) for b, e in zip(q.data.splines[0].bezier_points, (.05, .07, .02))]
    bouche('coin', -33, 2, .12, .05, z=Z, r=.02)
def voyante():   # les yeux clairs, à demi fermés, très calme : elle a déjà tout vu
    p = '#c98a62'; P.corps('#7a3aa6'); P.col('#d9a55a'); tete(p, '#a03a8c'); tor(.43, .045, (0, .02, 1.79), m('#d9a55a'), (R(-12), 0, 0)); sph(.075, (0, -.43, 1.89), uni('#7ff0ff'))
    visage(p, '#2f8fb0', 2, 21, 1, .12, '#5c1f3a'); nez('#b97a54', .055, -12); bouche('trait', -31, 0, .085, .008, z=Z, r=.021)
J = {'sorciere-visage': N.tourne(dur(sorciere), -24), 'voyante-visage': N.tourne(dur(voyante), -24)}
T.JEUX['vie'].update({k: (f, None) for k, f in J.items()})
if __name__ == '__main__':
    import sys; w, h, sp = map(int, sys.argv[1:4])
    for s in sys.argv[4:] or J: V.rendre(s, w, h, sp)
