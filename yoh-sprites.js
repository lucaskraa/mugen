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
  },
  "medium": {
    "scale": 0.56957,
    "anchors": [
      [
        121.0,
        240.0
      ],
      [
        114.2,
        240.0
      ],
      [
        129.8,
        238.5
      ],
      [
        108.0,
        238.0
      ],
      [
        103.6,
        238.5
      ],
      [
        122.0,
        240.5
      ]
    ],
    "frames": 6
  },
  "low": {
    "scale": 0.56957,
    "anchors": [
      [
        113.5,
        241.0
      ],
      [
        117.0,
        240.5
      ],
      [
        123.2,
        240.0
      ],
      [
        118.0,
        241.0
      ],
      [
        128.5,
        240.5
      ],
      [
        121.8,
        242.5
      ]
    ],
    "frames": 6
  },
  "airSlash": {
    "scale": 0.56957,
    "anchors": [
      [
        113.5,
        238.5
      ],
      [
        115.2,
        182.0
      ],
      [
        100.5,
        217.0
      ],
      [
        177.8,
        220.5
      ],
      [
        133.0,
        227.0
      ],
      [
        126.0,
        238.5
      ]
    ],
    "frames": 6
  },
  "evade": {
    "scale": 0.56957,
    "anchors": [
      [
        122.2,
        240.5
      ],
      [
        118.8,
        240.0
      ],
      [
        125.0,
        238.0
      ],
      [
        129.8,
        238.5
      ],
      [
        117.5,
        239.5
      ],
      [
        122.5,
        240.0
      ]
    ],
    "frames": 6
  },
  "throw": {
    "scale": 0.56957,
    "anchors": [
      [
        119.0,
        239.5
      ],
      [
        104.0,
        237.0
      ],
      [
        97.5,
        237.0
      ],
      [
        111.8,
        237.5
      ],
      [
        101.8,
        236.0
      ],
      [
        124.0,
        238.5
      ]
    ],
    "frames": 6
  },
  "counter": {
    "scale": 0.56957,
    "anchors": [
      [
        122.5,
        240.0
      ],
      [
        124.8,
        239.0
      ],
      [
        121.2,
        239.0
      ],
      [
        106.5,
        239.5
      ],
      [
        120.2,
        239.0
      ],
      [
        124.5,
        241.0
      ]
    ],
    "frames": 6
  },
  "fumon": {
    "scale": 0.56957,
    "anchors": [
      [
        122.2,
        241.0
      ],
      [
        122.8,
        241.0
      ],
      [
        121.8,
        240.5
      ],
      [
        134.8,
        238.5
      ],
      [
        132.2,
        238.5
      ],
      [
        122.8,
        241.5
      ]
    ],
    "frames": 6
  },
  "koOni": {
    "scale": 0.56957,
    "anchors": [
      [
        108.0,
        243.0
      ],
      [
        109.3,
        243.0
      ],
      [
        93.2,
        241.5
      ],
      [
        80.2,
        245.0
      ],
      [
        77.5,
        244.0
      ],
      [
        86.5,
        244.0
      ]
    ],
    "frames": 6
  },
  "sankiraimon": {
    "scale": 0.56957,
    "anchors": [
      [
        121.8,
        241.5
      ],
      [
        121.5,
        241.5
      ],
      [
        121.5,
        241.5
      ],
      [
        121.5,
        242.0
      ],
      [
        121.2,
        241.5
      ],
      [
        121.5,
        241.5
      ]
    ],
    "frames": 6
  },
  "incorporate": {
    "scale": 0.58876,
    "anchors": [
      [
        102.0,
        243.0
      ],
      [
        103.0,
        243.0
      ],
      [
        103.0,
        243.0
      ],
      [
        118.2,
        243.5
      ],
      [
        110.0,
        245.0
      ],
      [
        95.8,
        239.5
      ]
    ],
    "frames": 6
  },
  "nyorai": {
    "scale": 0.56957,
    "anchors": [
      [
        121.8,
        242.5
      ],
      [
        121.8,
        242.5
      ],
      [
        122.8,
        242.5
      ],
      [
        127.5,
        239.5
      ],
      [
        119.5,
        239.5
      ],
      [
        118.8,
        239.5
      ]
    ],
    "frames": 6
  },
  "gokojin": {
    "scale": 0.57582,
    "anchors": [
      [
        117.8,
        237.5
      ],
      [
        97.8,
        237.5
      ],
      [
        83.8,
        237.5
      ],
      [
        124.2,
        226.0
      ],
      [
        103.4,
        226.5
      ],
      [
        114.0,
        227.5
      ]
    ],
    "frames": 6
  },
  "gokojin100": {
    "scale": 0.62381,
    "anchors": [
      [
        113.5,
        233.5
      ],
      [
        83.4,
        233.5
      ],
      [
        62.0,
        237.5
      ],
      [
        92.5,
        237.5
      ],
      [
        83.1,
        237.5
      ],
      [
        125.5,
        236.5
      ]
    ],
    "frames": 6
  },
  "overSoul": {
    "scale": 0.6023,
    "anchors": [
      [
        108.1,
        238.0
      ],
      [
        94.8,
        238.0
      ],
      [
        86.6,
        238.0
      ],
      [
        106.8,
        239.0
      ],
      [
        80.2,
        239.0
      ],
      [
        65.2,
        239.0
      ]
    ],
    "frames": 6
  },
  "shield": {
    "scale": 0.56344,
    "anchors": [
      [
        120.0,
        243.0
      ],
      [
        116.8,
        243.5
      ],
      [
        109.2,
        242.5
      ],
      [
        113.2,
        242.5
      ],
      [
        115.0,
        243.5
      ],
      [
        121.5,
        243.0
      ]
    ],
    "frames": 6
  },
  "haloBump": {
    "scale": 0.6093,
    "anchors": [
      [
        114.6,
        227.5
      ],
      [
        105.8,
        226.5
      ],
      [
        104.8,
        223.5
      ],
      [
        99.2,
        227.5
      ],
      [
        118.5,
        226.5
      ],
      [
        126.0,
        231.0
      ]
    ],
    "frames": 6
  },
  "missile": {
    "scale": 0.59545,
    "anchors": [
      [
        119.2,
        236.0
      ],
      [
        109.8,
        236.5
      ],
      [
        112.5,
        233.5
      ],
      [
        22.8,
        232.0
      ],
      [
        143.2,
        231.0
      ],
      [
        135.3,
        235.5
      ]
    ],
    "frames": 6
  },
  "giant": {
    "scale": 0.82,
    "anchors": [
      [
        74.5,
        238.5
      ],
      [
        74.2,
        238.5
      ],
      [
        74.5,
        238.5
      ],
      [
        77.2,
        238.5
      ],
      [
        68.2,
        238.5
      ],
      [
        68.2,
        238.5
      ]
    ],
    "frames": 6
  },
  "spiritSword": {
    "scale": 0.67179,
    "anchors": [
      [
        106.8,
        225.0
      ],
      [
        105.2,
        225.0
      ],
      [
        106.0,
        225.0
      ],
      [
        99.5,
        233.0
      ],
      [
        77.0,
        232.0
      ],
      [
        90.8,
        232.5
      ]
    ],
    "frames": 6
  },
  "daiGokojin": {
    "scale": 0.67179,
    "anchors": [
      [
        78.8,
        224.0
      ],
      [
        82.2,
        225.5
      ],
      [
        94.5,
        225.5
      ],
      [
        160.5,
        238.0
      ],
      [
        70.4,
        229.0
      ],
      [
        82.0,
        236.0
      ]
    ],
    "frames": 6
  },
  "byakkouGuard": {
    "scale": 0.73803,
    "anchors": [
      [
        134.6,
        227.5
      ],
      [
        102.2,
        227.5
      ],
      [
        119.2,
        227.5
      ],
      [
        117.5,
        228.0
      ],
      [
        75.2,
        226.5
      ],
      [
        135.0,
        227.5
      ]
    ],
    "frames": 6
  },
  "nullify": {
    "scale": 0.79394,
    "anchors": [
      [
        93.0,
        205.0
      ],
      [
        73.8,
        205.0
      ],
      [
        73.6,
        203.5
      ],
      [
        73.0,
        204.5
      ],
      [
        75.2,
        204.5
      ],
      [
        93.2,
        205.5
      ]
    ],
    "frames": 6
  },
  "mumumyoyakumu": {
    "scale": 0.82,
    "anchors": [
      [
        99.0,
        200.5
      ],
      [
        131.0,
        200.5
      ],
      [
        40.0,
        196.5
      ],
      [
        65.2,
        193.5
      ],
      [
        95.6,
        194.5
      ],
      [
        155.2,
        199.0
      ]
    ],
    "frames": 6
  },
  "goldGiant": {
    "scale": 0.82,
    "anchors": [
      [
        63.2,
        245.0
      ],
      [
        69.0,
        243.5
      ],
      [
        69.0,
        244.5
      ],
      [
        55.5,
        244.5
      ],
      [
        52.5,
        244.0
      ],
      [
        67.8,
        247.0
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
    image.src = base + name + '.webp?v=7';
  }
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const phase = (t,d) => clamp(Math.floor(t / Math.max(1,d) * 6),0,5);
  const loop = (frame, interval) => Math.floor(frame/interval)%6;
  const poseForForm = (f) => [
    {name:'idle',idx:0},{name:'spiritIdle',idx:0},{name:'incorporate',idx:5},
    {name:'overSoul',idx:5},{name:'gold',idx:5},{name:'spiritSword',idx:5},
    {name:'transform',idx:5}
  ][Math.max(0,Math.min(6,f||0))];
  function state(p, frame) {
    const f=p.aw||0;
    if (p.result) return {name:p.result,idx:phase(frame-p.resultStart,42)};
    if (p.knockTicks>0) return {name:'fall',idx:phase(42-p.knockTicks,42)};
    if (p.stun>0 || (p.hitFlash>0 && !p.block && !p.guardStun)) return {name:'hurt',idx:phase(frame-p.hitAt,20)};
    if (p.act && p.act.spec.anim) {
      const a=p.act,s=a.spec;
      if(s.kind==='counter'&&!a.counterTriggered&&a.t>=s.start&&a.t<s.start+s.active)return {name:s.anim,idx:1};
      return {name:s.anim,idx:window.YohCombat.frame(a)};
    }
    if(p.block||p.guardStun){
      if(f===6)return {name:'byakkouGuard',idx:Math.min(3,Math.floor(Math.max(0,frame-p.guardAt)/3))};
      if(f===4||f===5||f===3)return {name:'shield',idx:Math.min(3,Math.floor(Math.max(0,frame-p.guardAt)/3))};
      return {name:'guard',idx:Math.min(3,Math.floor(Math.max(0,frame-p.guardAt)/3)),overlay:f===1};
    }
    if(p.y<292){
      if(f>=3)return {...poseForForm(f),air:true};
      return {name:'jump',idx:phase(frame-p.jumpAt,44),overlay:f===1};
    }
    if(p.move){
      // Retain the spiritual weapon in powered modes; use the matching thrust poses.
      if(f===4)return {name:'missile',idx:[1,2,1,4][loop(p.moveTicks,5)%4],moving:true};
      if(f===3)return {name:'overSoul',idx:[4,5,4,5][loop(p.moveTicks,5)%4],moving:true};
      if(f===5)return {name:'daiGokojin',idx:[0,1,5,1][loop(p.moveTicks,5)%4],moving:true};
      if(f===6)return {name:'byakkou',idx:[0,1,2,1][loop(p.moveTicks,5)%4],moving:true};
      return {name:p.moveTicks<12?'walk':'run',idx:loop(p.moveTicks,p.moveTicks<12?3:4),overlay:f===1};
    }
    if(f===0||f===1)return {name:f===1?'spiritIdle':'idle',idx:loop(frame,12)};
    return poseForForm(f);
  }
  function draw(c,p,x,y,dir,frame) {
    const a=state(p,frame);
    const item=images[a.name];
    if(!item?.ready) return false;
    const m=manifest[a.name], idx=clamp(a.idx,0,5), [ax,ay]=m.anchors[idx];
    const scale=m.scale * p.d.height / 131;
    c.save();
    c.translate(Math.round(x),Math.round(y-(a.moving?Math.sin(frame*.35)*1.6:0)));
    c.scale(dir,1);
    if(a.moving&&p.aw!==4)c.transform(1,0,-.06,1,0,0);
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
