from cha import *; from PIL import Image,ImageFilter
import os; os.makedirs('fin/photo',exist_ok=True)
def bg(n,x,y,w):
    im=Image.open(f'fin/bg/{n}.webp').convert('RGB'); h=w*3//4; return im.crop((x,y,x+w,y+h)).resize((1200,900),3)
def put(im,who,ex,ex_,ey,s,carry=True,tilt=None,flip=None):
    """place a figure with the midpoint of the eyes at (ex_,ey), s = scale of the 760px drawing"""
    a=Image.fromarray((finish(draw(who,ex,carry,tilt,flip,scale=K),rs=.9)*255).astype(np.uint8)); a=a.resize((int(W*s),int(H*s)),3)
    im.paste(a,(int(ex_-OX*s),int(ey-OY*s)),a)
def grade(im,warm=.5):
    a=np.asarray(im).astype(np.float32)/255; h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; d=np.clip(1-np.hypot(xx/w-.42,yy/h-.12)/.95,0,1)[...,None]
    a=a*np.array([1.03,.985,.935])+.02; g=np.array([1,.78,.42]); a=1-(1-a.clip(0,1))*(1-g*d*.30*warm*2); v=1-.22*np.clip(np.hypot(xx/w-.5,yy/h-.5)-.35,0,1)[...,None]*2; return Image.fromarray(((a*v).clip(0,1)*255).astype(np.uint8))
def save(im,n): im.save(f'fin/photo/{n}.webp',quality=86,method=6)
def hand(im):
    """主人公の手（ピースサイン）だけが手前に写る"""
    S=skia.Surface(1200,900); c=Cv(S.getCanvas()); S.getCanvas().clear(0); S.getCanvas().translate(1075,905); S.getCanvas().rotate(-9); S.getCanvas().scale(1.02,1.02)
    sl=segs([(-60,-62),(62,-62)],[(62,-62),(84,140)],[(84,140),(-86,140)],[(-86,140),(-60,-62)]); c.fill(sl,JK); c.fill([(20,-62),(90,-62),(90,140),(34,140)],JS,.8,clip=sl); c.stroke(sl,3,close=True)
    cu=[(-54,-90),(56,-90),(60,-60),(-58,-60)]; c.fill(cu,'#f7f4f3'); c.stroke(cu,2.6,close=True)
    def fing(a,b,w,w1):
        a,b=np.array(a,float),np.array(b,float); d=(b-a)/np.hypot(*(b-a)); n=np.array([-d[1],d[0]]); q=segs([a+n*w,(a+b)/2+n*w*.95,b+n*w1-d*6],[b+n*w1-d*6,b+d*w1*.9,b-n*w1-d*6],[b-n*w1-d*6,(a+b)/2-n*w*.95,a-n*w]); c.fill(q,SK); m=(a+b)/2; c.fill([a-n*w*.2,b-n*w1*.3,b-n*w1*1.6,a-n*w*1.6],SS,.55,clip=q); c.stroke(q,2.6); return n,d
    fing((-26,-232),(-52,-394),20,15); fing((16,-236),(44,-404),21,15)
    pm=cr([(-46,-88),(-60,-150),(-56,-214),(-38,-246),(0,-252),(38,-244),(60,-206),(60,-140),(48,-88)],closed=True); c.fill(pm,SK); c.fill([(20,-260),(80,-250),(80,-80),(30,-80),(40,-170)],SS,.55,clip=pm); c.stroke(pm,2.6,close=True)
    c.fill([(-44,-225),(36,-225),(36,-243),(-44,-243)],SK)
    for x0,x1,y in((4,34,-206),(32,58,-196)):
        q=cr([(x0,y-14),((x0+x1)/2,y-24),(x1,y-10),(x1+1,y+34),((x0+x1)/2,y+46),(x0,y+34)],closed=True); c.fill(q,SK); c.stroke(q,2.4,close=True)
    th=segs([(-58,-138),(-30,-186),(18,-186)],[(18,-186),(38,-176),(30,-156)],[(30,-156),(0,-152),(-18,-132),(-34,-100)]); c.fill(th,SK); c.ink([(-58,-138),(-30,-186),(18,-187),(38,-175),(28,-155),(0,-151),(-18,-130),(-32,-104)],3,t0=.8,t1=.5,peak=.5)
    a=np.array(S.toarray(colorType=skia.kRGBA_8888_ColorType)); i=Image.fromarray(a); im.paste(i,(0,0),i)
