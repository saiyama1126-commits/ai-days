"""立ち絵：レン，ミオ，ヒナ x 通常・笑顔・迷い．原点は両目の中間，両目の間隔=100"""
import skia, math, random, sys
import numpy as np
K=1.5; W,H=760,1330; OX,OY=380,246
LINE='#36272f'
def C(h,a=1.0): h=h.lstrip('#'); return skia.Color(int(h[:2],16),int(h[2:4],16),int(h[4:6],16),int(a*255))
def cr(pts,n=12,closed=False):
    P=[np.array(p,float) for p in pts]
    if len(P)<3 and not closed: return [P[0]+(P[-1]-P[0])*t/n for t in range(n+1)]
    Q=[P[-1]]+P+[P[0],P[1]] if closed else [2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(n):
            t=k/n; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: o.append(P[-1])
    return o
def path(pts,close=True):
    p=skia.Path(); p.moveTo(*map(float,pts[0])); [p.lineTo(*map(float,q)) for q in pts[1:]]; close and p.close(); return p
def segs(*S):
    o=[]
    for s in S: q=cr(s) if len(s)>2 else [np.array(x,float) for x in s]; o+=q if not o else q[1:]
    return o
class Cv:
    def __init__(s,c): s.c=c
    def fill(s,p,col,a=1,blur=0,clip=None,grad=None):
        if isinstance(p,list): p=path(p)
        q=skia.Paint(AntiAlias=True,Color=C(col,a) if col else 0xff000000)
        if grad: (x0,y0),(x1,y1),cs=grad; q.setShader(skia.GradientShader.MakeLinear([skia.Point(x0,y0),skia.Point(x1,y1)],[C(*c) if isinstance(c,tuple) else C(c) for c in cs]))
        if blur: q.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,blur))
        if clip is not None: s.c.save(); s.c.clipPath(path(clip) if isinstance(clip,list) else clip,True)
        s.c.drawPath(p,q)
        if clip is not None: s.c.restore()
    def stroke(s,p,w=2.4,col=LINE,a=1,close=False):
        w*=.84
        if isinstance(p,list): p=path(p,close)
        s.c.drawPath(p,skia.Paint(AntiAlias=True,Color=C(col,a),Style=skia.Paint.kStroke_Style,StrokeWidth=w,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join))
    def ink(s,pts,w=3,col=LINE,a=1,t0=.0,t1=.0,peak=.4,raw=False,clip=None):
        """tapered pen line"""
        P=pts if raw else cr(pts); n=len(P); L=[];R=[]
        for i,p in enumerate(P):
            t=i/(n-1); d=P[min(i+1,n-1)]-P[max(i-1,0)]; l=math.hypot(*d) or 1; nn=np.array([-d[1],d[0]])/l
            f=t0+(1-t0)*math.sin(min(1,t/peak)*math.pi/2) if t<peak else t1+(1-t1)*math.cos((t-peak)/(1-peak)*math.pi/2); L.append(p+nn*w*f/2); R.append(p-nn*w*f/2)
        s.fill(L+R[::-1],col,a,clip=clip)
def mixc(a,b,t): a,b=a.lstrip('#'),b.lstrip('#'); return '#'+''.join('%02x'%round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t) for i in(0,2,4))
class Sheet:
    def __init__(s,guides): 
        s.g=np.array([s.res(cr(g,10)) for g in guides]); s.n=len(guides)
    @staticmethod
    def res(P,n=41):
        P=np.array(P); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; t=np.linspace(0,d[-1],n); return np.stack([np.interp(t,d,P[:,k]) for k in(0,1)],1)
    def at(s,u,t):
        u=min(max(u,0),1)*(s.n-1); i=min(int(u),s.n-2); f=u-i; 
        if s.n>2: f=f*f*(3-2*f)*.35+f*.65
        q=t*40; j=min(int(q),39); e=q-j; G=s.g; A=G[i,j]*(1-e)+G[i,j+1]*e; B=G[i+1,j]*(1-e)+G[i+1,j+1]*e; return A*(1-f)+B*f
def hair(c,sh,n,pal,rnd,ov=.55,cut=.62,lenj=.12,hl=(.3,.4),hla=.55,strands=2,lw=2.3,order=None,shade=.0,sharp=1.0,edge=True,flick=0):
    base,dark,light,glow=pal; 
    for j in (order or range(n)):
        uc=(j+.5)/n; hw=(.5+ov*.5)/n*rnd.uniform(.85,1.2); ln=1-lenj*rnd.random(); fl=rnd.uniform(-1,1)*flick
        def e(sd,t):
            f=1 if t<cut else (1-((t-cut)/(1-cut))**1.5)**sharp; p=sh.at(uc+sd*hw*f,t*ln); return p+np.array([fl*max(0,t-cut)**1.5*60,0])
        ts=np.linspace(0,1,34); L=[e(-1,t) for t in ts]; R=[e(1,t) for t in ts]; poly=L+R[::-1]
        b=mixc(base,dark,min(1,shade+rnd.uniform(0,.12))); c.fill(poly,None,grad=((0,-205),(20,120),[mixc(b,light,.30*(1-shade)),mixc(b,light,.05),b,mixc(b,dark,.55)])); 
        M=[e(.25,t) for t in ts]; c.fill(M+R[::-1],mixc(b,dark,.6),.42)
        T=[e(-.2,t) for t in ts[20:]]; pass
        if hl:
            for k in range(3):
                v=rnd.uniform(-.85,.6); a,z=hl[0]+rnd.uniform(-.03,.03),hl[1]+rnd.uniform(-.05,.05); c.ink([e(v,a+(z-a)*q/6) for q in range(7)],rnd.uniform(1.5,4.2),light,hla*rnd.uniform(.5,1),peak=.5,raw=True,clip=poly)
        for k in range(strands):
            v=rnd.uniform(-.8,.8); a=rnd.uniform(.0,.4); z=rnd.uniform(.75,1); c.ink([e(v,a+(z-a)*q/14) for q in range(15)],rnd.uniform(.9,1.8),mixc(dark,LINE,.3),.75,raw=True,peak=.6)
        if edge: c.ink([e(1,t) for t in ts],lw*rnd.uniform(.75,1.1),LINE,.95,t0=.15,t1=.5,raw=True,peak=.7); c.ink([e(-1,t) for t in ts],lw*rnd.uniform(.55,.9),LINE,.9,t0=.1,t1=.5,raw=True,peak=.75)
