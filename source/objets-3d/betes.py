# Les loups, le renard et le chien-loup du loup-garou, en pions : même corps que les autres rôles, tête ronde et lisse comme l'ours.
# styles.py les utilise pour les cartes (SANS_FOND=1). La tête de loup à facettes reste pour le menu et le dos des cartes.
import studio as A, personnages as P
from studio import *
def tourne(o,r):o.rotation_euler=r;return o
def cone(r,h,l,m,rot,plat=.6):   # touffe ou oreille : un cône aux bords doux, aplati d'avant en arrière
    n=len(O);lathe([(.001,-.04),(r*.8,-.03),(r,.03),(r*.86,h*.25),(r*.55,h*.6),(r*.2,h*.92),(.001,h)],(0,0,0),m,64,lambda x,y,z:(x,y*plat,z),sub=2);return group(rot,l,1,O[n:])
def oreille(s,m,dedans,h=.56,pliee=False):
    if pliee:n=len(O);sph(.2,(0,0,-.2),m,(.62,.5,1.45));return group((R(-6),s*R(-16),0),(s*.38,-.02,.24),1,O[n:])
    n=len(O);cone(.21,h,(0,0,0),m,(0,0,0),.5);cone(.125,h*.72,(0,-.075,.03),dedans,(0,0,0),.4);return group((R(6),s*R(17),0),(s*.25,.03,.25),1,O[n:])
# Tête centrée sur l'origine, tournée vers l'avant (-y).
def tete(c,clair,yeux,dedans='#c98a86',crocs=2,gueule=False,k=1,pos=(0,0,1.6),rot=(0,0,R(-24)),gros=1,mechant=1,nez='#0d0d10',touffes=True,c2=None,pliee=False,ferme=False,plus=None):
    n=len(O);m=A.mat(c,.45,0,.3);m2=A.mat(c2,.45,0,.3) if c2 else m;l=A.mat(clair,.5);d=A.mat(dedans,.5);noir=A.mat(nez,.15,0,.6);iv=A.IV()
    sph(.43,(0,.05,0),m,(1.06,.95,.96))
    oreille(-1,m,d,pliee=pliee);oreille(1,m2,d)
    if touffes:
        for s in(1,-1):
            for a,h,z,x in((104,.36,-.02,.36),(126,.4,-.14,.34),(150,.38,-.25,.24)):cone(.15,h,(s*x,-.02,z),m2 if s>0 else m,(0,s*R(a),0),.75)
    sph(.24,(0,-.3,-.1),l,(1.2,.9,.85))                                   # joues claires
    sph(.17,(0,-.56,-.08),l,(.95,1.6,.74));sph(.125,(0,-.48,.035),m,(.95,1.9,.7))   # museau
    sph(.08,(0,-.82,-.02),noir,(1.15,.8,.85))
    if gueule:sph(.12,(0,-.5,-.23),A.mat('#5a1420',.4),(1.05,1.7,.8));sph(.12,(0,-.48,-.34),l,(1.05,1.7,.4))
    for s in(1,-1)[:crocs]:cyl(.04,.2,(s*.095,-.66,-.235),iv,(pi,0,0),.0,r2=0)
    for s in(1,-1):
        y=s*.19
        if ferme:tube([(y-.07,-.375,.1),(y,-.4,.07),(y+.07,-.375,.1)],.018,noir);continue
        o=sph(.075*gros,(y,-.345,.1),noir,(1.25,.6,1 if gros>1 else .85));tourne(o,(0,s*R(-16*mechant),0))
        o=sph(.058*gros,(y,-.385,.1),A.mat(yeux,.15,0,.6,2.6 if gros==1 else .5),(1.25,.55,1 if gros>1 else .8));tourne(o,(0,s*R(-16*mechant),0))
        sph(.026*gros,(y-s*.005,-.385-.033*gros,.1),noir,(.75,.5,1.3))
        if mechant:o=sph(.1,(y,-.36,.185),m2 if s>0 else m,(1.35,.65,.42));tourne(o,(0,s*R(-22*mechant),0))
    if plus:plus()
    return group(rot,pos,k,O[n:])
