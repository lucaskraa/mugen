const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const dir=path.resolve(__dirname,'..');
const context2d=new Proxy({}, {get:(obj,k)=>k in obj?obj[k]:(()=>{}),set:(obj,k,v)=>(obj[k]=v,true)});
class Element {
 constructor(){this.children=[];this.value='train';this.classList={toggle(){}};}
 querySelector(k){return this[k]||=(new Element());}
 append(...els){this.children.push(...els);}
 replaceChildren(...els){this.children=els;}
 getContext(){return context2d;}
 addEventListener(){} focus(){} setPointerCapture(){}
}
const els={};
const document={querySelector:s=>els[s]||=(new Element()),createElement:()=>new Element(),createTextNode:x=>x,querySelectorAll:()=>[],addEventListener(){}};
document.querySelector('#stage').value='0';
class Image {set src(v){this._src=v;if(typeof v==='string'&&v.startsWith('assets/yoh/')){if(!fs.existsSync(path.join(dir,v.split('?')[0])))this.onerror?.();else this.onload?.();}}get src(){return this._src;}}
const sandbox={document,Image,console,navigator:{getGamepads:()=>[]},requestAnimationFrame(){},addEventListener(){},alert(){},setTimeout,clearTimeout};sandbox.window=sandbox;
const ctx=vm.createContext(sandbox);
for (const f of ['yoh-combat.js','yoh-sprites.js','engine4.js'])vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),ctx,{filename:f});
const test="()=>{\n  const check=(ok,msg)=>{if(!ok)throw Error(msg)};\n  const report=[];\n  document.querySelector('#mode').value='train'; pick=[0,1]; start(); paused=true; mode='train';roundState='fight'; let [p,q]=players;\n  const reset=()=>{p.act=null;p.buffer=null;p.stun=p.guardStun=p.fall=p.knockTicks=p.hitFlash=0;p.energy=100;p.y=FLOOR;p.vy=p.vx=0;p.dir=1;p.x=200;q.x=245;q.y=FLOOR;q.vx=q.vy=0;q.stun=q.fall=q.knockTicks=q.hitFlash=0;q.block=false;q.act=null;q.hp=100;q.damage=0;q.energy=100;shots=[];cinematic=null;hitstop=0;};\n  const play=(k)=>{let used=new Set();check(begin(p,q,k),'cannot begin '+p.aw+'/'+k);const s=p.act.spec;for(let i=0;i<s.start+s.active+s.rec;i++){if(p.act){let st=YohSprites.state(p,frame);used.add(st.name);updateAttack(p,q);}}check(!p.act,'act not complete '+s.name);return {name:s.name,anim:s.anim,damage:q.damage,states:[...used]};};\n  reset();\n  for(let f=0;f<=6;f++){\n    check(p.aw===f,'form mismatch '+f);\n    for(let k of [0,1,2,3,4]){\n      reset();let r=play(k);check(r.states.includes(r.anim),'render missing '+r.anim);if([0,1,4].includes(k))check(r.damage>0,'no damage '+r.name);report.push([f,k,r.name,r.anim,Math.round(r.damage)]);\n    }\n    if(f<6){reset();let r=play(5);check(p.aw===f+1,'transition not committed');report.push([f,5,r.anim]);}\n  }\n  check(p.aw===6,'max form');reset();check(!begin(p,q,5),'max form unexpectedly progresses');reset();play(6);check(p.aw===0,'return failed');\n  for(let k of [7,8,9,10,11,12,13,14,15,16]){\n    reset();let r=play(k);check(r.states.includes(r.anim),'render missing '+r.anim);report.push([0,k,r.name,r.anim,Math.round(r.damage)]);\n  }\n  reset(); begin(p,q,10);for(let i=0;i<5;i++)updateAttack(p,q);const hp=p.hp;check(hit(q,p,20)===false&&p.hp===hp,'evade failed');\n  reset();begin(p,q,12);for(let i=0;i<6;i++)updateAttack(p,q);check(hit(q,p,20)===false&&q.damage>0,'counter failed');\n  reset();p.aw=3;begin(p,q,3);for(let i=0;i<9;i++)updateAttack(p,q);const dmg=p.damage;hit(q,p,10);check(p.damage-dmg<3,'shield failed');\n  reset();p.aw=6;begin(p,q,3);shots.push({owner:q,x:p.x+90,y:p.y-65,life:90,age:0,delay:0,vx:0});for(let i=0;i<12;i++)updateAttack(p,q);check(shots.length===0&&q.energy<100,'nullification failed');\n  reset();p.aw=0;p.energy=0;check(!begin(p,q,5),'energy cost bypassed');\n  reset();p.aw=6;p.act=null;paused=false;render();paused=true;\n  return report;\n }";
const report=vm.runInContext('('+test+')()',ctx);
console.log('move trials',report.length);console.log('Forms, attacks and utility moves completed.');
assert(Object.values(sandbox.YohSprites.status()).every(x=>x==='ready'));
console.log('ALL SHEETS READY:',Object.keys(sandbox.YohSprites.status()).length);
vm.runInContext(`
paused=false;newRound();roundState='fight';players[0].energy=100;keyAction('p',true);step();keyAction('p',false);for(let i=0;i<45;i++)step();
if(players[0].aw!==1)throw Error('P failed');
keyAction('s',true);step();keyAction('s',false);for(let i=0;i<35;i++)step();if(players[0].aw!==0)throw Error('S failed');
keyAction('l',true);step();keyAction('l',false);if(players[0].act?.spec.anim!=='low')throw Error('L failed');
render();
`,ctx);
console.log('KEYBOARD & RENDER SMOKE PASS');

