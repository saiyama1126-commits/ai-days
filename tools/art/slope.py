from lib import *
W=int(sys.argv[1]);S=int(sys.argv[2]); reset(11)
# road climbs along +y : z = .17*y
g=.16
def rz(y): return g*y
road=mat('#b9afa9',.9,.15,.14,1.1); stone=mat('#b5ada7',.9,.15,.3,2.5); line_=mat('#b6aba4',.9,.1,0); rail=mat('#dfe5ea',.4,.5,.05); gr=mat('#7ea65e',.9,.1,.4,1.5)
L,Q,E=-2.9,2.9,46
quad((L,-6,rz(-6)),(Q,-6,rz(-6)),(Q,E,rz(E)),(L,E,rz(E)),road)
quad((-6,E,rz(E)),(60,E,rz(E)),(60,120,rz(E)+.6),(-6,120,rz(E)+.6),mat('#cfc6b6',.9,.1,.1))
for i in range(-2,20):
    y=i*2.4; quad((L,y,rz(y)+.004),(Q,y,rz(y)+.004),(Q,y+.03,rz(y+.03)+.004),(L,y+.03,rz(y+.03)+.004),line_)
quad((L,-6,rz(-6)),(L,E,rz(E)),(L-.25,E,rz(E)+.12),(L-.25,-6,rz(-6)+.12),stone)
quad((L-.25,-6,rz(-6)+.12),(L-.25,E,rz(E)+.12),(L-22,E,rz(E)-13),(L-22,-6,rz(-6)-13),gr)
# stone wall right with blocks
quad((Q+.03,-6,rz(-6)-.3),(Q+.03,E,rz(E)-.3),(Q+.03,E,rz(E)+1.6),(Q+.03,-6,rz(-6)+1.6),mat('#8f8782',.95,.05,.1))
for i in range(46):
    for k in range(5):
        y=-5+i*1.1+(k%2)*.5; h=.33
        box(Q-R.uniform(0,.03),Q+.5,y+.012,y+1.088,rz(y+.5)+k*h-.05,rz(y+.5)+k*h+h-.065,mat(R.choice(['#cfc7c0','#c3bbb5','#d5cec8','#b9b1ae']),.92,.1,.25,3,bump=.3),.03,rot=(math.atan(g),0,0))
box(Q-.06,Q+.55,-6,-5.9,0,.1,stone)
for i in range(46):
    y=-5+i*1.1; 
    tube([(Q+.25,y,rz(y)+1.6),(Q+.25,y,rz(y)+2.6)],.02,rail,res=1)
    for s in range(1,6): tube([(Q+.25,y+s*.18,rz(y)+1.7),(Q+.25,y+s*.18,rz(y)+2.5)],.009,rail,res=1)
for zz in(1.7,2.55): tube([(Q+.25,-5,rz(-5)+zz),(Q+.25,E,rz(E)+zz)],.022,rail)
quad((Q+.5,-6,rz(-6)+1.55),(Q+.5,E,rz(E)+1.55),(Q+26,E,rz(E)+4),(Q+26,-6,rz(-6)+4),gr)
# railing left
for zz,r in((.45,.022),(.72,.022),(1.0,.036)): tube([(L+.12,-5,rz(-5)+zz),(L+.12,E,rz(E)+zz)],r,rail)
for i in range(26): y=-5+i*2; tube([(L+.12,y,rz(y)),(L+.12,y,rz(y)+1.0)],.028,rail)
school(-.5,64,rz(E)-.6,.95)
# greens
for k in range(15): y=1.5+k*3; bush((L-1.5-R.random(),y,rz(y)-.15),1.1,10) ; leaves(bush((L-1.6-R.random()*.6,y,rz(y)-.35),1.15,1500),.085)
for x,y,r in((-7,40,3.2),(-12,44,3.5),(-17,50,3.2),(-9.5,52,4),(11,46,3.6),(8.2,56,4.2),(5.6,58,3.2),(-5.5,57,3.4),(-14,58,4.5),(15,42,4)): leaves(bush((x,y,rz(min(y,E))+r*.55),r,5200),.24)
tb=tree
tree((5.4,7.0,rz(6)+1.4),6.4,(-.2,-.05),4.6,1.5,.055,.27,seed=61)
tree((6.8,14,rz(13)+1.6),7.5,(-.2,0),4.6,1.3,.06,.28,seed=62)
tree((7.6,23,rz(22)+1.6),8,(-.12,0),4.6,1.1,.075,.28,seed=64)
tree((8.2,33,rz(32)+1.6),8,(-.1,0),4.6,1.0,.09,.28,seed=65)
tree((4.9,3.6,rz(3.6)+1.5),5.6,(-.3,.05),4.6,1.7,.045,.25,seed=66)
# branch peeking in top left
R.seed(70); bm=mat(*BARK,bump=.6,idx=2); pts=[]
for a,b in(((-4.6,3.2,4.75),(-1.7,3.5,3.95)),((-4.6,3.2,4.6),(-2.6,3.0,4.2)),((-3.6,3.35,4.45),(-3.0,3.6,3.5)),((-4.6,3.3,4.1),(-3.5,3.3,3.45))):
    a,b=Vector(a),Vector(b); P=[a.lerp(b,t/6)+Vector((0,0,R.gauss(0,.05))) for t in range(7)]; tube(smoothpts(P,4),.05,bm,.01)
    for _ in range(150):
        q=R.choice(P); c=q+Vector((R.gauss(0,.15),R.gauss(0,.15),R.gauss(0,.13))); pts+=[c+Vector((R.gauss(0,.05),R.gauss(0,.05),R.gauss(0,.05))) for _ in range(6)]
