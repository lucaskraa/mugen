/* Official anime image references. No artwork is copied into the repository. */
(function(){
const official={"0":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/yo_001.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/char_thumb_yo.png"},"1":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/hao-1.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/char_thumb_hao.png"},"2":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/ren_001.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/20201223_taoren_thumb-1.png"},"3":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/horohoro_001.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/char_thumb_horohoro.png"},"4":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/faust_main.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/char_thumb_faust.png"},"5":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/ryunosuke_001.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/char_thumb_ryunosuke.png"},"6":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/02/lyserg_main.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/02/char_thumb_lyserg.png"},"7":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/02/chocolove_main.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/02/char_thumb_chocolove.png"},"8":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/anna_001.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/char_thumb_anna.png"},"9":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/silva.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/thumb_silva.png"},"10":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/taojun_main.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/20210113_taojun_thumb.png"},"11":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/07/jeanne-1.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/07/jeanne.png"},"12":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/07/marco.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/07/marco-1.png"},"13":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/boris.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/char_thumb_boris.png"},"16":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/02/opacho.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/char_thumb_opacho.png"},"17":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/10/matamune@2x.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/10/matamune_thumb.png"},"18":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/11/sati.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/11/sati_thumb.png"},"20":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/brocken.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/char_thumb_brocken.png"},"23":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/luchist.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/char_thumb_luchist.png"}};
const RANDOM=-2,LOCKED=-1;
const ordered=[16,18,20,3,5,7,4,8,6,0,RANDOM,1,2,17,11,12,9,23,10,LOCKED,13];
const list=document.querySelector('#roster'),menu=document.querySelector('#menu'),home=document.querySelector('#home');
const originals=Array.from(list.children),boxes=[document.querySelector('#p1'),document.querySelector('#p2')];
let cur=0,rotation=0,hoverLockUntil=0,rolling=false,rollTimer=0;
const playable=ordered.map((id,n)=>id>=0?n:-1).filter(n=>n>=0);
function attachImage(parent,className){const img=document.createElement('img');img.className=className;img.alt='';img.draggable=false;img.decoding='async';img.referrerPolicy='no-referrer';img.addEventListener('load',()=>parent.classList.add('art-ready'));img.addEventListener('error',()=>parent.classList.remove('art-ready'));parent.append(img);return img}
function setArt(img,url){if(img.getAttribute('src')===url)return;img.parentElement.classList.remove('art-ready');img.src=url}
const panelImgs=boxes.map(b=>attachImage(b,'canon-full'));
const infos=boxes.map(b=>{let p=document.createElement('span');p.className='spirit-name';b.querySelector('div').append(p);return p});
const visible=ordered.map((id,n)=>{
 const b=id<0?document.createElement('button'):originals[id];
 b.dataset.ring=n<12?'outer':'inner';b.dataset.character=String(id);
 if(id<0){b.textContent='?';b.title=id===RANDOM?'Lutador aleatório — sortear':'Mikihisa Asakura — em desenvolvimento';b.disabled=id===LOCKED;b.className=id===RANDOM?'random-fighter':'locked';b.setAttribute('aria-label',b.title);list.append(b);
 if(id===RANDOM){b.addEventListener('focus',()=>{if(!rolling)preview(n)});b.addEventListener('mouseenter',()=>{if(!rolling&&performance.now()>=hoverLockUntil&&!drag)preview(n)});b.addEventListener('click',startRandom)}
 }
 else {
 const img=attachImage(b,'canon-thumb');setArt(img,official[id].thumb);
 b.title=data[id].name;b.setAttribute('aria-label',data[id].name);
 b.addEventListener('focus',()=>{if(!rolling)preview(n)});b.addEventListener('mouseenter',()=>{if(!rolling&&performance.now()>=hoverLockUntil&&!drag)preview(n)});
 b.addEventListener('click',()=>{if(!menu.hidden){const next=ordered.indexOf(pick[slot]),target=next>=0?next:n;if(visible[target].classList.contains('orb-backside'))centerOn(target);preview(target)}});
 }return b
});
originals.forEach((b,i)=>{if(!ordered.includes(i))b.hidden=true});
// Low-resolution, textured 3D renderer. Genuine perspective projection and triangle-mapped artwork.
const gfx=document.createElement('canvas');gfx.width=gfx.height=896;gfx.className='arcade-globe-canvas';gfx.setAttribute('aria-hidden','true');list.append(gfx);
const g=gfx.getContext('2d'),S=560;g.setTransform(gfx.width/S,0,0,gfx.height/S,0,0);
// Original mystery-fighter emblem, reused as a texture and large portrait.
const mystery=document.createElement('canvas');mystery.width=mystery.height=256;
const m=mystery.getContext('2d'),mg=m.createRadialGradient(128,100,10,128,128,170);mg.addColorStop(0,'#5522a0');mg.addColorStop(1,'#151645');m.fillStyle=mg;m.fillRect(0,0,256,256);
m.strokeStyle='#86dfff55';m.lineWidth=2;for(let i=0;i<256;i+=14){m.beginPath();m.moveTo(i,0);m.lineTo(i-80,256);m.stroke()}
m.beginPath();m.moveTo(36,254);m.quadraticCurveTo(45,197,92,182);m.lineTo(94,162);m.quadraticCurveTo(75,151,68,120);m.lineTo(61,89);m.lineTo(43,65);m.lineTo(80,70);m.lineTo(67,37);m.lineTo(109,47);m.lineTo(129,19);m.lineTo(150,50);m.lineTo(187,37);m.lineTo(178,70);m.lineTo(212,66);m.lineTo(190,99);m.quadraticCurveTo(190,145,163,164);m.lineTo(162,182);m.quadraticCurveTo(211,199,220,254);m.closePath();m.fillStyle='#0b102c';m.fill();m.strokeStyle='#baf8ff';m.lineWidth=5;m.stroke();
m.textAlign='center';m.textBaseline='middle';m.font='900 134px Impact, Arial Black, sans-serif';m.shadowColor='#ff4bd9';m.shadowBlur=15;m.fillStyle='#fff4b2';m.fillText('?',128,115);m.shadowBlur=0;
m.font='900 16px Arial';m.fillStyle='#c0fdff';m.fillText('RANDOM',128,229);
const mysteryUrl=mystery.toDataURL('image/png');
const layouts=[{lat:56,count:3},{lat:28,count:4},{lat:0,count:7},{lat:-28,count:4},{lat:-56,count:3}];
const coords=layouts.flatMap((row,r)=>Array.from({length:row.count},(_,i)=>({row:r,col:i,lat:row.lat*Math.PI/180,lon:((i+.5)/row.count-.5)*Math.PI,step:Math.PI/row.count})));
const wrap=a=>((a+Math.PI/2)%Math.PI+Math.PI)%Math.PI-Math.PI/2;
const R=Math.PI/180;
function project(lat,lon,spin=rotation,r=1){const a=lon+spin,x=r*Math.cos(lat)*Math.sin(a),y0=r*Math.sin(lat),z0=r*Math.cos(lat)*Math.cos(a),t=-.085,y=y0*Math.cos(t)-z0*Math.sin(t),z=z0*Math.cos(t)+y0*Math.sin(t),k=4.3/(4.3-z);return{x:50+40*x*k,y:51-40*y*k,z,k}}
const curves=[];
for(let lat=-75;lat<=75;lat+=15)curves.push(Array.from({length:97},(_,i)=>[lat*R,i/96*2*Math.PI]));
for(let lon=0;lon<360;lon+=15)curves.push(Array.from({length:65},(_,i)=>[-Math.PI/2+i/64*Math.PI,lon*R]));
function pt(p){return {x:p.x*S/100,y:p.y*S/100}}
function outline(poly){g.beginPath();for(let i=0;i<poly.length;i++){const p=pt(poly[i]);if(i)g.lineTo(p.x,p.y);else g.moveTo(p.x,p.y)}g.closePath()}
function triangle(img,s0,s1,s2,p0,p1,p2){
 const a=pt(p0),b=pt(p1),c=pt(p2),d=(s1.x-s0.x)*(s2.y-s0.y)-(s2.x-s0.x)*(s1.y-s0.y);
 if(Math.abs(d)<.0001)return;
 const ax=((b.x-a.x)*(s2.y-s0.y)-(c.x-a.x)*(s1.y-s0.y))/d;
 const bx=((c.x-a.x)*(s1.x-s0.x)-(b.x-a.x)*(s2.x-s0.x))/d;
 const ay=((b.y-a.y)*(s2.y-s0.y)-(c.y-a.y)*(s1.y-s0.y))/d;
 const by=((c.y-a.y)*(s1.x-s0.x)-(b.y-a.y)*(s2.x-s0.x))/d;
 // slight overlap removes texture seams without blurring the retro pixels.
 const cx=(a.x+b.x+c.x)/3,cy=(a.y+b.y+c.y)/3;
 g.save();g.beginPath();[a,b,c].forEach((p,i)=>{const f=1.024,x=cx+(p.x-cx)*f,y=cy+(p.y-cy)*f;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.clip();g.transform(ax,ay,bx,by,a.x-ax*s0.x-bx*s0.y,a.y-ay*s0.x-by*s0.y);g.drawImage(img,0,0);g.restore();
}
function cell(n){
 const c=coords[n],lon=wrap(c.lon+rotation),center=project(c.lat,lon,0,.91),la=c.lat-13.2*R,lb=c.lat+13.2*R,lo=Math.max(-Math.PI/2,lon-c.step*.47),hi=Math.min(Math.PI/2,lon+c.step*.47);
 const p=(u,v)=>project(lb+(la-lb)*v,lo+(hi-lo)*u,0,.91);
 let poly=[];for(let i=0;i<=8;i++)poly.push(p(i/8,0));for(let i=1;i<=8;i++)poly.push(p(1,i/8));for(let i=7;i>=0;i--)poly.push(p(i/8,1));for(let i=7;i>0;i--)poly.push(p(0,i/8));
 return {n,center,p,poly,lon};
}
function wire(front){
 g.beginPath();for(const curve of curves){let last=null;for(const [lat,lon] of curve){const p=project(lat,lon);if(last&&((p.z+last.z)*.5>0)===front){const a=pt(last),b=pt(p);g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}last=p}}
 if(front){g.strokeStyle='#66d9ff';g.lineWidth=1.5;g.shadowColor='#248fff';g.shadowBlur=8;g.stroke();g.shadowBlur=0;g.strokeStyle='#b9f7ff88';g.lineWidth=.65;g.stroke()}else{g.strokeStyle='#5667dc57';g.lineWidth=.7;g.stroke()}
}
function orbitRing(lat,r,color,back){
 g.beginPath();let last=null;for(let i=0;i<=144;i++){let p=project(lat,i/144*2*Math.PI,0,r);if(last&&((p.z+last.z)/2<0)===back){let a=pt(last),b=pt(p);g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}last=p}g.strokeStyle=color;g.lineWidth=back?1:2.4;g.shadowColor=color;g.shadowBlur=back?0:10;g.stroke();g.shadowBlur=0
}
function paintCell(c){
 const n=c.n,b=visible[n],id=ordered[n],img=b.querySelector('.canon-thumb'),fallback=b.querySelector('canvas'),src=id===RANDOM?mystery:img?.complete&&img.naturalWidth?img:fallback;
 outline(c.poly);g.fillStyle=n===cur?'#fff3b3':id===RANDOM?'#fb77e1':id<0?'#163258':'#32d9df';g.fill();g.save();outline(c.poly);g.clip();
 if(src){const iw=src.naturalWidth||src.width,ih=src.naturalHeight||src.height;const sw=Math.min(iw,ih*.94),sx=src===img?iw-sw:Math.max(0,(iw-sw)/2),sh=ih,sy=0;
 const N=5,inset=.038,uv=(u,v)=>({x:sx+u*sw,y:sy+v*sh}),p=(u,v)=>c.p(inset+(1-2*inset)*u,inset+(1-2*inset)*v);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,U=(x+1)/N,V=(y+1)/N;triangle(src,uv(u,v),uv(U,v),uv(u,V),p(u,v),p(U,v),p(u,V));triangle(src,uv(U,v),uv(U,V),uv(u,V),p(U,v),p(U,V),p(u,V))}
 outline(c.poly);g.fillStyle='rgba(1,8,30,'+(.23*(1-Math.cos(c.lon)))+')';g.fill();g.strokeStyle='#b9faff80';g.lineWidth=.8;g.stroke();
 }else{const a=pt(c.center);g.font='bold 23px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#8ce4dd';g.fillText('?',a.x,a.y)}
 g.restore();
 if(n===cur){outline(c.poly);g.strokeStyle='#fff7bd';g.lineWidth=3;g.shadowColor='#ffae30';g.shadowBlur=12;g.stroke();g.shadowBlur=0;const a=pt(c.poly[0]);g.fillStyle='#ffe78b';g.fillRect(a.x+3,a.y+3,28,16);g.fillStyle='#251043';g.font='900 13px Arial';g.textAlign='left';g.fillText(slot===0?'P1':'P2',a.x+6,a.y+15)}
}
function draw(){
 g.clearRect(0,0,S,S);
 const glow=g.createRadialGradient(S*.47,S*.46,0,S*.50,S*.51,S*.5);glow.addColorStop(0,'#193dba75');glow.addColorStop(.65,'#121b6b70');glow.addColorStop(.85,'#244ddc50');glow.addColorStop(1,'#11104800');g.fillStyle=glow;g.fillRect(0,0,S,S);
 const ball=g.createRadialGradient(S*.36,S*.28,3,S*.5,S*.51,S*.44);ball.addColorStop(0,'#264c8b85');ball.addColorStop(.7,'#102d70bd');ball.addColorStop(1,'#10123dcf');g.beginPath();g.arc(S*.5,S*.51,S*.411,0,Math.PI*2);g.fillStyle=ball;g.fill();
 orbitRing(0,1.13,'#ab75f7',true);orbitRing(44*R,1.08,'#5feaff',true);wire(false);wire(true);
 const cells=coords.map((_,n)=>cell(n)).sort((a,b)=>a.center.z-b.center.z);cells.forEach(paintCell);
 orbitRing(0,1.13,'#a985ffb4',false);orbitRing(44*R,1.08,'#65f1f3df',false);
 // Orbital navigation labels, drawn with 3D depth and a retro bitmap-like shadow.
 const words='S P I R I T   C L A S H   •   T O R N E I O   X A M Ã   •   ';let idx=0;
 for(const ch of words){const lon=(idx++/words.length)*2*Math.PI+rotation*.4;const p=project(65*R,lon,0,1.13);if(p.z<0)continue;const a=pt(p);g.save();g.translate(a.x,a.y);g.rotate(Math.sin(lon)*.27);g.font='900 '+Math.round(13*p.k)+'px Arial';g.textAlign='center';g.fillStyle='#dcfbff';g.shadowColor='#2485ff';g.shadowBlur=5;g.fillText(ch,0,0);g.restore()}
}
function position(){
 visible.forEach((b,n)=>{const c=cell(n),points=c.poly,x=Math.min(...points.map(q=>q.x)),y=Math.min(...points.map(q=>q.y)),w=Math.max(1,Math.max(...points.map(q=>q.x))-x),h=Math.max(1,Math.max(...points.map(q=>q.y))-y);
 const shape='polygon('+points.map(q=>((q.x-x)/w*100).toFixed(1)+'% '+((q.y-y)/h*100).toFixed(1)+'%').join(',')+')';
 b.style.left=(x+w/2)+'%';b.style.top=(y+h/2)+'%';b.style.width=w+'%';b.style.height=h+'%';b.style.setProperty('--cell-shape',shape);b.style.zIndex=String(10+Math.round((c.center.z+1)*20));b.classList.remove('orb-backside');b.tabIndex=b.disabled?-1:0;b.setAttribute('aria-hidden','false');
 });draw();
}
visible.forEach(b=>{const img=b.querySelector('.canon-thumb');if(img)img.addEventListener('load',draw)});
let spinFrame=0;
function spinTo(target){cancelAnimationFrame(spinFrame);const from=rotation,delta=wrap(target-from),start=performance.now();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){rotation=target;position();return}
 function tick(now){const t=Math.min(1,(now-start)/215),ease=1-Math.pow(1-t,3);rotation=from+delta*ease;position();if(t<1)spinFrame=requestAnimationFrame(tick)}
 spinFrame=requestAnimationFrame(tick)
}
function centerOn(n){hoverLockUntil=performance.now()+550;spinTo(-coords[n].lon)}

