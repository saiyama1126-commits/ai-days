from lib import *
W=int(sys.argv[1]);S=int(sys.argv[2]); reset(61)
w_,H,Z=8,7.2,22
floor=mat('#d3a46c',.18,.5,.14,1.2,stretch=(5,.4,1),coat=.4); wall=mat('#eae0cf',.85,.2,.06,1); pan=mat('#bf9262',.5,.35,.2,1.5,stretch=(4,4,.4)); st=mat('#7f8c9f',.5,.4,.05); wh=mat('#fbfaf5',.5,.3,0)
box(-w_,w_,-4,Z,-.1,0,floor); box(-w_,w_,Z,Z+.1,0,H,wall); box(-w_,w_,-4,Z,H,H+.1,mat('#a9b0b8',.9,.1,.05))
for s in(-1,1):
    a,b=sorted((s*w_,s*(w_+.2))); box(a,b,-4,Z,0,3.5,pan); box(a,b,-4,Z,5.7,H,wall); box(*sorted((s*(w_-.9),s*w_)),-4,Z,3.35,3.5,mat('#c9bfb0',.7,.2,.05))
    for i in range(14):
        y=-4+i*2; box(a,b,y,y+.5,3.5,5.7,wall); box(s*w_-.1,s*w_+.1,y+1.22,y+1.28,3.5,5.7,st); tube([(s*(w_-.88),y,3.5),(s*(w_-.88),y,4.35)],.025,st,res=1)
    for z in(3.95,4.35): tube([(s*(w_-.88),-4,z),(s*(w_-.88),Z,z)],.022,st,res=1)
    box(s*w_-.1,s*w_+.1,-4,Z,4.55,4.61,st)
for i in range(9):
    y=i*2.6; box(-w_,w_,y,y+.18,H-.3,H,st); 
    for k in range(-5,6): box(k*1.5-.03,k*1.5+.03,y+.03,y+.15,H-.9,H-.25,st,rot=(0,.6*(1 if k%2 else -1),0))
    box(-w_,w_,y,y+.18,H-.95,H-.87,st)
    for x in(-4,0,4): cyl(x,y+1.3,H-.75,H-.5,.3,mat('#dfe3e8',.4,.4,0),.12); cyl(x,y+1.3,H-.77,H-.75,.24,mat('#fffaf0',emit=1.6))
# stage
box(-5.2,5.2,Z-.1,Z,1.0,5.2,mat('#3a2026',.9,.1,0)); box(-5.4,5.4,Z-1.4,Z,0,1.05,pan,.02)
v=[];f=[];n=160
for i in range(n+1):
    x=-5.2+10.4*i/n
    for z in(1.05,5.2): v.append((x,Z-.3+.09*math.sin(i*.8)+.03*math.sin(i*.37),z))
for i in range(n): f.append((2*i,2*i+2,2*i+3,2*i+1))
obj('cu',v,f,mat('#8e3344',.85,.2,.1,1),True); box(-5.5,5.5,Z-.5,Z-.3,4.7,5.3,mat('#7a2a3a',.85,.2,.1)); 
for s in(-1,1): box(*sorted((s*5.2,s*5.5)),Z-.45,Z,0,5.4,pan)
# lines
def ln(x0,x1,y0,y1,m=wh): box(x0,x1,y0,y1,0,.002,m)
ln(-4.5,-4.45,1,19);ln(4.45,4.5,1,19);ln(-4.5,4.5,1,1.05);ln(-4.5,4.5,18.95,19);ln(-4.5,4.5,9.97,10.03);ln(-4.5,4.5,6.97,7.03);ln(-4.5,4.5,12.97,13.03)
bl=mat('#4a6f9f',.5,.3,0); ln(-7,-6.95,-1,20.5,bl);ln(6.95,7,-1,20.5,bl);ln(-7,7,4.0,4.05,bl)
# net
for s in(-1,1): cyl(s*5,10,0,2.55,.05,st); cyl(s*5,10,0,1.7,.1,mat('#d7a33a',.7,.2,0))
nt=mat('#4a4f5c',.9,.1,0)
for i in range(96): x=-4.75+i*.1; tube([(x,10,1.43),(x,10,2.4)],.004,nt,res=0)
for i in range(10): z=1.45+i*.1; tube([(-4.9,10,z),(4.9,10,z)],.004,nt,res=0)
box(-4.95,4.95,9.985,10.015,2.37,2.44,wh); box(-4.95,4.95,9.985,10.015,1.41,1.45,wh)
def ball(x,y,z,r=.11):
    sphere(x,y,z,r,mat('#f6efdc',.5,.3,.03)); 
    for ax in range(3):
        for off in(-.45,0,.45):
            rr=math.sqrt(1-off*off)*r*1.003; P=[]
            for i in range(25):
                a=-.9+1.8*i/24 if ax!=9 else 0; p=[0,0,0]; p[ax]=off*r; p[(ax+1)%3]=-rr*math.cos(a)*(1 if ax!=1 else 1); p[(ax+2)%3]=rr*math.sin(a); P.append((x+p[0],y+p[1],z+p[2]))
            tube(P,.0022,mat('#5f7fb0',.6,.2,0),res=1)
for p in((-1.9,2.3,.11),(-1.2,4.2,.11),(2.3,3.1,.11),(3.3,6.2,.11)): ball(*p)
# ball cart
for z in(.45,1.0):
    for a,b in(((5.2,5),(6.3,5)),((6.3,5),(6.3,5.8)),((6.3,5.8),(5.2,5.8)),((5.2,5.8),(5.2,5))): tube([(*a,z),(*b,z)],.018,st,res=1)
for x in(5.2,6.3):
    for y in(5,5.8): tube([(x,y,.06),(x,y,1.0)],.018,st,res=1)
for i in range(4):
    for j in range(3): ball(5.35+i*.25,5.13+j*.25,.6+R.uniform(0,.05)); ball(5.4+i*.24,5.15+j*.24,.83)
# outside glow
world('#dbe8f8',1.5); sun(-66,38,8,'#ffdfa8',.6)
for y in(3,10,17): area(0,y,6.1,10,5,220,'#fff0dc')
camera((0,-2.6,1.65),.62,.5,.47)
render('gym',W,S)