P={'mio':dict(hair=('#6a4c45','#3d2b2d','#a97d69','#f3c6a0'),iris=('#3a2622','#a5714c')),
   'hina':dict(hair=('#4f3d40','#2c2229','#87696a','#f0c3a4'),iris=('#332530','#8a6355')),
   'ren':dict(hair=('#3a3740','#1e1c25','#6d6a78','#e6c9b4'),iris=('#2a2329','#7d6152'))}
SK,SS,SD='#fbd9c1','#e9ac90','#cf8a72'
def eye(c,x,y,w,h,side,ex,ir,boy,near):
    """side -1: left eye on screen.  w: half width"""
    X=lambda a:x+a*w
    if ex=='smile' :
        q=cr([(X(-1),y+h*.28),(X(-.55),y-h*.28),(X(0),y-h*.45),(X(.55),y-h*.26),(X(1),y+h*.3)]); c.ink(q,5.2 if not boy else 4.4,LINE,t0=.35,t1=.35,raw=True,peak=.5)
        o=side; c.ink([(X(o*.9),y+h*.18),(X(o*1.25),y+h*.02)],2.6,LINE,t0=.9); 
        c.ink([(X(-.6),y-h*.85),(X(.05),y-h*1.0),(X(.7),y-h*.8)],1.4,SD,.9); return
    o=side # outer side
    top=.84 if ex=='worry' else 1.0
    up=cr([(X(-o*1.0),y+h*.28),(X(-o*.72),y-h*.5*top),(X(-o*.1),y-h*.98*top),(X(o*.55),y-h*.78*top),(X(o*1.0),y-h*.02)]); lo=cr([(X(o*1.0),y-h*.02),(X(o*.72),y+h*.62),(X(o*.1),y+h*.98),(X(-o*.55),y+h*.86),(X(-o*1.0),y+h*.28)]); w_=up+lo[1:]
    c.fill(w_,'#fdfaf7'); cp=w_
    ix=x+(-.06 if ex!='worry' else -.26)*w; rx=w*(.60 if not boy else .5); ry=h*1.04
    oval=skia.Path(); oval.addOval(skia.Rect.MakeLTRB(ix-rx,y-ry*.98,ix+rx,y+ry*.94))
    c.fill(oval,None,clip=cp,grad=((ix,y-ry),(ix,y+ry),[ir[0],mixc(ir[0],ir[1],.55),ir[1],mixc(ir[1],'#f2c08f',.35)]))
    c.c.save(); c.c.clipPath(path(cp),True); c.stroke(oval,1.7,ir[0]); 
    pu=skia.Path(); pu.addOval(skia.Rect.MakeLTRB(ix-rx*.43,y-ry*.36,ix+rx*.43,y+ry*.36)); c.fill(pu,'#1c1318')
    c.ink([(ix-rx*.62,y+ry*.45),(ix,y+ry*.72),(ix+rx*.62,y+ry*.42)],3.2,'#e0a982',.75)
    c.fill([q+np.array([0,h*.30]) for q in up]+[np.array([X(1.3),y-h*1.8]),np.array([X(-1.3),y-h*1.8])] if o>0 else [q+np.array([0,h*.30]) for q in up]+[np.array([X(-1.3),y-h*1.8]),np.array([X(1.3),y-h*1.8])],'#4b3342',.38)
    g=skia.Path(); g.addOval(skia.Rect.MakeXYWH(ix-rx*.62,y-ry*.62,rx*.56,ry*.46)); c.fill(g,'#ffffff'); g=skia.Path(); g.addOval(skia.Rect.MakeXYWH(ix+rx*.26,y+ry*.16,rx*.26,ry*.2)); c.fill(g,'#ffffff',.85)
    c.c.restore()
    # upper lash as a solid shape
    th=(5.4 if not boy else 4.3)
    U=[p+np.array([0,-th*(.35+.75*math.sin(min(1,i/len(up)*1.15)*math.pi*.62)) if o>0 or True else 0]) for i,p in enumerate(up)]
    c.fill(up+U[::-1],LINE); e=up[-1]
    if not boy:
        c.fill([up[-5],e+np.array([o*6.5,-4.5]),e+np.array([o*.5,3.5])],LINE); c.fill([up[-9]+np.array([0,-2]),up[-9]+np.array([o*7.5,-9]),up[-7]+np.array([0,0])],LINE)
    else: c.fill([up[-6],e+np.array([o*4,1]),e+np.array([-o*1,3])],LINE)
    c.ink([lo[5],lo[14],lo[24],lo[34]],1.9,'#5b3a3e',.9); 
    c.ink([(X(-o*.7),y-h*1.18*top),(X(0),y-h*1.45*top),(X(o*.85),y-h*.98*top)],1.5,'#8a5548',.9)
def head(c,who,ex,rnd):
    p=P[who]; boy=who=='ren'; jd=11 if boy else 0
    jaw=segs([(-76,-60),(-79,-25),(-76,8),(-73,34),(-64,60),(-50,79+jd*.3),(-28,98+jd*.7),(-8,113+jd),(8,121+jd),(24,119+jd),(46,104+jd*.9),(72,84+jd*.8),(92,54+jd*.4),(104,10),(110,-60)],[(110,-60),(60,-150),(-40,-140),(-76,-60)])
    def ear():
        q=cr([(98,2),(106,-16),(122,-20),(132,-4),(130,20),(120,42),(107,56),(97,46)],closed=True); c.fill(q,SK); c.stroke(q,2.3,close=True); c.ink([(106,2),(114,-9),(124,-2),(122,14),(113,28)],2,'#a8624f'); c.fill(cr([(107,6),(115,-1),(119,10),(112,24),(106,30)],closed=True),SS,.9)
    return jaw,ear