def queue(c,bout,s=1):   # une queue touffue d'un seul tenant, le bout d'une autre couleur
    Q=[(.3,.08,.05),(.55,.15,.12),(.72,.38,.165),(.74,.66,.16),(.68,.9,.11),(.58,1.08,.02)]
    for P_,k in((Q[:4],c),(Q[3:],bout)):
        o=tube([(s*x,.14,z) for x,z,_ in P_],1,A.mat(k,.45,0,.3))
        for p,(_,_,r) in zip(o.data.splines[0].bezier_points,P_):p.radius=r*(1.02 if k==bout and P_[0] is Q[3] else 1)
def corps(c):return P.corps(c)
def loup():corps('#4a5a92');queue('#5b6da6','#cfd6ea');tete('#5b6da6','#cfd6ea','#ffb52e')
def noir():
    r=A.mat('#c22f35',.3);balafre=lambda:tube([(.1,-.33,.38),(.2,-.44,.14),(.27,-.4,-.08)],.022,A.mat('#ff3b30',.3,0,0,.8))
    corps('#1a1b24');tete('#20222e','#4a4d5e','#ff2a20',dedans='#5a1a20',mechant=1.4,plus=balafre)
    P.col('#a3202a',1.16,.25,.09)
def grand():
    b=A.IV();ro=A.mat('#e58aa0',.4)
    def bonnet():sph(.41,(0,.12,.36),b,(1.0,.9,.78));tor(.385,.06,(0,.06,.3),ro,(R(-14),0,0));sph(.1,(.0,.2,.72),ro)
    corps('#6a3324');tete('#7a3b2a','#d9b48c','#ffb52e',gueule=True,k=1.1,plus=bonnet)
    ext(rnd([(-.3,.18),(.3,.18),(.0,-.42)],.05),.07,(0,-.4,.98),b,.03,(R(74),0,0));P.col(b,1.17,.25,.07)
def louvoyant():
    def oeil():sph(.085,(0,-.36,.27),A.IV(),(.8,.55,1.25));sph(.05,(0,-.405,.27),A.mat('#ff3fa6',.1,0,1,2),(.8,.5,1.3))
    corps('#4a3a8a');tete('#6b55a5','#cfc2f0','#4ff0dc',dedans='#a03f9c',crocs=0,mechant=.8,plus=oeil)
    cyl(.2,.12,(0,-.72,.08),A.BR(),bev=.03);sph(.29,(0,-.72,.4),A.mat('#5fe6d8',.05,0,1,.7))
def louveteau():P.corps('#8a96be',0,0,.78);tete('#97a3c8','#f0f2fa','#7fd0ff',dedans='#f08aa4',crocs=0,k=.95,pos=(0,0,1.3),gros=1.65,mechant=0)
def hurleur():corps('#35508a');queue('#4a68a0','#b9c8ea',-1);tete('#4a68a0','#b9c8ea','#ffe08a',gueule=True,crocs=0,pos=(0,0,1.6),rot=(R(-46),0,R(-62)),ferme=True,mechant=0)
def blanc():corps('#dfe6f2');queue('#eef2fa','#9fd0f5');tete('#eef2fa','#ffffff','#2aa8ff',dedans='#8fb8e0');P.col('#8fc4ee',1.16,.24,.07)
def renard():corps('#b8531a');queue('#d2691e','#fff4e4');tete('#d2691e','#fff4e4','#ffd24a',dedans='#3a1a14',crocs=0,mechant=.7)
def chien():corps('#8a5a34');queue('#5a4a8a','#5a4a8a');tete('#c08a50','#f6e2c4','#ffc04a',c2='#5a4a8a',crocs=1,mechant=.35,pliee=True);P.col('#b3262d',1.16,.25,.07);cyl(.1,.04,(0,-.36,1.02),A.BR(),FX,.01)
BETES=dict(loup=(loup,P.L),noir=(noir,P.L),grand=(grand,P.L),louvoyant=(louvoyant,P.L),louveteau=(louveteau,P.L),hurleur=(hurleur,P.L),blanc=(blanc,P.S),renard=(renard,P.V),chien=(chien,P.V))
