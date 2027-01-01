"""計算結果（out/*.exr）に輪郭線と色の調子を加え，fin/bg/*.webp に書き出す"""
import os
from post import *
CFG={'room':dict(exp=1.15,sat=1.0),'slope':dict(exp=.92,sat=1.06),'classroom':dict(exp=1.08,sat=1.0),'corridor':dict(exp=1.08,sat=1.0),'courtyard_gold':dict(exp=1.0,sat=1.05,bloom=.5),'courtyard_late':dict(exp=1.0,sat=1.05),'desk':dict(exp=1.05,sat=1.0),'library':dict(exp=1.1,sat=1.0),'gym':dict(exp=1.08,sat=1.0)}
os.makedirs('fin/bg',exist_ok=True)
for n,k in CFG.items():
    if os.path.exists(f'out/{n}.exr'): s,_,_=post(n,**k); Image.fromarray((s*255).astype('uint8')).resize((1920,1080),3).save(f'fin/bg/{n}.webp',quality=86,method=6)
