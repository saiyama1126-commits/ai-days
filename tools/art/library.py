from lib import *
W=int(sys.argv[1]);S=int(sys.argv[2]); reset(51)
X,Rr,H,Z=-3.0,3.2,2.95,8.6
wall=mat('#eee2cf',.85,.2,.05,1.2); wood=mat('#a97448',.4,.4,.25,2.2,stretch=(.5,5,5),coat=.2); dw=mat('#7d5234',.5,.35,.25,3,stretch=(3,3,.4)); floor=mat('#b98d66',.25,.45,.2,1.6,stretch=(5,.5,1),coat=.25); fr=mat('#9b958e',.4,.5,.05)
box(X-.3,Rr+.3,-3,Z,-.1,0,floor); box(X-.3,Rr+.3,-3,Z,H,H+.1,mat('#ddd3c5',.9,.1,.04)); box(X-.3,Rr+.3,Z,Z+.1,0,H,wall); box(Rr,Rr+.1,-3,Z,0,H,wall)
SILL,TOP=.85,2.62
box(X-.2,X,-3,Z,0,SILL,wall);box(X-.2,X,-3,Z,TOP,H,wall);box(X-.22,X+.1,-3,Z,SILL-.03,SILL+.03,mat('#e0d8cc',.6,.3,.05),.008)
y=-2.2
while y<Z-.5:
    box(X-.2,X+.04,y+2.14,y+2.5,0,H,wall); g=X-.1
    for q in(0,1.07,2.09): box(g-.03,g+.03,y+q,y+q+.05,SILL,TOP,fr)
    for z in(SILL+.02,2.02,TOP-.05): box(g-.036,g+.036,y,y+2.14,z,z+.05,fr)
    y+=2.5
COL=['#8f4a50','#4f6a92','#c9a25a','#5f8570','#e3dac6','#7d688c','#b0714f','#8fa5bd','#efe8da','#3f5577']
def shelf(x,y,w,rot,h=2.25,rows=6,top=True):
    """front faces -y locally; origin left-front-bottom"""
    o=[box(0,w,.3,.32,0,h,dw)]
    for a in(0,w-.03): o.append(box(a,a+.03,0,.32,0,h,dw,.004))
    o.append(box(-.01,w+.01,-.01,.33,h,h+.03,dw,.004)); o.append(box(0,w,0,.3,0,.08,dw))
    dz=(h-.08)/rows
    for k in range(rows):
        z=.08+k*dz; o.append(box(.03,w-.03,.01,.3,z,z+.02,dw)); a=.035
        while a<w-.06:
            t=R.uniform(.018,.045); hh=(dz-.04)*R.uniform(.68,.96)
            if R.random()<.03: a+=R.uniform(.05,.14); continue
            o.append(box(a,a+t-.0015,.03+R.uniform(0,.02),.24,z+.02,z+.02+hh,mat(R.choice(COL),.7,.25,.08),.003))
            if R.random()<.45: o.append(box(a+.003,a+t-.004,.026,.05,z+.02+hh*.2,z+.02+hh*.3,mat('#f3ecd9',.8,.1,0)))
            a+=t
    M=Matrix.Translation((x,y,0))@Matrix.Rotation(rot,4,'Z')
    for q in o: q.matrix_basis=M@q.matrix_basis
for i in range(3): shelf(-1.9+i*1.72,Z-.33,1.7,0)
for i in range(5): shelf(Rr-.33,7.6-i*1.62,1.6,-math.pi/2)
shelf(.9,6.9,1.5,-math.pi/2,1.35,3); 
# tables
def table(cx,cy,w,d):
    box(cx-w/2,cx+w/2,cy-d/2,cy+d/2,.68,.72,wood,.012)
    for a in(-1,1):
        for b in(-1,1): q=cx+a*(w/2-.08); r=cy+b*(d/2-.08); box(q-.03,q+.03,r-.03,r+.03,0,.68,dw,.005)
def chair(x,y,a):
    o=[box(-.21,.21,-.2,.2,.42,.455,wood,.015),box(-.2,.2,-.215,-.19,.68,.86,wood,.02)]
    for s in(-1,1): o+=[box(s*.19-.016,s*.19+.016,-.215,-.18,0,.84,dw,.004),box(s*.19-.016,s*.19+.016,.15,.185,0,.42,dw,.004)]
    M=Matrix.Translation((x,y,0))@Matrix.Rotation(a,4,'Z')
    for q in o: q.matrix_basis=M@q.matrix_basis
table(-.7,3.0,2.0,.95); table(-.9,5.9,2.0,.95)
for x in(-1.2,-.2): chair(x,2.3,.06); chair(x,3.75,math.pi-.05); chair(x-.2,5.2,0); chair(x-.2,6.65,math.pi)
# open book and stack
pg=mat('#fbf6ea',.8,.15,.03)
for cx,cy,r in((-.55,2.9,.15),):
    v=[];f=[];n=12
    for i in range(-n,n+1):
        t=i/n; h=.022*math.sin(abs(t)*math.pi)**.8*.8+.006
        for yy in(-.14,.14): v.append((t*.2,yy,h))
    for i in range(2*n): f.append((2*i,2*i+2,2*i+3,2*i+1))
    o=obj('bk',v,f,pg,True); o.location=(cx,cy,.722); o.rotation_euler=(0,0,r)
for i,c in enumerate(COL[:4]): box(-1.35+.01*i,-1.13+.008*i,3.05,3.33,.722+i*.035,.722+i*.035+.033,mat(c,.7,.25,.05),.003)
for y in(1.2,4.2,7.2):
    for x in(-1.6,1.0): box(x,x+1.3,y,y+.28,H-.07,H,mat('#f3f1ea',.6,.2,0)); box(x+.04,x+1.26,y+.04,y+.24,H-.08,H-.069,mat('#fffaf0',emit=1.3))
world('#b4d2f4',1.0); sun(-52,28,7.5,'#ffd79c',.5)
for x in(-1.3,1.3):
    for y in(1,4.5): area(x,y,2.85,2.6,3,24,'#fff0dc')
area(X+.2,3,1.8,1.6,10,110,'#e6ecfa',(0,math.radians(-90),0))
backdrop(sky_img('s',[(0,'#5aa4e6'),(.45,'#8cc6f1'),(.8,'#d5ecf8'),(1,'#eef6f6')],amt=.45,seed=18),-60,24,12,150,1.0,math.radians(58))
for k,(x,y) in enumerate([(-7,4),(-7.4,10.5),(-8,-2)]): tree((x,y,-3.6),8.6,(0,0),4,1.15,.07,.2,seed=90+k,pf=lambda p:p[0]<X-.8)
camera((.35,-1.5,1.55),.56,.52,.41)
render('library',W,S)