vm.runInContext(`
  paused=false; newRound();roundState='fight';let [a,b]=players;a.x=180;b.x=260;a.energy=100;a.dir=1;
  begin(a,b,2);for(let i=0;i<70;i++)step();if(b.damage<=0)throw Error('Ko-Oni projectile never landed');
  newRound();roundState='fight';[a,b]=players;a.x=200;b.x=250;a.energy=100;a.dir=1; b.block=true;
  if(!begin(a,b,11))throw Error('throw not started');for(let i=0;i<13;i++)updateAttack(a,b);if(b.damage<5)throw Error('throw did not bypass guard');
  newRound();roundState='fight';[a,b]=players;a.energy=100;begin(a,b,5);for(let i=0;i<8;i++)updateAttack(a,b);hit(b,a,7);if(a.aw!==0||a.act)throw Error('interrupted transformation applied');
  mode='local';pick=[0,0];newRound();roundState='fight';players[1].energy=100;keyAction('6',true);step();keyAction('6',false);for(let i=0;i<42;i++)step();if(players[1].aw!==1)throw Error('J2 transformation failed');
  keyAction('arrowright',true);keyAction('6',true);step();keyAction('6',false);keyAction('arrowright',false);for(let i=0;i<40;i++)step();if(players[1].aw!==0)throw Error('J2 return failed');
  mode='cpu';pick=[0,1];newRound();roundState='fight';for(let i=0;i<1200;i++){step();render();for(let p of players)if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isFinite(p.hp))throw Error('invalid fighter state');}
`,ctx);
console.log('PROJECTILE, THROW, TRANSFORM INTERRUPT, P2 AND ENDURANCE PASS');

const manifest=JSON.parse(fs.readFileSync(path.join(dir,'assets/yoh/manifest.json'),'utf8'));
for(const [name,m] of Object.entries(manifest)){
 assert(m.rects.length===6&&m.anchors.length===6,name);
 for(const [i,[x,y,w,h]] of m.rects.entries()){const sx=i%3*256+x,sy=Math.floor(i/3)*256+y;assert(sx>=0&&sy>=0&&w>0&&h>0&&sx+w<=768&&sy+h<=512,name+' crop out of bounds');}
}
vm.runInContext(`
  mode='train';pick=[0,1];newRound();roundState='fight';paused=false;let [p,q]=players;p.x=200;q.x=500;
  keyAction('d',true);for(let i=0;i<12;i++)step();
  if(p.dir!==1||p.moveDir!==1||YohSprites.state(p,frame).name!=='walk')throw Error('forward locomotion');
  for(let i=0;i<25;i++)step();
  if(YohSprites.state(p,frame).name!=='run')throw Error('forward run');
  keyAction('d',false);keyAction('a',true);step();
  if(p.moveTicks!==1||p.moveDir!==-1||p.dir!==1)throw Error('direction change reset');
  for(let i=0;i<40;i++)step();
  if(YohSprites.state(p,frame).name!=='run'||YohSprites.state(p,frame).face!==-1||p.dir!==1)throw Error('retreat must mirror and use forward gait');
  keyAction('a',false);step();if(p.move||p.moveTicks)throw Error('gait not stopped');
  p.x=450;q.x=100;p.aw=6;keyAction('d',true);for(let i=0;i<6;i++)step();
  if(p.dir!==-1||p.moveDir!==1||YohSprites.state(p,frame).name!=='walk'||YohSprites.state(p,frame).face!==1)throw Error('mirrored backstep');
  keyAction('d',false);step();
  for(let f=0;f<=6;f++){p.aw=f;for(let k of [0,1,2,3,4,7,8,9,10,11,12,13,14,15,16]){
    const spec=YohCombat.spec(p,k), frames=[];for(let t=0;t<spec.start+spec.active+spec.rec;t++)frames.push(YohCombat.frame({spec,t}));
    if(frames.some((v,i)=>v<0||v>5||i&&v<frames[i-1]))throw Error('invalid clip '+spec.anim);
    if(frames[frames.length-1]!==5)throw Error('no recovery '+spec.anim);
  }}
`,ctx);
console.log('CROPS, FORWARD/BACKWARD GAIT, MIRRORED INPUT AND CLIP TIMING PASS');

vm.runInContext(`{
  mode='train';pick=[0,1];newRound();roundState='fight';paused=false;let [p,q]=players;p.x=210;q.x=500;
  // Walk both ways using the exact same pose order, with reversed draw face.
  for (const d of [1,-1]){const poses=[];for(let i=0;i<6;i++){p.move=true;p.moveTicks=10;p.moveDir=d;p.gaitDistance=i*7;const a=YohSprites.state(p,frame);if(a.face!==d||a.idx!==i)throw Error('mirrored walk frame mismatch');poses.push(a.idx);}}
  p.move=false;p.aw=0;p.act=null;p.moveTicks=0;p.gaitDistance=0;
  keyAction('a',true);keyAction('j',true);step();
  if(p.act?.spec.anim!=='light'||p.dir!==1)throw Error('movement must not change normal attack');
  for(let i=0;i<55;i++)step();if(p.act)throw Error('held attack unexpectedly repeated');
  keyAction('a',false);keyAction('j',false);
  p.x=210;q.x=500;keyAction('d',true);keyAction('k',true);step();
  if(p.act?.spec.anim!=='heavy')throw Error('movement must not change heavy attack');
  keyAction('d',false);keyAction('k',false);for(let i=0;i<50;i++)step();
}`,ctx);
console.log('MIRRORED FORWARD FRAMES, NO MOONWALK, AND INDEPENDENT ATTACK INPUT PASS');
