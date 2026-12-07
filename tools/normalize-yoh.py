"""Recalculate trimmed frame rectangles from the existing sprite sheets.
No character artwork is generated. Root overrides are measured from the
fighter's stance, not from weapon/spirit pixels.
"""
import json
from pathlib import Path
from PIL import Image
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
manifest=ROOT/'assets/yoh/manifest.json'
m=json.loads(manifest.read_text())
# Measured correction for cells where the effects contaminated the old pivot.
# X is the centre of the character's stance (not the full sprite width).
roots={
 'light':{3:(122,245),4:(120,245)},
 'heavy':{2:(126,241),3:(120,243),4:(120,240)},
 'missile':{2:(122,234),3:(112,234),4:(130,232)},
 'daiGokojin':{3:(108,238),4:(87,229)},
 'gokojin100':{2:(99,237),3:(94,237),4:(103,237)},
 'gokojin':{2:(99,237),3:(112,226),4:(104,226)},
 'byakkouGuard':{4:(111,227)},
 'mumumyoyakumu':{1:(77,201),2:(82,197),3:(79,194),4:(91,195),5:(92,199)},
 'airSlash':{3:(119,220)},
 'throw':{2:(112,237),4:(117,236)},
 'overSoul':{4:(82,239),5:(67,239)},
}
# Rear-sandal coordinates measured on the original cells. These tracks
# preserve the planted rear foot during an attack rather than re-centering
# the whole weapon/stance each time the sword is extended.
rear_feet={
 'light':[80,64,54,34,46,82],
 'medium':[80,68,74,42,42,80],
 'heavy':[80,66,46,56,56,80],
 'low':[72,50,76,58,44,80],
 'ultimate':[80,54,60,44,22,80],
 'spiritLight':[76,56,46,32,18,76],
 'spiritRise':[68,60,56,40,46,64],
 'spiritWave':[68,64,54,32,20,68],
 'throw':[76,56,38,50,32,78],
}
# Matching body height, excluding the summoned spirit and sword silhouette.
scales={'giant':.97,'goldGiant':1.05,'nullify':.91,'mumumyoyakumu':.98}
# The idle and walk atlas pitches have different margins. Feet must remain
# on the same physical floor; preserve the intentional airborne run poses.
for name,v in m.items():
    if name in scales:v['scale']=scales[name]
    for i,xy in roots.get(name,{}).items():v['anchors'][i]=list(xy)
    if name in rear_feet:
        for i,foot_x in enumerate(rear_feet[name]):
            # Keep the rear sandal approximately 20 logical pixels behind
            # the collision origin; the front leg is free to extend.
            v['anchors'][i][0]=round(foot_x+20/v['scale'],1)
    im=Image.open(ROOT/'assets/yoh'/f'{name}.webp').convert('RGBA')
    alpha=np.asarray(im)[:,:,3]
    def gap(projection,expected,radius,penalty):
        # Find the nearest genuinely empty separator, including when artwork
        # crosses an imaginary 256-pixel cell boundary.
        smooth=np.convolve(projection,[.2,.3,0,.3,.2],mode='same')
        choices=np.arange(expected-radius,expected+radius+1)
        return int(choices[np.argmin(smooth[choices]+np.abs(choices-expected)*penalty)])
    row=gap((alpha>24).sum(1),256,42,.08)
    v['rects']=[]
    for i in range(6):
        nominal_x,nominal_y=i%3*256,i//3*256
        y0,y1=(0,row) if i<3 else (row,512)
        projection=(alpha[y0:y1]>24).sum(0)
        boundaries=[0,gap(projection,256,65,.035),gap(projection,512,65,.035),768]
        x0,x1=boundaries[i%3:i%3+2]
        yy,xx=np.where(alpha[y0:y1,x0:x1]>=24)
        if not len(xx):raise ValueError((name,i))
        l=max(x0,x0+int(xx.min())-1);r=min(x1,x0+int(xx.max())+2)
        t=max(y0,y0+int(yy.min())-1);b=min(y1,y0+int(yy.max())+2)
        # Coordinates are relative to the original cell origin so registration
        # remains the same even if a sword tip extends into the next cell.
        v['rects'].append([l-nominal_x,t-nominal_y,r-l,b-t])
        if name in rear_feet or name in ('idle','walk','hurt','guard','victory','koOni','counter','evade','fumon','nyorai'):
            v['anchors'][i][1]=b-nominal_y-1
manifest.write_text(json.dumps(m,indent=2)+'\n')
p=ROOT/'yoh-sprites.js';s=p.read_text();a=s.index('  const manifest = ');b=s.index('  const images = ',a)
p.write_text(s[:a]+'  const manifest = '+json.dumps(m,indent=2)+';\n'+s[b:])