def face(c,who,ex,jaw,bangs_shadow):
    p=P[who]; boy=who=='ren'; jd=8 if boy else 0
    c.fill(jaw,SK); c.fill(cr([(60,126),(92,90),(106,30),(112,-60),(130,-60),(130,150)],closed=True),SS,.75,clip=jaw); c.fill([(-90,70),(-50,92),(-10,122),(30,135),(60,120),(60,160),(-90,160)],SS,.0,clip=jaw)
    c.fill(bangs_shadow,SS,.7,clip=jaw)
    for x,y,r in((-52,40,17),(66,38,21)):
        o=skia.Path(); o.addOval(skia.Rect.MakeXYWH(x-r,y-r*.5,2*r,r)); c.fill(o,'#f08f7c',.5 if ex=='smile' else .3,blur=7,clip=jaw)
        if not boy:
            for k in(-1,0,1): c.ink([(x+k*8+2,y-5),(x+k*8-2,y+5)],1.7,'#dd7565',.75,t0=.4,t1=.4)
    c.stroke(jaw[:len(jaw)-36],2.5)
    dy=4 if boy else 0
    eye(c,-50,0,22.5 if not boy else 20,18 if not boy else 11.5,-1,ex,p['iris'],boy,False); eye(c,50,0,27 if not boy else 24.5,19 if not boy else 12.5,1,ex,p['iris'],boy,True)
    bw=4.2 if not boy else 6.4; bc=mixc(p['hair'][1],LINE,.3); by=0 if not boy else 7
    L,Rr={'normal':([(-76,-32),(-58,-43),(-34,-38)],[(18,-38),(46,-46),(80,-31)]),'smile':([(-76,-36),(-56,-49),(-34,-42)],[(18,-43),(46,-52),(80,-36)]),'worry':([(-76,-27),(-56,-38),(-35,-45)],[(18,-46),(46,-40),(79,-25)])}[ex]
    for b in(L,Rr): c.ink([(x,y+by) for x,y in b],bw,bc,t0=.45,peak=.35)
    # nose
    c.ink([(-15,36+dy),(-20,44+dy),(-13,47+dy)],2.2,'#a8604f',t0=.3,t1=.3); c.fill([(-18,26+dy),(-22,36+dy),(-17,40+dy)],'#fff3e6',.95)
    my=78 if not boy else 86
    if ex=='smile':
        m=segs([(-20,my-8),(4,my-3),(36,my-9)],[(36,my-9),(28,my+13),(9,my+20),(-9,my+13),(-20,my-8)]); c.fill(m,'#a3464b'); c.fill(cr([(-8,my+14),(8,my+5),(26,my+13),(9,my+23)],closed=True),'#ee9488',clip=m); c.fill(segs([(-18,my-8),(4,my-3),(34,my-9)],[(34,my-9),(31,my-2),(5,my+3),(-15,my-2),(-18,my-8)]),'#ffffff',clip=m); c.stroke(m,2.1,'#5c2b33',close=True); c.ink([(-25,my-10),(-20,my-8)],2.4,'#5c2b33',t0=.6,t1=1); c.ink([(36,my-9),(41,my-12)],2.4,'#5c2b33',t0=1,t1=.5)
    elif ex=='worry':
        c.ink([(-10,my+1),(0,my-4),(10,my-2),(22,my+1)],3,'#6b343a',t0=.3,t1=.4)
    elif boy: c.ink([(-13,my-1),(4,my+2),(20,my-1),(27,my-5)],3,'#6b343a',t0=.3,t1=.4)
    else:
        m=segs([(-13,my-3),(6,my),(27,my-5)],[(27,my-5),(14,my+5),(2,my+6),(-13,my-3)]); c.fill(m,'#d9776e'); c.ink([(-15,my-3),(6,my),(29,my-7)],2.7,'#5c2b33',t0=.4,t1=.4)
    c.ink([(0,my+(13 if ex!='smile' else 27)),(7,my+(15 if ex!='smile' else 29)),(14,my+(13 if ex!='smile' else 27))],2,SD,.8)
def D(cx,cy,rx,ry,a0,a1,tail=(),n=5):
    """points on the skull dome, angles in degrees (90=top, 180=left, 0=right), then a hanging tail"""
    return [(cx+rx*math.cos(math.radians(a0+(a1-a0)*k/(n-1))),cy-ry*math.sin(math.radians(a0+(a1-a0)*k/(n-1)))) for k in range(n)]+list(tail)
def cap(c,cx,cy,rx,ry,col,yb):
    c.fill(D(cx,cy,rx,ry,0,180,n=40)+[(cx-rx,yb),(cx+rx,yb)],col)
def sheen(c,cx,cy,rx,ry,a0,a1,k,pal,rnd,n=16,w=7,a=.5):
    """broken highlight ring following the dome: fine strokes of uneven length, in small groups"""
    q=0; t=a0; d=(a1-a0)/(n*2.6)
    while t<a1:
        e=math.sin((t-a0)/(a1-a0)*math.pi); r0=k+.02+rnd.uniform(-.012,.02); r1=r0-(.05+.15*e*rnd.random()); P=[]
        for u in(0,.5,1):
            m=math.radians(t); R_=r0+(r1-r0)*u; P.append((cx+rx*R_*math.cos(m),cy-ry*R_*math.sin(m)))
        c.ink(P,(1.6+2.2*rnd.random())*w/6,mixc(pal[2],pal[3],.35),a*(.55+.45*e),peak=.35); t+=d*(rnd.uniform(.7,1.3) if rnd.random()<.78 else 3.4)
