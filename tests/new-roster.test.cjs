const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
function makeEnv(){
 const drawCalls=[];
 const ctx=new Proxy({drawImage:(...a)=>drawCalls.push(a),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:20})},{get(o,k){return k in o?o[k]:(()=>{})}});
 class El{
  constructor(tag='div'){this.tagName=tag;this.children=[];this.style={setProperty(){}};this.dataset={};this.hidden=false;this.value='train';this.width=300;this.height=420;this.classList={toggle(){},add(){},remove(){},contains(){return false}};this.queries=new Map();}
  append(...els){this.children.push(...els);for(const e of els)if(typeof e==='object')e.parentElement=this;}
  prepend(...els){this.children.unshift(...els);for(const e of els)if(typeof e==='object')e.parentElement=this;}
  replaceChildren(...els){this.children=[];this.append(...els)}
  querySelector(s){if(!this.queries.has(s))this.queries.set(s,new El(s));return this.queries.get(s)}
  querySelectorAll(s){return []}
  getContext(){return ctx} addEventListener(){} setAttribute(k,v){this[k]=v} getAttribute(k){return this[k]} focus(){} click(){this.onclick?.()} toDataURL(){return 'data:image/png;base64,AAAA'}
 }
 class Image extends El{constructor(){super('img');this.complete=true;this.naturalWidth=100;this.naturalHeight=100;}}
 const els=new Map(),document={querySelector:s=>{if(!els.has(s))els.set(s,new El(s));return els.get(s)},querySelectorAll:()=>[],createElement:t=>new El(t),createTextNode:s=>({textContent:s}),addEventListener(){},head:new El('head'),hidden:false};
 document.querySelector('#stage').value='0';
 const window={addEventListener(){}};
 const sandbox=vm.createContext({window,document,navigator:{getGamepads:()=>[]},Image,requestAnimationFrame(){return 1},cancelAnimationFrame(){},performance:{now:()=>0},matchMedia:()=>({matches:true}),MutationObserver:class{observe(){}},setTimeout,clearTimeout,console});
 vm.runInContext(read('new-roster.js'),sandbox);
 vm.runInContext(read('engine4.js'),sandbox);
 vm.runInContext('packArt.forEach(p=>{p.ready=true});musicOn=false',sandbox);
 return {sandbox,drawCalls,eval:code=>vm.runInContext(code,sandbox)};
}
test('ten distinct imported packs and every required animation fit their PNG atlas',()=>{
 const w={};vm.runInNewContext(read('new-roster.js'),{window:w});assert.equal(w.ReadyRoster.length,10);
 let total=0;
 for(const [i,p] of w.ReadyRoster.entries()){
  const b=fs.readFileSync(path.join(root,'assets/new-roster',i+'.png'));
  assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a');const iw=b.readUInt32BE(16),ih=b.readUInt32BE(20);
  assert.equal(iw,p.cols*p.w);assert.equal(ih,Math.ceil(p.frameCount/p.cols)*p.h);
  for(const k of ['idle','run','jump','fall','light','heavy','hit','death'])assert.ok(p.actions[k],p.name+' '+k);
  for(const [start,n] of Object.values(p.actions)){assert.ok(n>0&&start+n<=p.frameCount)}
  assert.ok(fs.existsSync(path.join(root,'assets/new-roster',i+'-portrait.png')));
  total+=p.frameCount;
 }
 assert.equal(total,473);
});
test('every fighter uses imported frames in idle, movement, attacks, hit and KO',()=>{
 const env=makeEnv();for(let i=0;i<10;i++){
  env.eval(`players=[make(${i},280,1),make((${i}+1)%data.length,330,-1)];active=true;mode='local';roundState='fight';players[0].energy=100;frame=0;`);
  const before=env.drawCalls.length;
  env.eval('sprite(g,players[0].d,280,296,1,"idle",0,{player:players[0]})');
  env.eval('players[0].move=true;players[0].moveTicks=12;sprite(g,players[0].d,280,296,-1,"run",12,{player:players[0]});players[0].move=false');
  for(let k=0;k<6;k++){env.eval(`players[0].energy=100;players[0].act=null;players[0].stun=0;begin(players[0],players[1],${k});for(let n=0;n<12;n++){updateAttack(players[0],players[1]);sprite(g,players[0].d,280,296,1,"light",n,{player:players[0]})}`)}
  env.eval('players[0].hitFlash=10;players[0].act=null;sprite(g,players[0].d,280,296,1,"guard",10,{player:players[0]});players[0].result="defeat";sprite(g,players[0].d,280,296,1,"idle",40,{player:players[0]})');
  assert.ok(env.drawCalls.length>before+10);
  assert.ok(env.drawCalls.slice(before).every(a=>a[0]===env.eval(`packArt[${i}].img`)));
 }
});
test('selection keeps a circular roster of ten and random, and all assets are new',()=>{
 const index=read('index.html'),orbit=read('orbit6.js');
 assert.doesNotMatch(index,/<script src="(?:p-idle|yoh-|select-art)/);
 assert.doesNotMatch(orbit,/shamanking-project/);
 assert.match(orbit,/const ordered=\[0,1,2,3,4,RANDOM,5,6,7,8,9\]/);
 assert.match(orbit,/10 LUTADORES/);
});
