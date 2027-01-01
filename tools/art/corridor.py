from lib import *
import sys
W=int(sys.argv[1]);S=int(sys.argv[2]); reset(3)
X,Rr,H,Z=-1.9,1.6,2.9,24
wall=mat('#f1e8da',.85,.2,.05,1.2); dado=mat('#d6c8b5',.8,.2,.06,1.5); fr=mat('#8f8a86',.45,.5,.06); sill=mat('#d8cfc4',.6,.3,.05); floor=mat('#cdb091',.16,.5,.12,1.6,stretch=(5,.5,1),coat=.35); ceil=mat('#cfc8bf',.9,.1,.05)
base=mat('#6d5a50',.6,.3,.1); wood=mat('#9c7650',.5,.35,.2,3,stretch=(1,1,.15)); glass=mat('#9db7c8',.08,.7,.05)
box(X-.3,Rr+.3,-2,Z,-.1,0,floor); box(X-.3,Rr+.3,-2,Z,H,H+.1,ceil)
for i in range(12): box(X,Rr,-1+i*2.1,-.994+i*2.1,.0,.0012,mat('#8a674b',.5,.2,0))
# left wall with openings
y=-1.6; n=0
SILL,TOP=.95,2.62
box(X-.16,X,-2,Z,0,SILL,wall); box(X-.16,X,-2,Z,TOP,H,wall); box(X,X+.02,-2,Z,0,.12,base); box(X-.2,X+.09,-2,Z,SILL-.03,SILL+.03,sill,.008)
pitch,ww=2.6,2.2
while y<Z-2:
    box(X-.16,X+.03,y+ww,y+pitch,0,H,wall)
    g=X-.1
    for q in(0,ww/2-.03,ww-.05): box(g-.03,g+.03,y+q,y+q+.05,SILL,TOP,fr)
    for zz in(SILL+.02,1.98,TOP-.05): box(g-.036,g+.036,y,y+ww,zz,zz+.05,fr)
    for q in(.25,.75): box(g-.02,g+.02,y+ww*q-.012,y+ww*q+.012,SILL,1.98,fr)
    y+=pitch
# right wall + doors
box(Rr,Rr+.15,-2,Z,0,H,wall); box(Rr-.02,Rr,-2,Z,0,.12,base); box(Rr-.012,Rr,-2,Z,.12,.95,dado)
for y in(5.6,10.2,15):
    box(Rr-.05,Rr,y-.08,y+1.98,0,2.72,mat('#a89a8b',.6,.3,.05)); 
    for q in(0,.93):
        box(Rr-.07,Rr-.03,y+.04+q,y+.94+q,.03,2.08,wood); box(Rr-.078,Rr-.06,y+.16+q,y+.82+q,1.0,1.92,glass)
        box(Rr-.07,Rr-.04,y+.04+q,y+.94+q,2.18,2.64,glass)
for y in(7.9,12.5,17.3):
    box(Rr-.03,Rr,y,y+1.9,1.1,2.6,fr); 
    for q in(.05,.98): box(Rr-.04,Rr-.02,y+q,y+q+.87,1.16,2.54,glass)
# notice board
box(Rr-.05,Rr,2.3,4.7,1.0,2.25,wood); box(Rr-.058,Rr-.03,2.37,4.63,1.07,2.18,mat('#3f6f5c',.9,.1,.1,8))
for y,z,a,b,c in((2.5,1.25,.42,.6,'#fbf7ea'),(3.05,1.5,.36,.5,'#f6dbe2'),(3.05,1.14,.36,.28,'#fbf7ea'),(3.55,1.2,.42,.62,'#dce8f2'),(4.1,1.35,.36,.5,'#fdf3cf')): 
    box(Rr-.064,Rr-.05,y,y+a,z,z+b,mat(c,.9,.1,0)); 
    for k in range(5): box(Rr-.066,Rr-.05,y+.05,y+a-.06-(k%3)*.04,z+b-.1-k*.06,z+b-.09-k*.06,mat('#8d8f9c',.9,.1,0))