def hair_mio(c,stage,rnd):
    pal=P['mio']['hair']; G=(12,-40,172,172)
    if stage=='back':
        cap(c,12,-40,160,150,mixc(pal[1],LINE,.2),70)
        s=Sheet([D(12,-40,150,150,60,0,[(160,20),(146,74),(112,112)]),D(12,-40,172,160,62,0,[(188,22),(180,80),(150,116)]),D(12,-40,186,164,64,0,[(206,24),(212,78),(190,116)])]); hair(c,s,5,pal,rnd,hl=None,order=[4,3,2,1,0],lenj=.18,flick=.9)
        s=Sheet([[(-60,-60),(-128,0),(-146,60),(-168,124)],[(-40,-60),(-100,0),(-108,60),(-112,128)],[(-20,-60),(-70,0),(-76,60),(-74,118)]]); hair(c,s,5,pal,rnd,hl=None,shade=.45,lenj=.14,flick=.5)
        s=Sheet([[(30,-60),(74,20),(80,70),(58,116)],[(60,-60),(104,20),(112,70),(94,122)],[(90,-80),(134,10),(142,70),(130,122)]]); hair(c,s,5,pal,rnd,hl=None,shade=.5,lenj=.12,flick=.4)
    if stage=='front':
        q=D(12,-40,178,176,0,180,n=40); c.fill(D(12,-40,178,176,38,142,n=30),mixc(pal[0],pal[2],.25)); c.stroke(D(12,-40,178,176,36,144,n=30),2.6)
        s=Sheet([[(32,-210),(40,-140),(66,-92),(86,-50),(94,-12),(104,14)],[(34,-210),(74,-166),(106,-106),(118,-56),(122,-24),(128,2)],D(12,-40,150,172,82,8,[(160,4),(146,50)],6),D(12,-40,175,175,82,4,[(186,10),(184,54),(158,98)],6)]); hair(c,s,5,pal,rnd,hl=None,order=[4,3,2,1,0],lenj=.08,cut=.62,flick=.3)
        s=Sheet([D(12,-40,184,175,84,178,[(-186,30),(-194,70),(-216,106)],6),D(12,-40,158,172,84,178,[(-154,30),(-156,80),(-170,126)],6),D(12,-40,118,166,84,178,[(-108,20),(-106,70),(-118,122)],6),D(12,-40,96,156,84,178,[(-84,4),(-80,44),(-88,90)],6)]); hair(c,s,6,pal,rnd,hl=None,lenj=.1,flick=.6)
        s=Sheet([[(26,-210),(-44,-168),(-80,-104),(-90,-44),(-84,8)],[(28,-210),(-18,-158),(-50,-96),(-62,-44),(-62,-4)],[(29,-210),(2,-152),(-20,-96),(-30,-48),(-32,-6)],[(31,-210),(18,-150),(8,-98),(0,-52),(-8,-8)],[(32,-210),(32,-150),(30,-106),(24,-62),(12,-18)]]); hair(c,s,6,pal,rnd,hl=None,lenj=.14,cut=.4)
        sheen(c,*G,106,160,.78,pal,rnd,15,7,.7); sheen(c,*G,26,58,.84,pal,rnd,8,6,.45)
        c.ink([(38,-140),(68,-90),(86,-34),(86,20),(74,66)],5,pal[1],t0=.2); c.ink([(40,-138),(74,-86),(92,-34),(91,12)],3.4,pal[0],t0=.2)
def hair_hina(c,stage,rnd):
    pal=P['hina']['hair']; G=(14,-50,142,152)
    if stage=='back':
        s=Sheet([[(118,-150),(176,-196),(232,-140),(238,-40),(236,60),(262,150),(246,226)],[(116,-144),(168,-172),(206,-110),(208,-10),(210,90),(222,180),(196,262)],[(114,-136),(156,-140),(176,-70),(178,30),(178,120),(182,190),(160,240)],[(112,-128),(142,-112),(150,-40),(150,50),(146,120),(146,160),(128,196)]]); hair(c,s,7,pal,rnd,hl=(.16,.25),hla=.6,lenj=.18,flick=1.2,order=[0,6,1,5,2,4,3],cut=.5)
        cap(c,14,-50,134,146,mixc(pal[1],LINE,.15),0); c.fill(cr([(-70,-40),(20,60),(104,62),(140,0),(130,-80)],closed=True),mixc(pal[1],LINE,.15))
    if stage=='front':
        c.fill(D(14,-50,139,157,30,150,n=30),mixc(pal[0],pal[2],.25)); c.stroke(D(14,-50,139,157,36,146,n=30),2.6)
        s=Sheet([D(14,-50,142,152,150,42,(),7)+[(120,-142)],[(-64,-130),(-20,-166),(40,-178),(88,-166),(120,-140)],[(0,-110),(50,-138),(92,-148),(120,-137)],[(56,-84),(88,-110),(110,-126),(121,-134)],[(90,-46),(112,-80),(122,-104),(122,-130)],[(104,-10),(134,-46),(140,-90),(124,-127)],[(126,26),(156,-20),(154,-84),(126,-124)]]); hair(c,s,8,pal,rnd,hl=None,lenj=0,cut=.95,lw=1.8,ov=1.0,strands=2)
        s=Sheet([D(14,-50,142,152,88,182,[(-122,10),(-118,54),(-130,104)],6),D(14,-50,118,148,88,182,[(-98,14),(-94,60),(-104,112)],6),D(14,-50,98,140,88,182,[(-82,0),(-80,34),(-84,72)],6)]); hair(c,s,4,pal,rnd,hl=None,lenj=.12,flick=.5)
        s=Sheet([[(44,-201),(-30,-170),(-66,-108),(-82,-44),(-78,4)],[(46,-202),(-8,-160),(-38,-100),(-54,-44),(-56,-6)],[(48,-202),(14,-156),(-8,-100),(-18,-50),(-22,-6)],[(50,-202),(38,-156),(26,-104),(20,-56),(10,-12)],[(52,-202),(62,-160),(66,-108),(60,-62),(42,-18)],[(54,-201),(82,-164),(96,-112),(94,-60),(80,-16)]]); hair(c,s,7,pal,rnd,hl=None,lenj=.18,cut=.4)
        s=Sheet([[(74,-180),(104,-130),(102,-50),(92,20),(98,92)],[(78,-180),(118,-130),(118,-50),(106,20),(106,72)]]); hair(c,s,2,pal,rnd,hl=None,lenj=.1,cut=.4)
        sheen(c,*G,70,152,.78,pal,rnd,18,6.5,.65)
        q=cr([(106,-170),(124,-176),(142,-162),(140,-142),(148,-126),(132,-110),(116,-116),(110,-134),(100,-152)],closed=True); c.fill(q,'#a9bfe4'); c.fill(cr([(124,-174),(142,-162),(140,-142),(148,-126),(132,-110),(126,-142)],closed=True),'#7f98c9',.8); c.stroke(q,2.2,close=True)
        for a in([(114,-168),(120,-150),(114,-134)],[(126,-172),(132,-148),(126,-120)],[(136,-160),(132,-144),(138,-126)]): c.ink(a,1.8,'#4f638f')