G='courtyard_gold'
save(grade(bg(G,520,40,880),.55),'senpai')
im=bg(G,420,40,1080); put(im,'ren','smile',300,360,.92); put(im,'hina','smile',870,395,.90,flip=False); put(im,'mio','smile',590,455,.96); hand(im); save(grade(im),'group')
im=bg(G,370,20,1180); put(im,'ren','smile',390,520,.60); put(im,'hina','smile',820,535,.58); put(im,'mio','smile',610,560,.61); save(grade(im),'shooter')
im=bg(G,560,40,800); put(im,'ren','smile',215,590,.62); put(im,'mio','normal',985,612,.62); save(grade(im,.6),'window')
im=bg('gym',300,120,1240); put(im,'ren','smile',600,395,.86,carry=False,tilt=-7)
S=skia.Surface(1200,900); c=Cv(S.getCanvas()); S.getCanvas().clear(0); S.getCanvas().translate(930,205); o=skia.Path(); o.addCircle(0,0,70); c.fill(o,'#f8f1de'); c.fill(cr([(70,-20),(40,50),(-20,74),(60,90),(110,20)],closed=True),'#cdbb97',.8,clip=o); c.fill(cr([(-64,-20),(-10,-66),(40,-56),(-8,-20),(-50,24)],closed=True),'#7f9fcb',.9,clip=o)
for a in([(-70,4),(0,-28),(62,-34)],[(-56,42),(6,8),(70,4)],[(-20,-67),(-10,0),(-44,54)],[(18,-67),(30,10),(4,69)]): c.stroke(cr(a),2.6,'#56698c')
c.stroke(o,3); 
for a in([(-96,40),(-120,84),(-128,130)],[(-70,72),(-88,112),(-92,146)]): c.ink(a,6,'#ffffff',.85)
i=Image.fromarray(np.array(S.toarray(colorType=skia.kRGBA_8888_ColorType))); im.paste(i,(0,0),i); save(grade(im,.35),'gym')

S=skia.Surface(300,800); c=Cv(S.getCanvas()); S.getCanvas().clear(0)
c.ink([(150,76),(122,40),(128,8),(160,-6)],7,'#9b3f4b',t0=1,t1=1); c.ink([(150,76),(176,44),(184,10),(170,-8)],7,'#84323f',t0=1,t1=1)
q=segs([(48,38),(252,38)],[(252,38),(262,48)],[(262,48),(262,772)],[(262,772),(252,782)],[(252,782),(48,782)],[(48,782),(38,772)],[(38,772),(38,48)],[(38,48),(48,38)]); c.fill(q,None,grad=((40,40),(260,780),['#fffaf0','#f8efdc','#efe3ca'])); c.stroke(q,2.4,'#b9a887',close=True); c.stroke([(54,56),(246,56),(246,764),(54,764)],1.6,'#cdb98f',close=True)
c.fill(cr([(137,76),(150,63),(163,76),(150,89)],closed=True),'#8a6a4a'); c.fill(cr([(143,76),(150,69),(157,76),(150,83)],closed=True),'#4f3a2c')
for a,w in(([(146,706),(140,590),(160,440),(146,250)],7),([(152,540),(186,490),(204,420)],5),([(154,420),(118,372),(98,318)],5)): c.ink(a,w,'#86705a',t0=.8,t1=.4); c.ink([(x-1,y) for x,y in a],w*.3,'#b7a184',t0=.8,t1=.4)
def leaf(x,y,l,a):
    m=math.radians(a); R_=lambda u,v:(x+u*math.cos(m)-v*math.sin(m),y+u*math.sin(m)+v*math.cos(m)); q=segs([R_(0,0),R_(l*.45,-l*.24),R_(l,0)],[R_(l,0),R_(l*.45,l*.24),R_(0,0)]); c.fill(q,None,grad=(R_(0,-l*.2),R_(0,l*.2),['#a9bf87','#7d9a62'])); c.stroke(q,1.8,'#5d7048',close=True); c.ink([R_(4,0),R_(l*.9,0)],1.8,'#5d7048')
leaf(148,620,74,-38); leaf(145,650,70,-142); leaf(196,452,40,-10)
def flower(x,y,s,r0):
    for k in range(5):
        m=math.radians(r0+72*k); R_=lambda u,v:(x+s*(u*math.sin(m)+v*math.cos(m)),y+s*(-u*math.cos(m)+v*math.sin(m)))
        q=segs([R_(0,0),R_(16,-15),R_(36,-17),R_(50,-7)],[R_(50,-7),R_(44,0)],[R_(44,0),R_(50,7)],[R_(50,7),R_(36,17),R_(16,15),R_(0,0)]); c.fill(q,None,grad=(R_(4,0),R_(50,0),['#eda2b8','#f8cbd8','#fdeaf0'])); c.stroke(q,1.7,'#c47d93',close=True)
        for v in(-7,0,7): c.ink([R_(10,v*.4),R_(36,v)],1.1,'#dd94aa',.8)
    for k in range(10):
        m=math.radians(r0+36*k+10); l=(15 if k%2 else 20)*s; c.ink([(x,y),(x+l*math.cos(m),y+l*math.sin(m))],1.5,'#b5617c',t0=.8,t1=.8); o=skia.Path(); o.addCircle(x+l*math.cos(m),y+l*math.sin(m),2.3*s); c.fill(o,'#d9a441')
    o=skia.Path(); o.addCircle(x,y,4.5*s); c.fill(o,'#a84f6c')
flower(142,232,1.35,8); flower(206,398,1.0,38); flower(94,304,.9,-18)
Image.fromarray(np.array(S.toarray(colorType=skia.kRGBA_8888_ColorType))).save('fin/photo/shiori.webp',quality=90,method=6)
