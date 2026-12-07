"""Recalculate trimmed frame rectangles from the existing sprite sheets.
No character artwork is generated. Root overrides are measured from the
fighter's stance, not from weapon/spirit pixels.
"""
import json
from pathlib import Path
from PIL import Image
from collections import deque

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
# Matching body height, excluding the summoned spirit and sword silhouette.
scales={'giant':.97,'goldGiant':1.05,'nullify':.91,'mumumyoyakumu':.98}
# The idle and walk atlas pitches have different margins. Feet must remain
# on the same physical floor; preserve the intentional airborne run poses.
for name,v in m.items():
    if name in scales:v['scale']=scales[name]
    for i,xy in roots.get(name,{}).items():v['anchors'][i]=list(xy)
    im=Image.open(ROOT/'assets/yoh'/f'{name}.webp').convert('RGBA')
    v['rects']=[]
    for i in range(6):
        x,y=i%3*256,i//3*256
        a=im.crop((x,y,x+256,y+256)).getchannel('A')
        # Ignore detached slivers of adjacent cells when a safe rectangular
        # trim is possible; keep genuine airborne sparks and sword effects.
        mask=a.point(lambda p:255 if p>=32 else 0)
        bbox=mask.getbbox()
        if not bbox:raise ValueError((name,i))
        # Connected components via flood fill, on a 2x subsampled mask.
        sm=mask.resize((128,128),Image.Resampling.NEAREST)
        pix=sm.load();seen=set(); components=[]
        for yy in range(128):
            for xx in range(128):
                if not pix[xx,yy] or (xx,yy) in seen:continue
                q=deque([(xx,yy)]);seen.add((xx,yy));n=0;l=r=xx;t=b=yy
                while q:
                    u,w=q.popleft();n+=1;l=min(l,u);r=max(r,u);t=min(t,w);b=max(b,w)
                    for du,dw in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(-1,1),(1,-1)):
                        z=(u+du,w+dw)
                        if 0<=z[0]<128 and 0<=z[1]<128 and z not in seen and pix[z]:seen.add(z);q.append(z)
                components.append((n,l,t,r,b))
        main=max(components)
        keep=[c for c in components if c[0]>=max(6,main[0]*.004) and not (c[0]<main[0]*.11 and (c[1]<=1 or c[3]>=126) and (c[3]-c[1]<12))]
        if keep:
            l=max(bbox[0],min(c[1] for c in keep)*2-4)
            r=min(bbox[2],max(c[3] for c in keep)*2+6)
            t=bbox[1];b=bbox[3]
        else:l,t,r,b=bbox
        l=max(0,l-1);t=max(0,t-1);r=min(256,r+1);b=min(256,b+1)
        if name=='light' and i==4: l=max(l,30);r=min(r,230) # adjacent slash sliver
        v['rects'].append([l,t,r-l,b-t])
manifest.write_text(json.dumps(m,indent=2)+'\n')
p=ROOT/'yoh-sprites.js';s=p.read_text();a=s.index('  const manifest = ');b=s.index('  const images = ',a)
p.write_text(s[:a]+'  const manifest = '+json.dumps(m,indent=2)+';\n'+s[b:])