def hair_ren(c,stage,rnd):
    pal=P['ren']['hair']; G=(12,-48,136,148)
    if stage=='back':
        cap(c,8,-56,112,134,mixc(pal[1],LINE,.1),-60); c.fill(cr([(-60,-40),(40,40),(108,46),(134,-10),(130,-80)],closed=True),mixc(pal[1],LINE,.1))
        s=Sheet([D(12,-48,140,140,40,0,[(150,0),(134,40),(118,84)],4),[(80,-90),(124,-20),(118,30),(92,88)],[(50,-90),(90,-20),(90,30),(62,72)]]); hair(c,s,5,pal,rnd,hl=None,shade=.25,lenj=.3,flick=1.4,cut=.4)
    if stage=='front':
        c.fill(D(12,-48,132,150,8,172,n=40)+[(-70,-84),(100,-84)],mixc(pal[0],pal[1],.3)); c.stroke(D(12,-48,132,150,30,150,n=30),2.4)
        s=Sheet([D(12,-48,138,150,80,20,[(146,-60),(164,-22)],5),D(12,-48,126,140,80,14,[(136,-30),(142,12)],5),D(12,-48,108,130,80,10,[(114,-20),(112,26)],5)]); hair(c,s,4,pal,rnd,hl=None,lenj=.2,flick=2,cut=.45)
        s=Sheet([D(12,-48,140,150,98,166,[(-140,-40),(-142,4)],5),D(12,-48,124,142,98,172,[(-122,-20),(-124,18)],5),D(12,-48,102,132,98,172,[(-92,-10),(-84,34)],5)]); hair(c,s,4,pal,rnd,hl=None,lenj=.2,flick=2,cut=.45)
        # loose tufts breaking the silhouette
        for a,l,b in((158,46,.5),(138,40,.45),(118,42,.4),(97,38,-.1),(76,36,-.35),(54,42,-.45),(32,44,-.5)):
            m=math.radians(a); d=np.array([math.cos(m),-math.sin(m)]); tn=np.array([-d[1],d[0]])*(1 if b<0 else -1); o=np.array([12,-48]); p0=o+d*np.array([136,148])*.80; p1=o+d*np.array([136,148])*1.0+tn*12; p2=o+d*np.array([136,148])*1.07+tn*l
            s=Sheet([[p0-tn*26,p1-tn*12,p2],[p0+tn*22,p1+tn*8-d*12,p2]]); hair(c,s,1,pal,rnd,hl=None,lenj=0,cut=.25,ov=.2,strands=1,lw=2)
        for g,w in(([(30,-196),(74,-170),(108,-112),(104,-56),(112,-8)],28),([(24,-196),(-58,-176),(-96,-110),(-84,-54),(-96,-8)],28),([(26,-196),(-30,-166),(-64,-108),(-50,-56),(-66,-12)],27),([(30,-196),(72,-160),(88,-102),(68,-54),(76,-16)],27),([(28,-196),(-4,-156),(-30,-104),(-14,-54),(-34,-8)],25),([(30,-196),(46,-152),(56,-102),(34,-52),(36,-18)],25),([(29,-196),(18,-150),(6,-100),(20,-54),(0,-2)],24)):
            s=Sheet([[(x-w*min(1,i*.6),y) for i,(x,y) in enumerate(g)],[(x+w*min(1,i*.6),y) for i,(x,y) in enumerate(g)]]); hair(c,s,1,pal,rnd,hl=None,lenj=.06,cut=.3,ov=.35,flick=.4)
        sheen(c,*G,56,142,.74,pal,rnd,15,6.5,.5)