# end: landing, stairs, big window
box(X-.3,Rr+.3,Z+3,Z+3.1,0,1.9,wall); box(X-.3,Rr+.3,Z+3,Z+3.1,2.75,3.4,wall); box(X-.3,Rr+.3,Z,Z+3.2,H+.1,H+.2,ceil)
for i in range(9): box(X+.25,Rr-.25,Z-1+i*.32,Z+3,0,.15*(i+1),mat('#cbbda9' if i%2 else '#dccfbc',.7,.2,.05))
for x in(X,-.75,.45,Rr): box(x-.04,x+.04,Z+2.98,Z+3.06,1.9,2.75,fr)
# ceiling lights
for i in range(8):
    y=1+i*3; box(-.45,-.05,y,y+1.2,H-.05,H,mat('#f3f1ea',.6,.2,0)); box(-.42,-.08,y+.03,y+1.17,H-.06,H-.049,mat('#fffaf0',emit=1.3))
# far students
def stu(x,y,g,rot=0):
    nv=mat('#2b3550',.85,.1,.05); sk=mat('#f0cdb8',.7,.2,0); hr=mat('#3a2624' if g else '#1f1d26',.5,.4,0); sk2=mat('#4b5068',.85,.1,.05)
    h=1.58 if g else 1.72; leg=.48*h
    for s in(-1,1):
        cyl(x+s*.085,y+s*.05,.05,leg+.05,.05 if g else .075,sk if g else mat('#353948',.85,.1,0),.065 if g else .09); cyl(x+s*.085,y+s*.05,.05,.36 if g else .06,.056 if g else .07,mat('#20222e',.8,.1,0)); box(x+s*.085-.05,x+s*.085+.05,y-.08+s*.05,y+.14+s*.05,0,.07,mat('#2a2022',.5,.3,0),.02)
        tube(smoothpts([(x+s*.17,y,.80*h),(x+s*.24,y+.01,.66*h),(x+s*.23,y+.04,.47*h)]),.055,nv,.045); sphere(x+s*.23,y+.05,.455*h,.045,sk)
    if g: cyl(x,y,leg-.14,.62*h,.24,sk2,.14,seg=18)
    cyl(x,y,.5*h,.78*h,.15 if g else .17,nv,.18 if g else .215); sphere(x,y,.775*h,.19 if g else .22,nv,(1,.72,.45)); cyl(x,y,.8*h,.88*h,.05,sk)
    sphere(x,y,.925*h,.105,hr,(1,1.1,1.12)); 
    if g: sphere(x,y-.02,.885*h,.115,hr,(1.02,.9,1.1))
stu(.2,11.5,True); stu(.75,11.7,True); stu(-.35,16,False); stu(.15,20.4,False)
# outside
world('#a9ccf2',1.0); sun(-52,31,8,'#ffe0b0',.5)
for yy in (2,8,14,20): area(-.2,yy,2.8,2.6,5,20,'#fff0dc')
area(X+.15,10,1.8,1.6,22,150,'#e6ecfa',(0,math.radians(-90),0))
sk=sky_img('s',[(0,'#4f9be0'),(.45,'#8cc6f1'),(.8,'#d5ecf8'),(1,'#eef6f6')],amt=.5,seed=5)
backdrop(sk,-60,20,14,150,1.0,math.radians(60))
for k,(x,y) in enumerate([(-6.4,4.4),(-6.6,9),(-6.4,14),(-6.6,20),(-10,10),(-10,1)]): tree((x,y,-3.2),8.8,(0,0),4.2,1.15,.07,.2,seed=20+k,pf=lambda p:p[0]<X-1.0)
R.seed(4); leaves(sum([bush((-5.5+R.uniform(-1,1),y,-.6),1.3,900) for y in range(0,24,2)],[]),.12)
petals(60,(X+.1,Rr-.3),(1,9),.004,.035)
camera((-.05,-.2,1.5),.52,.665,.37)
render('corridor',W,S)