function preview(n){const id=ordered[n];if(id==null||id===LOCKED)return;cur=n;menu.dataset.slot=String(slot+1);
 visible.forEach((b,k)=>{b.classList.toggle('cursor',k===n);b.classList.toggle('chosen1',slot===1&&ordered[k]===pick[0]);b.setAttribute('aria-current',k===n?'true':'false')});
 boxes.forEach((p,i)=>{const shown=i===slot?id:pick[i];p.classList.toggle('active-pick',i===slot);p.classList.toggle('random-pick',shown===RANDOM);
 if(shown===RANDOM){p.querySelector('strong').textContent='ALEATÓRIO';infos[i].textContent='SORTEIO • 19 LUTADORES';setArt(panelImgs[i],mysteryUrl);p.style.setProperty('--accent','#fb77e1');}
 else{p.querySelector('strong').textContent=data[shown].name;infos[i].textContent=data[shown].spirit;portrait(p.querySelector('canvas'),shown,i?-1:1);setArt(panelImgs[i],official[shown].full);p.style.setProperty('--accent',data[shown].color);}});draw();
}
function rotate(step){hoverLockUntil=performance.now()+550;spinTo(rotation+step*Math.PI/9);if(visible[cur].classList.contains('orb-backside')){const n=coords.map((p,i)=>({i,z:project(p.lat,p.lon).z})).filter(p=>ordered[p.i]>=0).sort((a,b)=>b.z-a.z)[0].i;preview(n)}}
list.addEventListener('wheel',e=>{e.preventDefault();rotate(Math.sign(e.deltaY))},{passive:false});
let drag=null;list.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();cancelAnimationFrame(spinFrame);drag={id:e.pointerId,x:e.clientX,rotation};list.setPointerCapture(e.pointerId);list.classList.add('dragging')});
list.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;hoverLockUntil=performance.now()+550;rotation=drag.rotation+(e.clientX-drag.x)/Math.max(1,list.clientWidth)*Math.PI*2;position()});
function endDrag(e){if(drag?.id!==e.pointerId)return;drag=null;list.classList.remove('dragging');if(visible[cur].classList.contains('orb-backside')){const n=coords.map((p,i)=>({i,z:project(p.lat,p.lon).z})).filter(p=>ordered[p.i]>=0).sort((a,b)=>b.z-a.z)[0].i;preview(n)}}
list.addEventListener('pointerup',endDrag);list.addEventListener('pointercancel',endDrag);
// Navigate actual latitude rows, independent of the order of the array.
function neighbor(n,key){
 const c=coords[n],inRow=r=>coords.map((q,i)=>q.row===r&&ordered[i]!==LOCKED?i:-1).filter(i=>i>=0);
 if(key==='ArrowLeft'||key==='ArrowRight'){const row=inRow(c.row),i=row.indexOf(n),d=key==='ArrowLeft'?-1:1;return row[(i+d+row.length)%row.length]}
 const d=key==='ArrowUp'?-1:1;let r=c.row+d;if(r<0||r>=layouts.length)return n;
 const row=inRow(r);return row.sort((a,b)=>Math.abs(wrap(coords[a].lon-c.lon))-Math.abs(wrap(coords[b].lon-c.lon)))[0]??n
}
window.addEventListener('keydown',e=>{if(menu.hidden)return;if(e.key==='Escape'){e.preventDefault();cancelRandom();document.querySelector('#homeBack').click();return}if(rolling){e.preventDefault();return}if(e.key==='?'){e.preventDefault();startRandom();return}if(e.target.closest('.options,.orbit-dock'))return;if(e.key==='Enter'){e.preventDefault();visible[cur].click();return}if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();let n=neighbor(cur,e.key);if(n===cur)return;centerOn(n);visible[n].focus({preventScroll:true});preview(n)});
// Dynamic printed portrait banners behind each selected fighter.
const banners=boxes.map(box=>{const div=document.createElement('div');div.className='spectral-banner';const img=document.createElement('img');img.alt='';img.draggable=false;img.referrerPolicy='no-referrer';div.append(img);box.prepend(div);return img});
const originalPreview=preview;
preview=function(n){originalPreview(n);const id=ordered[n];if(id===LOCKED||id==null)return;boxes.forEach((p,i)=>{const shown=i===slot?id:pick[i];const url=shown===RANDOM?mysteryUrl:official[shown].thumb;if(banners[i].src!==url)banners[i].src=url})};
// Animate a short roulette; commit a real existing fighter through the engine's normal handler.
function cancelRandom(){if(!rolling)return;clearTimeout(rollTimer);rolling=false;delete menu.dataset.rolling;hoverLockUntil=performance.now()+250}
function startRandom(){
 if(rolling||menu.hidden)return;
 rolling=true;menu.dataset.rolling='1';const selecting=slot;
 const result=playable[Math.floor(Math.random()*playable.length)];
 let round=0;document.querySelector('#choice').textContent='P'+(slot+1)+' • SORTEANDO...';
 const advance=()=>{
  if(menu.hidden||slot!==selecting){cancelRandom();return}
  if(round++>=7){cancelRandom();centerOn(result);preview(result);visible[result].click();return}
  const candidate=playable[Math.floor(Math.random()*playable.length)];tone(275+round*42,.045,'square',.018);preview(candidate);centerOn(candidate);
  rollTimer=setTimeout(advance,70+round*12);
 };
 advance();
}
list.addEventListener('click',e=>{if(rolling){e.preventDefault();e.stopImmediatePropagation()}},true);
const dock=document.createElement('div');dock.className='orbit-dock';dock.innerHTML='<button type="button" aria-label="Girar para esquerda">‹</button><span>GIRE A ESFERA</span><button type="button" aria-label="Girar para direita">›</button>';list.parentElement.append(dock);dock.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>rotate(i?1:-1));
const count=document.createElement('div');count.className='roster-count';count.textContent='19 LUTADORES  •  RANDOM  •  01 EM BREVE';list.parentElement.append(count);
const help=document.createElement('p');help.className='orbit-help';help.textContent='↑ ↓ FILEIRAS  ·  ← → LUTADORES  ·  ENTER CONFIRMA  ·  ? SORTEAR  ·  ESC VOLTAR';menu.append(help);
const credit=document.createElement('a');credit.className='image-credit';credit.href='https://shamanking-project.com/shamanking/character/';credit.target='_blank';credit.rel='noopener noreferrer';credit.textContent='Arte de referência: SHAMAN KING (2021) · site oficial';menu.append(credit);
const badge=document.createElement('div');badge.className='edition-tag';badge.textContent='SPIRIT CLASH  /  CROSS ARENA';home.prepend(badge);
const build=document.createElement('div');build.className='build-tag';build.textContent='SPIRIT CLASH  /  ARCADE EDITION';home.append(build);
// Original perspective menu: a playable front card and a layered manga-style portrait gallery.
const homeStage=document.createElement('div');homeStage.className='arcade-home-stage';
homeStage.innerHTML='<div class="menu-deck" aria-hidden="true"></div><div class="front-menu"><div class="home-cover-art" aria-hidden="true"><div class="home-cover-aura"></div><img alt=""><span class="home-art-label"></span></div><div class="home-control"><div class="home-kicker">CROSS ARENA / 01</div><h1>MUGEN<span>SPIRIT CLASH</span></h1><div class="home-menu-title">MENU PRINCIPAL</div><div class="home-controls-mount"></div><p class="home-mode-description" aria-live="polite"></p></div></div><div class="home-nav-caption">↑ ↓ NAVEGAR &nbsp; / &nbsp; ENTER CONFIRMAR</div>';
const deck=homeStage.querySelector('.menu-deck');
[1,2,3,7,16].forEach((id,i)=>{const frame=document.createElement('div');frame.className='deck-card';frame.style.setProperty('--i',i);frame.style.setProperty('--deck-tone',data[id].color);const im=document.createElement('img');im.alt='';im.src=official[id].thumb;im.draggable=false;im.referrerPolicy='no-referrer';const label=document.createElement('span');label.textContent=data[id].name;frame.append(im,label);deck.append(frame)});
const actions=home.querySelector('.home-actions');homeStage.querySelector('.home-controls-mount').append(actions);home.append(homeStage);
const homeButtons=[...actions.querySelectorAll('button')],modeArts=[0,1,2,3,7],modeDesc=['Enfrente um adversário controlado pelo computador.','Desafie um amigo no mesmo teclado.','Pratique golpes, especiais e combos.','Encare uma sequência de batalhas.','Alterne a música e os efeitos sonoros.'];
let homeIndex=0;const heroImg=homeStage.querySelector('.home-cover-art img'),heroLabel=homeStage.querySelector('.home-art-label'),modeInfo=homeStage.querySelector('.home-mode-description');heroImg.referrerPolicy='no-referrer';heroImg.draggable=false;
function homePreview(i){homeIndex=i;const id=modeArts[i];homeButtons.forEach((b,k)=>b.classList.toggle('home-focus',k===i));if(heroImg.getAttribute('src')!==official[id].thumb)heroImg.src=official[id].thumb;heroLabel.textContent=data[id].name;modeInfo.textContent=modeDesc[i];homeStage.style.setProperty('--hero-accent',data[id].color)}
homeButtons.forEach((b,i)=>{b.addEventListener('focus',()=>homePreview(i));b.addEventListener('mouseenter',()=>homePreview(i))});
window.addEventListener('keydown',e=>{if(home.hidden)return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const d=['ArrowUp','ArrowLeft'].includes(e.key)?-1:1;homePreview((homeIndex+d+homeButtons.length)%homeButtons.length);homeButtons[homeIndex].focus({preventScroll:true});tone(380,.035,'square',.018)}else if(e.key==='Enter'&&!e.repeat){e.preventDefault();homeButtons[homeIndex].click()}});
homePreview(0);
new MutationObserver(()=>{if(menu.hidden){cancelRandom();return}if(!menu.hidden){const n=ordered.indexOf(pick[slot]);cancelAnimationFrame(spinFrame);rotation=0;position();preview(n>=0?n:ordered.indexOf(0))}}).observe(menu,{attributes:true,attributeFilter:['hidden']});
rotation=0;position();preview(ordered.indexOf(0));
})();