JK,JS,JL,JH='#3a3f58','#272a3f','#4d5370','#c2a9b4'
def body(c,who,rnd,carry=True):
    boy=who=='ren'; sw=190 if boy else 152; T=168 if boy else 158; nk=42 if boy else 33; hp=154 if boy else 128; B=1090
    w=sw
    # skirt / trousers
    if boy:
        q=segs([(-hp,690),(-hp-6,B)],[(-hp-6,B),(-6,B)],[(-6,B),(0,850)],[(0,850),(6,B)],[(6,B),(hp+6,B)],[(hp+6,B),(hp,690)]); c.fill(q,'#45475a'); c.stroke(q,2.6,close=True)
        for x in(-90,80): c.ink([(x,760),(x+4,900),(x,B)],3,'#2f3142')
        c.fill([(20,760),(70,760),(40,B),(8,B)],'#353748',.7)
    else:
        q=segs([(-hp,690),(-hp-30,860),(-hp-56,B)],[(-hp-56,B),(hp+56,B)],[(hp+56,B),(hp+30,860),(hp,690)]); c.fill(q,'#676b80')
        for k in range(-4,5): x=k*hp/4.4; c.fill([(x,690),(x*1.42,B),(x*1.42+24,B),(x+5,690)],'#4b4f64'); c.ink([(x,690),(x*1.2,880),(x*1.42,B)],2.2)
        c.stroke(q,2.6,close=True)
    # backpack body seen behind
    col={'ren':('#dba431','#b17e1e'),'hina':('#c8a9b2','#a3838f'),'mio':('#eadcc6','#c8b79d')}[who]
    if carry and boy:
        for s in(-1,1): q=cr([(s*150,210),(s*(w+22),260),(s*(w+30),420),(s*(w+16),560),(s*120,600)],closed=True); c.fill(q,col[1]); c.stroke(q,2.5,close=True)
    # sleeves (behind torso)
    for s in(-1,1):
        a=segs([(s*(w-62),T+34),(s*(w-18),T+44),(s*(w+6),T+82),(s*(w+16),T+160),(s*(w+22),T+250),(s*(w+34),T+360),(s*(w+30),T+500),(s*(w+18),T+612)],[(s*(w+18),T+612),(s*(w-44),T+612)],[(s*(w-44),T+612),(s*(w-40),T+480),(s*(w-46),T+340),(s*(w-44),T+190),(s*(w-62),T+34)])
        h=cr([(s*(w-38),T+625),(s*(w-40),T+680),(s*(w-18),T+730),(s*(w+8),T+712),(s*(w+16),T+625)],closed=True); c.fill(h,SK); c.stroke(h,2.3,close=True)
        cf=[(s*(w-42),T+606),(s*(w+17),T+606),(s*(w+16),T+628),(s*(w-40),T+628)]; c.fill(cf,'#f6f3f2'); c.stroke(cf,2.2,close=True)
        c.fill(a,JK); cl=a
        c.fill(segs([(s*(w-44),T+100),(s*(w-22),T+220),(s*(w-16),T+340),(s*(w-18),T+612)],[(s*(w-18),T+612),(s*(w-70),T+612)],[(s*(w-70),T+612),(s*(w-44),T+100)]),JS,.9,clip=cl)
        for k,(y,d) in enumerate(((232,46),(276,30),(560,26)) if s<0 else ((214,26),(262,50),(520,34))): 
            c.fill(segs([(s*(w-48),T+y),(s*(w-48+d),T+y+12),(s*(w-20+d*.9),T+y+4)],[(s*(w-20+d*.9),T+y+4),(s*(w-48+d),T+y+24),(s*(w-48),T+y+18)]),JS,.95,clip=cl); c.ink([(s*(w-46),T+y+4),(s*(w-46+d),T+y+16),(s*(w-18+d*.9),T+y+5)],2.2,t0=.6,clip=cl)
        c.stroke(a,2.8,close=True)
    wa=hp*.84
    t=segs([(-nk-16,T-34),(-nk-44,T-10),(-w+44,T+16),(-w+8,T+52),(-w-2,T+110)],[(-w-2,T+110),(-w+22,T+210),(-wa,T+330),(-wa-4,T+400),(-hp-8,T+540),(-hp-10,T+560)],[(-hp-10,T+560),(0,T+574),(hp+10,T+560)],[(hp+10,T+560),(hp+8,T+540),(wa+4,T+400),(wa,T+330),(w-22,T+210),(w+2,T+110)],[(w+2,T+110),(w-8,T+52),(w-44,T+16),(nk+44,T-10),(nk+16,T-34)])
    c.fill(t,JK)
    # big soft form light then cel shadows
    c.fill(t,None,grad=((-w,T),(w,T+300),[(JL,.75),(JL,0.0),(JS,.35)]))
    V=T+(196 if boy else 186)
    c.fill(segs([(w*.52,T-20),(w*.58,T+170),(w*.44,T+330),(w*.5,T+600)],[(w*.5,T+600),(w*1.3,T+600)],[(w*1.3,T+600),(w*1.2,T-20)],[(w*1.2,T-20),(w*.52,T-20)]),JS,.72,clip=t)
    for s in(-1,1):
        for a in([(s*(w-6),T+112),(s*(w-50),T+150),(s*(w-92),T+162)],[(s*(wa+2),T+336),(s*(wa-52),T+352),(s*(wa-92),T+338)],[(s*hp,T+470),(s*(hp-20),T+420),(s*(wa-40),T+400)]):
            b=[np.array(q,float) for q in a]; c.fill(segs(a,[a[2],tuple(b[1]+[0,13]),tuple(b[0]+[0,18])]),JS,.6,clip=t); c.ink(a,2.0,a=.8,t0=.9,clip=t)
    # shirt
    sh=segs([(-nk-20,T-34),(2,V+10)],[(2,V+10),(nk+20,T-34)]); c.fill(sh,'#f7f4f3'); c.fill([(-nk,T+40),(0,T+70),(nk,T+40),(30,V),(4,V+10),(-20,V-30)],'#cfcfe0',.8,clip=sh)
    for d in(18,40): c.ink([(6,T+70),(8+d*.2,V-40),(6,V)],1.6,'#8b8aa3',clip=sh)
    # neck
    n=segs([(-nk+4,60),(-nk+3,T-46),(-nk-12,T-26)],[(-nk-12,T-26),(0,T+40)],[(0,T+40),(nk+14,T-26)],[(nk+14,T-26),(nk+4,T-50),(nk+4,60)]); c.fill(n,SK); c.fill(segs([(-nk-4,96),(-10,138),(nk*.5,T-16),(nk+20,T-10)],[(nk+20,T-10),(nk+30,60),(-nk-4,96)]),SS,1,clip=n); c.stroke(n,2.4)
    c.ink([(-16,T+4),(-6,T+14),(-2,T+24)],1.9,SD); c.ink([(20,T+2),(10,T+14)],1.9,SD)
    # lapels
    for s in(-1,1):
        l=segs([(s*(nk+12),T-40),(s*(nk+40),T-6),(s*(nk+58),T+44),(s*(nk+62),T+74)],[(s*(nk+62),T+74),(s*(nk+34),T+86)],[(s*(nk+34),T+86),(s*(nk+50),T+112)],[(s*(nk+50),T+112),(s*44,T+156),(3+s*6,V+34)],[(3+s*6,V+34),(s*16,V-24),(s*(nk-2),T+60),(s*(nk+12),T-40)])
        c.fill(l,JL if s<0 else '#424762'); c.fill(segs([(s*(nk+30),T+86),(s*26,T+150),(3,V+34)],[(3,V+34),(s*(nk+10),T+30),(s*(nk+30),T+86)]),JS,.3,clip=l); c.stroke(l,2.6,close=True)
        k=segs([(s*(nk-2),T-54),(s*(nk+20),T-34),(s*(nk+17),T+34)],[(s*(nk+17),T+34),(s*24,T+40),(s*2,T+32)],[(s*2,T+32),(s*(nk-12),T-10),(s*(nk-2),T-54)]); c.fill(k,'#fbf9f8'); c.fill([(s*(nk+20),T-34),(s*(nk+17),T+34),(s*(nk-4),T+36),(s*(nk+4),T-20)],'#d5d3e2',.9 if s>0 else .45,clip=k); c.stroke(k,2.4,close=True)
    Y=T+42
    R0,R1,R2='#a8434f','#7d2c3a','#c8626a'
    if boy:
        q=segs([(-15,Y-12),(15,Y-12)],[(15,Y-12),(10,Y+16)],[(10,Y+16),(24,V-20)],[(24,V-20),(2,V+16)],[(2,V+16),(-20,V-20)],[(-20,V-20),(-10,Y+16)],[(-10,Y+16),(-15,Y-12)]); c.fill(q,R0); c.fill([(4,Y-12),(20,Y-12),(30,V),(2,V+16),(8,Y+20)],R1,.8,clip=q)
        for d in(44,84,124): c.ink([(-22,Y+d+10),(26,Y+d-16)],5,'#e0c3b6',.85,t0=1,t1=1,clip=q)
        c.ink([(-11,Y+16),(0,Y+20),(11,Y+16)],2.2); c.stroke(q,2.4,close=True)
    else:
        for s in(-1,1):
            q=segs([(s*4,Y+4),(s*20,Y+40),(s*30,Y+92)],[(s*30,Y+92),(s*50,Y+84),(s*62,Y+72)],[(s*62,Y+72),(s*42,Y+34),(s*8,Y+2)]); c.fill(q,R1 if s>0 else mixc(R0,R1,.55)); c.ink([(s*12,Y+10),(s*32,Y+44),(s*44,Y+78)],2,'#4f1b26'); c.stroke(q,2.3,close=True)
        for s in(-1,1):
            q=segs([(s*6,Y-8),(s*34,Y-26),(s*70,Y-26)],[(s*70,Y-26),(s*74,Y),(s*68,Y+36)],[(s*68,Y+36),(s*36,Y+24),(s*6,Y+10)]); c.fill(q,R0 if s<0 else mixc(R0,R1,.3)); c.fill(segs([(s*8,Y+2),(s*40,Y+8),(s*72,Y+6)],[(s*72,Y+6),(s*68,Y+36)],[(s*68,Y+36),(s*36,Y+24),(s*8,Y+2)]),R1,.75,clip=q); c.ink([(s*10,Y-2),(s*30,Y-12),(s*46,Y-10)],2.2,'#4f1b26',t0=1); c.ink([(s*10,Y+4),(s*28,Y+10),(s*40,Y+14)],2.2,'#4f1b26',t0=1); c.ink([(s*26,Y-20),(s*50,Y-22),(s*64,Y-20)],2.5,R2); c.stroke(q,2.4,close=True)
        q=cr([(-11,Y-11),(11,Y-11),(13,Y+13),(-11,Y+14)],closed=True); c.fill(q,R0); c.fill([(2,Y-14),(16,Y-14),(16,Y+16),(4,Y+16)],R1,.7,clip=q); c.stroke(q,2.3,close=True)
    # closing edge, buttons, pocket, crest
    c.ink([(4,V+32),(8,V+150),(6,V+260),(16,T+572)],3,t0=1,t1=1)
    for y in(V+64,V+158):
        o=skia.Path(); o.addCircle(-9,y,7.5); c.fill(o,'#c9a561'); c.stroke(o,2); c.ink([(-13,y-3),(-9,y-5),(-5,y-3)],2,'#f3dfa8')
    px=-w*.58; c.ink([(px-28,T+150),(px,T+146),(px+32,T+142)],3.2,t0=1,t1=1); q=cr([(px-12,T+118),(px+2,T+115),(px+16,T+116),(px+15,T+130),(px+3,T+143),(px-10,T+133)],closed=True); c.fill(q,'#c9a561'); c.stroke(q,1.8,close=True); c.ink([(px+2,T+120),(px+2,T+136)],2,'#7c5a24',t0=.6)
    for s in(-1,1): c.ink([(s*(hp-20),T+440),(s*(hp-64),T+446),(s*(hp-84),T+444)],3,t0=.8,t1=.8)
    c.stroke(t,2.8)
    # straps
    if carry:
        c.c.save(); r_=skia.Path(); r_.addRect(skia.Rect.MakeLTRB(-400,T+62,400,1200)); g_=skia.Op(path(t),r_,skia.PathOp.kUnion_PathOp); c.c.clipPath(g_,True)
        if who=='mio':
            s=segs([(92,T-4),(70,T+120),(20,T+330),(-60,T+560)],[(-60,T+560),(-34,T+562)],[(-34,T+562),(44,T+340),(96,T+120),(118,T+4)]) if False else segs([(-108,T-40),(-128,T+110),(-134,T+240),(-140,T+420)],[(-140,T+420),(-112,T+420)],[(-112,T+420),(-106,T+240),(-98,T+110),(-78,T-40)],[(-78,T-40),(-108,T-40)]); c.fill(s,col[0]); c.fill([(-103,T-10),(-86,T-10),(-98,T+240),(-106,T+430),(-118,T+430)],col[1],.8,clip=s); c.stroke(s,2.5,close=True)
            b=segs([(-236,T+410),(-60,T+404)],[(-60,T+404),(-52,T+520),(-62,T+650)],[(-62,T+650),(-240,T+656)],[(-240,T+656),(-246,T+520),(-236,T+410)]); c.fill(b,col[0]); c.fill(segs([(-100,T+404),(-90,T+520),(-110,T+660)],[(-110,T+660),(-40,T+660)],[(-40,T+660),(-40,T+400)],[(-40,T+400),(-100,T+404)]),col[1],.7,clip=b); c.ink([(-234,T+428),(-140,T+424),(-60,T+420)],2,col[1]); c.ink([(-200,T+440),(-206,T+540),(-198,T+630)],2,col[1]); c.stroke(b,2.6,close=True)
        else:
            for s in(-1,1):
                a,b=(108,142) if boy else (92,122)
                q=segs([(s*(a-16),T-40),(s*(a+6),T+110),(s*(a+10),T+230),(s*(a+22),T+372)],[(s*(a+22),T+372),(s*(b+18),T+352)],[(s*(b+18),T+352),(s*(b+12),T+220),(s*(b+8),T+100),(s*(b-16),T-40)],[(s*(b-16),T-40),(s*(a-16),T-40)]); c.fill(q,col[0]); c.fill([(s*(b-14),T),(s*(b+30),T),(s*(b+30),T+380),(s*(b+2),T+380),(s*(b-6),T+200)],col[1],.75,clip=q); c.ink([(s*(a+1),T+20),(s*(a+14),T+150),(s*(a+18),T+250)],1.5,mixc(col[1],LINE,.35)); c.stroke(q,2.5,close=True)
                q=[(s*(a+6),T+196),(s*(b+16),T+190),(s*(b+17),T+214),(s*(a+8),T+220)]; c.fill(q,mixc(col[1],LINE,.45)); c.stroke(q,2,close=True)
        c.c.restore()
