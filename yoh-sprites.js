/* Yoh Asakura: approved 6-frame sprite sheets. Each sheet is a 3×2 atlas. */
(() => {
  'use strict';
  const manifest = {
  "idle": {
    "scale": 0.5574468085106383,
    "anchors": [
      [
        123.5,
        245.0
      ],
      [
        122.5,
        244.5
      ],
      [
        124.0,
        242.5
      ],
      [
        124.0,
        244.5
      ],
      [
        124.0,
        245.0
      ],
      [
        124.0,
        245.0
      ]
    ],
    "frames": 6
  },
  "walk": {
    "scale": 0.5695652173913044,
    "anchors": [
      [
        117.5,
        239.0
      ],
      [
        117.5,
        239.0
      ],
      [
        115.0,
        238.5
      ],
      [
        117.5,
        242.0
      ],
      [
        117.5,
        242.0
      ],
      [
        120.0,
        242.0
      ]
    ],
    "frames": 6
  },
  "run": {
    "scale": 0.5822222222222222,
    "anchors": [
      [
        125.0,
        243.0
      ],
      [
        120.0,
        243.0
      ],
      [
        123.0,
        244.0
      ],
      [
        121.0,
        245.0
      ],
      [
        121.0,
        245.5
      ],
      [
        121.5,
        245.5
      ]
    ],
    "frames": 6
  },
  "jump": {
    "scale": 0.5914221218961625,
    "anchors": [
      [
        132.5,
        230.0
      ],
      [
        135.0,
        230.0
      ],
      [
        135.0,
        230.0
      ],
      [
        130.0,
        237.5
      ],
      [
        130.0,
        237.5
      ],
      [
        135.0,
        246.0
      ]
    ],
    "frames": 6
  },
  "light": {
    "scale": 0.5458333333333333,
    "anchors": [
      [
        121.0,
        246.5
      ],
      [
        121.0,
        246.5
      ],
      [
        119.5,
        244.5
      ],
      [
        105.5,
        245.0
      ],
      [
        132.0,
        245.0
      ],
      [
        125.0,
        245.0
      ]
    ],
    "frames": 6
  },
  "heavy": {
    "scale": 0.5574468085106383,
    "anchors": [
      [
        123.0,
        242.0
      ],
      [
        123.0,
        241.0
      ],
      [
        131.0,
        241.0
      ],
      [
        117.5,
        243.5
      ],
      [
        114.0,
        240.0
      ],
      [
        122.5,
        243.0
      ]
    ],
    "frames": 6
  },
  "ultimate": {
    "scale": 0.5515789473684211,
    "anchors": [
      [
        123.0,
        244.0
      ],
      [
        123.5,
        239.0
      ],
      [
        129.0,
        240.0
      ],
      [
        109.0,
        243.5
      ],
      [
        116.0,
        245.0
      ],
      [
        122.5,
        243.0
      ]
    ],
    "frames": 6
  },
  "guard": {
    "scale": 0.5515789473684211,
    "anchors": [
      [
        123.0,
        245.0
      ],
      [
        117.5,
        245.0
      ],
      [
        120.5,
        240.0
      ],
      [
        111.0,
        245.5
      ],
      [
        120.0,
        245.0
      ],
      [
        121.0,
        245.0
      ]
    ],
    "frames": 6
  },
  "fall": {
    "scale": 0.5822222222222222,
    "anchors": [
      [
        120.5,
        232.0
      ],
      [
        126.0,
        232.0
      ],
      [
        127.5,
        232.0
      ],
      [
        121.0,
        232.5
      ],
      [
        122.5,
        232.5
      ],
      [
        122.5,
        233.5
      ]
    ],
    "frames": 6
  },
  "hurt": {
    "scale": 0.5574468085106383,
    "anchors": [
      [
        122.5,
        245.0
      ],
      [
        123.0,
        244.0
      ],
      [
        123.0,
        244.5
      ],
      [
        122.5,
        243.5
      ],
      [
        122.5,
        243.0
      ],
      [
        122.5,
        243.0
      ]
    ],
    "frames": 6
  },
  "victory": {
    "scale": 0.5574468085106383,
    "anchors": [
      [
        122.5,
        245.0
      ],
      [
        122.5,
        245.0
      ],
      [
        122.5,
        245.0
      ],
      [
        122.5,
        245.0
      ],
      [
        122.5,
        245.0
      ],
      [
        122.5,
        245.0
      ]
    ],
    "frames": 6
  },
  "defeat": {
    "scale": 0.5458333333333333,
    "anchors": [
      [
        122.5,
        250.0
      ],
      [
        122.5,
        250.0
      ],
      [
        125.0,
        248.5
      ],
      [
        122.5,
        243.0
      ],
      [
        123.0,
        243.5
      ],
      [
        123.0,
        243.5
      ]
    ],
    "frames": 6
  },
  "summon": {
    "scale": 0.5733041575492341,
    "anchors": [
      [
        117.5,
        241.0
      ],
      [
        117.5,
        241.0
      ],
      [
        120.0,
        241.0
      ],
      [
        119.5,
        249.0
      ],
      [
        119.5,
        249.0
      ],
      [
        119.5,
        249.0
      ]
    ],
    "frames": 6
  },
  "spiritIdle": {
    "scale": 0.5887640449438202,
    "anchors": [
      [
        101.0,
        247.0
      ],
      [
        101.0,
        247.0
      ],
      [
        101.0,
        247.0
      ],
      [
        101.0,
        245.0
      ],
      [
        101.0,
        245.0
      ],
      [
        101.0,
        245.0
      ]
    ],
    "frames": 6
  },
  "spiritLight": {
    "scale": 0.655,
    "anchors": [
      [
        110.0,
        240.0
      ],
      [
        110.0,
        240.0
      ],
      [
        112.5,
        240.0
      ],
      [
        100.0,
        240.5
      ],
      [
        115.0,
        240.5
      ],
      [
        112.5,
        240.5
      ]
    ],
    "frames": 6
  },
  "spiritRise": {
    "scale": 0.793939393939394,
    "anchors": [
      [
        98.5,
        242.5
      ],
      [
        110.0,
        242.5
      ],
      [
        119.5,
        242.5
      ],
      [
        107.5,
        245.0
      ],
      [
        117.5,
        245.0
      ],
      [
        110.0,
        245.0
      ]
    ],
    "frames": 6
  },
  "spiritWave": {
    "scale": 0.6313253012048192,
    "anchors": [
      [
        103.5,
        242.0
      ],
      [
        110.0,
        241.0
      ],
      [
        112.5,
        241.0
      ],
      [
        103.0,
        245.5
      ],
      [
        112.5,
        245.5
      ],
      [
        110.0,
        245.5
      ]
    ],
    "frames": 6
  },
  "dismiss": {
    "scale": 0.6501240694789082,
    "anchors": [
      [
        105.5,
        252.0
      ],
      [
        105.5,
        252.0
      ],
      [
        105.5,
        252.0
      ],
      [
        105.5,
        251.5
      ],
      [
        105.5,
        251.5
      ],
      [
        105.5,
        251.5
      ]
    ],
    "frames": 6
  },
  "gold": {
    "scale": 0.5574468085106383,
    "anchors": [
      [
        122.5,
        245.0
      ],
      [
        122.5,
        245.0
      ],
      [
        122.5,
        245.0
      ],
      [
        122.5,
        245.0
      ],
      [
        122.5,
        245.0
      ],
      [
        122.5,
        245.0
      ]
    ],
    "frames": 6
  },
  "byakkou": {
    "scale": 0.6894736842105263,
    "anchors": [
      [
        125.0,
        229.5
      ],
      [
        125.5,
        229.5
      ],
      [
        130.0,
        229.5
      ],
      [
        112.5,
        227.0
      ],
      [
        112.5,
        227.0
      ],
      [
        127.5,
        227.0
      ]
    ],
    "frames": 6
  },
  "transform": {
    "scale": 0.6238095238095238,
    "anchors": [
      [
        112.5,
        237.0
      ],
      [
        112.5,
        237.0
      ],
      [
        112.5,
        237.0
      ],
      [
        112.5,
        241.0
      ],
      [
        112.5,
        241.0
      ],
      [
        112.5,
        241.0
      ]
    ],
    "frames": 6
  },
  "finish": {
    "scale": 0.7081081081081081,
    "anchors": [
      [
        126.0,
        228.0
      ],
      [
        126.5,
        228.0
      ],
      [
        130.0,
        228.0
      ],
      [
        109.0,
        223.0
      ],
      [
        111.5,
        223.0
      ],
      [
        127.5,
        223.0
      ]
    ],
    "frames": 6
  },
  "return": {
    "scale": 0.6238095238095238,
    "anchors": [
      [
        125.0,
        235.0
      ],
      [
        125.0,
        235.0
      ],
      [
        125.0,
        235.0
      ],
      [
        125.0,
        234.0
      ],
      [
        125.0,
        234.0
      ],
      [
        125.0,
        234.0
      ]
    ],
    "frames": 6
  }
};
  const images = {};
  const base = 'assets/yoh/';
  for (const name of [...Object.keys(manifest), 'spirit-layer']) {
    const image = new Image();
    const item = images[name] = {image, ready:false, failed:false};
    image.onload = () => { item.ready = true; };
    image.onerror = () => { item.failed = true; console.warn('Yoh sprite unavailable:',name); };
    image.src = base + name + '.webp?v=6';
  }
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const phase = (t,d) => clamp(Math.floor(t / Math.max(1,d) * 6),0,5);
  const loop = (frame, interval) => Math.floor(frame/interval)%6;
  function state(p, frame) {
    if (p.result) return {name:p.result,idx:phase(frame-p.resultStart,42)};
    if (p.knockTicks>0) return {name:'fall',idx:phase(42-p.knockTicks,42)};
    if (p.stun>0 || (p.hitFlash>0 && !p.block && !p.guardStun)) return {name:'hurt',idx:phase(frame-p.hitAt,20)};
    if (p.act && p.act.spec.anim) {
      const {spec:s,t} = p.act;
      if (s.anim==='spiritUltimate') {
        if(t<24)return {name:'gold',idx:phase(t,24)};
        if(t<54)return {name:'transform',idx:phase(t-24,30)};
        if(t<80)return {name:'byakkou',idx:phase(t-54,26)};
        if(t<114)return {name:'finish',idx:phase(t-80,34)};
        return {name:'return',idx:phase(t-114,30)};
      }
      return {name:s.anim,idx:phase(t,s.start+s.active+s.rec)};
    }
    if(p.block||p.guardStun) return {name:'guard',idx:Math.min(3,Math.floor(Math.max(0,frame-p.guardAt)/3)),overlay:!!p.aw};
    if(p.y<292) return {name:'jump',idx:phase(frame-p.jumpAt,44),overlay:!!p.aw};
    if(p.move) return {name:p.moveTicks<12?'walk':'run',idx:loop(p.moveTicks, p.moveTicks<12?3:4),overlay:!!p.aw};
    return {name:p.aw?'spiritIdle':'idle',idx:loop(frame,12)};
  }
  function draw(c,p,x,y,dir,frame) {
    const a=state(p,frame);
    const item=images[a.name];
    if(!item?.ready) return false;
    const m=manifest[a.name], idx=clamp(a.idx,0,5), [ax,ay]=m.anchors[idx];
    const scale=m.scale * p.d.height / 131;
    c.save();
    c.translate(Math.round(x),Math.round(y));
    c.scale(dir,1);
    if(a.overlay&&images['spirit-layer'].ready){
      c.save();c.globalAlpha=.86;
      c.drawImage(images['spirit-layer'].image,-44,-153+Math.sin(frame*.09)*2,160,160);
      c.restore();
    }
    c.drawImage(item.image,(idx%3)*256,Math.floor(idx/3)*256,256,256,Math.round(-ax*scale),Math.round(-ay*scale),Math.round(256*scale),Math.round(256*scale));
    c.restore();return true;
  }
  window.YohSprites = {state, draw, status:()=>Object.fromEntries(Object.entries(images).map(([name,v])=>[name,v.failed?'error':v.ready?'ready':'loading']))};
})();