blossoms(pts,.05)
# hills & town far left below
hz=mat('#9fc0d8',1,0,.08,.01)
for (y,z,c,sd) in((900,-20,'#a9c8de',1),(700,-38,'#8fb6c9',2)):
    rr=random.Random(sd); v=[];f=[];n=60
    ph=[rr.uniform(0,6) for _ in range(4)]
    for i in range(n+1):
        x=-900+i*26; h=34+14*math.sin(i*.21+ph[0])+8*math.sin(i*.5+ph[1])+4*math.sin(i*1.1+ph[2]); v+=[(x,y,z-60),(x,y,z+h)]
    for i in range(n): f.append((2*i,2*i+2,2*i+3,2*i+1))
    obj('h',v,f,mat(c,emit=.9,idx=3))
for i in range(500):
    y=R.uniform(260,640); x=-y*R.uniform(.02,.85); w=R.uniform(4,10); h=R.uniform(3,9)*(1.6 if R.random()<.1 else 1); box(x-w,x+w,y,y+8,-62,-52+h-(640-y)*.02,mat(R.choice(['#dfe6ee','#c6d4e2','#d8cfd0','#b3c7d8','#a7bfae']),.9,0,0,idx=3))
quad((-900,200,-60),(300,200,-60),(300,900,-52),(-900,900,-52),mat('#9db9b4',1,0,.1,.02,idx=3))
q=[]
for _ in range(16): q+=blob((R.uniform(4,9),R.uniform(-3,8),R.uniform(5.5,7.5)),.55,110)
leaves([p for p in q if p[1]<-1.4 or p[0]>6.5],.16)
world('#a9cdf5',1.15); sun(-118,46,5.2,'#fff0d8',.5)
sk=sky_img('s',[(0,'#3f8fdd'),(.4,'#6db4ee'),(.72,'#b5def6'),(.9,'#e6f4fa'),(1,'#eef6f6')],amt=.5,seed=14,scale=4.5,ax=1.8)
backdrop(sk,-60,1400,330,2900,1.0)
petals(90,(L,Q),(1,16),0,.03,lie=False) if 0 else None
for c in PINK[:3]: 
    pp=[]
    for _ in range(60): y=R.uniform(1,18); pp.append((R.uniform(L+.2,Q-.1),y,rz(y)+.012))
    scatter(petal_mesh(mat(c,.8,.1,0,idx=1,trans=.4),True),pp,.03,.06,up=.1)
    scatter(petal_mesh(mat(c,.8,.1,0,idx=1,trans=.4),True),[(R.uniform(-5,3),R.uniform(2.5,8),R.uniform(1,5)) for _ in range(16)],.03,.055)
camera((-.5,-1.2,1.75),.72,.63,.56,yaw=0,pitch=0)
render('slope',W,S)