def draw(who,ex='normal',carry=True,tilt=None,flip=None,seed=None,scale=K):
    sf=skia.Surface(int(W*scale),int(H*scale)); cv=sf.getCanvas(); cv.clear(0); cv.scale(scale,scale); cv.translate(OX,OY)
    flip=(who=='ren') if flip is None else flip
    c=Cv(cv); rnd=random.Random({'mio':4,'hina':5,'ren':8}[who] if seed is None else seed); t={'mio':-7,'hina':5,'ren':-3}[who] if tilt is None else tilt; sc={'mio':1.05,'hina':1.04,'ren':1.04}[who]
    def hs():
        cv.save(); 
        if flip: cv.scale(-1,1)
        cv.translate(8,120); cv.rotate(t); cv.translate(-8,-120); cv.scale(sc,sc)
    hf={'mio':hair_mio,'hina':hair_hina,'ren':hair_ren}[who]
    hs(); hf(c,'back',rnd); cv.restore()
    body(c,who,rnd,carry)
    if who=='hina': pass
    hs(); jaw,ear=head(c,who,ex,rnd)
    if who!='ren' or True: ear()
    sd={'mio':[(-80,10),(-64,-8),(-44,-10),(-24,-12),(-4,-22),(14,-40),(36,-104),(70,-76),(88,-20),(100,40),(112,-140),(-90,-140)],'hina':[(-84,20),(-60,-6),(-26,-10),(8,-14),(40,-22),(72,-22),(90,10),(98,80),(112,90),(112,-140),(-90,-140)],'ren':[(-84,6),(-62,-4),(-30,-2),(2,2),(36,-8),(74,-6),(104,24),(112,-140),(-90,-140)]}[who]
    face(c,who,ex,jaw,cr(sd,closed=True)); hf(c,'front',rnd); cv.restore()
    return np.array(sf.toarray(colorType=skia.kRGBA_8888_ColorType)).astype(np.float32)/255
def finish(a,rim=(-1,-.5),rc=(1.0,.86,.74),rs=.75):
    """rim light from the upper left + gentle falloff"""
    from scipy.ndimage import gaussian_filter as G, shift
    al=a[...,3]; k=K
    inner=np.clip(al-shift(al,(-rim[1]*9*k,-rim[0]*9*k),order=1),0,1); inner=G(inner,1.0*k)*al
    lum=a[...,:3].mean(-1); m=np.clip((lum-.09)/.15,0,1); r=(inner*rs*m)[...,None]; rgb=a[...,:3]; rgb=rgb*(1-r)+(1-(1-rgb)*(1-np.array(rc)*.62))*r
    h=np.linspace(0,1,a.shape[0])[:,None,None]; rgb=rgb*(1-.16*np.clip(h-.35,0,1)); return np.dstack([rgb,al]).clip(0,1)
if __name__=='__main__':
    from PIL import Image
    import os
    if sys.argv[1]=='all':
        os.makedirs('fin/chara',exist_ok=True)
        for w in P:
            for e in('normal','smile','worry'): Image.fromarray((finish(draw(w,e))*255).astype(np.uint8)).save(f'fin/chara/{w}_{e}.webp',quality=90,method=6)
        sys.exit()
    ims=[]
    for w in(sys.argv[1].split(',')):
        for e in sys.argv[2].split(','): ims.append(Image.fromarray((finish(draw(w,e))*255).astype(np.uint8)))
    h=int(sys.argv[3]) if len(sys.argv)>3 else 1300; o=Image.new('RGB',(ims[0].width*len(ims),h),'#c9d6de'); [o.paste(i,(k*i.width,0),i) for k,i in enumerate(ims)]; o.thumbnail((2000,2000)); o.save('prev/c.png')
