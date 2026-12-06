/* Official anime image references. No artwork is copied into the repository. */
(function(){
const official={"0":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/yo_001.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/char_thumb_yo.png"},"1":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/hao-1.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/char_thumb_hao.png"},"2":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/ren_001.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/20201223_taoren_thumb-1.png"},"3":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/horohoro_001.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/char_thumb_horohoro.png"},"4":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/faust_main.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/char_thumb_faust.png"},"5":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/ryunosuke_001.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/char_thumb_ryunosuke.png"},"6":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/02/lyserg_main.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/02/char_thumb_lyserg.png"},"7":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/02/chocolove_main.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/02/char_thumb_chocolove.png"},"8":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/anna_001.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2020/12/char_thumb_anna.png"},"9":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/silva.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/thumb_silva.png"},"10":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/taojun_main.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/01/20210113_taojun_thumb.png"},"11":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/07/jeanne-1.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/07/jeanne.png"},"12":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/07/marco.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/07/marco-1.png"},"13":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/boris.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/char_thumb_boris.png"},"16":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/02/opacho.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/char_thumb_opacho.png"},"17":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/10/matamune@2x.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/10/matamune_thumb.png"},"18":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/11/sati.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/11/sati_thumb.png"},"20":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/brocken.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/char_thumb_brocken.png"},"23":{"full":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/luchist.png","thumb":"https://shamanking-project.com/shamanking/wp/wp-content/uploads/2021/06/char_thumb_luchist.png"}};
const ordered=[0,1,2,3,5,7,4,8,6,11,12,9,17,16,23,18,20,10,-1,13];
const list=document.querySelector('#roster'),menu=document.querySelector('#menu'),home=document.querySelector('#home');
const originals=Array.from(list.children),boxes=[document.querySelector('#p1'),document.querySelector('#p2')];
let cur=0,rotation=0;
function attachImage(parent,className){const img=document.createElement('img');img.className=className;img.alt='';img.decoding='async';img.referrerPolicy='no-referrer';img.addEventListener('load',()=>parent.classList.add('art-ready'));img.addEventListener('error',()=>parent.classList.remove('art-ready'));parent.append(img);return img}
function setArt(img,url){if(img.getAttribute('src')===url)return;img.parentElement.classList.remove('art-ready');img.src=url}
const panelImgs=boxes.map(b=>attachImage(b,'canon-full'));
const infos=boxes.map(b=>{let p=document.createElement('span');p.className='spirit-name';b.querySelector('div').append(p);return p});
const visible=ordered.map((id,n)=>{
 const b=id<0?document.createElement('button'):originals[id];
 b.dataset.ring=n<12?'outer':'inner';b.dataset.character=String(id);
 if(id<0){b.textContent='?';b.title='Mikihisa Asakura — em desenvolvimento';b.disabled=true;b.className='locked';b.setAttribute('aria-label',b.title);list.append(b)}
 else {
 const img=attachImage(b,'canon-thumb');setArt(img,official[id].thumb);
 b.title=data[id].name;b.setAttribute('aria-label',data[id].name);
 b.addEventListener('focus',()=>preview(n));b.addEventListener('mouseenter',()=>preview(n));
 b.addEventListener('click',()=>{if(!menu.hidden){const next=ordered.indexOf(pick[slot]);preview(next>=0?next:n)}});
 }return b
});
originals.forEach((b,i)=>{if(!ordered.includes(i))b.hidden=true});
// A perspective-projected sphere; every portrait has an actual latitude and longitude.
const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('class','spirit-globe');svg.setAttribute('aria-hidden','true');
svg.innerHTML='<defs><radialGradient id="orbLight" cx="33%" cy="22%" r="78%"><stop offset="0" stop-color="#348bba" stop-opacity=".65"/><stop offset=".5" stop-color="#123e6d" stop-opacity=".8"/><stop offset="1" stop-color="#050f2b" stop-opacity=".98"/></radialGradient><radialGradient id="orbHalo"><stop offset=".65" stop-color="#5ad7ff" stop-opacity="0"/><stop offset=".84" stop-color="#5ad7ff" stop-opacity=".24"/><stop offset="1" stop-color="#5ad7ff" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="49" fill="url(#orbHalo)"/><ellipse cx="50" cy="92" rx="39" ry="3" fill="#030e21" opacity=".8"/><circle cx="50" cy="50" r="40.6" fill="url(#orbLight)" stroke="#9feaff" stroke-width=".55"/><path class="orb-back" fill="none" stroke="#7cb5ea" stroke-width=".20" opacity=".18" stroke-dasharray=".8 .7"/><path class="orb-front" fill="none" stroke="#8de5fa" stroke-width=".34" opacity=".76"/><circle cx="50" cy="50" r="40.6" fill="none" stroke="#a6ecff" stroke-width=".30"/>';
list.append(svg);const frontPath=svg.querySelector('.orb-front'),backPath=svg.querySelector('.orb-back');
const layouts=[{lat:19,count:6},{lat:-19,count:6},{lat:55,count:4},{lat:-55,count:4}];
const coords=layouts.flatMap((row,r)=>Array.from({length:row.count},(_,i)=>({lat:row.lat*Math.PI/180,lon:2*Math.PI*i/row.count+(r%2?Math.PI/row.count:0)})));
function project(lat,lon){const a=lon+rotation,t=.13,xx=Math.cos(lat)*Math.sin(a),yy=Math.sin(lat),zz=Math.cos(lat)*Math.cos(a),y=yy*Math.cos(t)-zz*Math.sin(t),z=zz*Math.cos(t)+yy*Math.sin(t),k=3.2/(3.2-z);return{x:50+38.5*xx*k,y:50-38.5*y*k,z,k}}
const curves=[];
for(let lat of [-60,-40,-20,0,20,40,60])curves.push(Array.from({length:101},(_,i)=>[lat*Math.PI/180,i/100*2*Math.PI]));
for(let lon=0;lon<360;lon+=30)curves.push(Array.from({length:65},(_,i)=>[-Math.PI/2+i/64*Math.PI,lon*Math.PI/180]));
function position(){
 let front='',back='';
 for(const curve of curves){let last=null;for(const [lat,lon] of curve){const p=project(lat,lon);if(last){const d='M'+last.x.toFixed(2)+' '+last.y.toFixed(2)+'L'+p.x.toFixed(2)+' '+p.y.toFixed(2);if((p.z+last.z)*.5>.25)front+=d;else back+=d}last=p}}
 frontPath.setAttribute('d',front);backPath.setAttribute('d',back);
 visible.forEach((b,n)=>{const p=project(coords[n].lat,coords[n].lon),face=p.z>.13;
 b.style.left=p.x+'%';b.style.top=p.y+'%';b.style.setProperty('--scale',(p.k*.90).toFixed(3));b.style.setProperty('--hscale',Math.max(.55,Math.min(1,.48+p.z*.6)).toFixed(3));b.style.zIndex=String(10+Math.round((p.z+1)*20));b.classList.toggle('orb-backside',!face);b.tabIndex=face&&!b.disabled?0:-1;b.setAttribute('aria-hidden',face?'false':'true');
 });
}
function centerOn(n){rotation=-coords[n].lon;position()}

function preview(n){const id=ordered[n];if(id==null||id<0)return;cur=n;menu.dataset.slot=String(slot+1);
 visible.forEach((b,k)=>{b.classList.toggle('cursor',k===n);b.classList.toggle('chosen1',slot===1&&ordered[k]===pick[0]);b.setAttribute('aria-current',k===n?'true':'false')});
 boxes.forEach((p,i)=>{const shown=i===slot?id:pick[i];p.classList.toggle('active-pick',i===slot);p.querySelector('strong').textContent=data[shown].name;infos[i].textContent=data[shown].spirit;setArt(panelImgs[i],official[shown].full);p.style.setProperty('--accent',data[shown].color);});
}
function rotate(step){rotation+=step*Math.PI/6;position();if(visible[cur].classList.contains('orb-backside')){const n=coords.map((p,i)=>({i,z:project(p.lat,p.lon).z})).filter(p=>ordered[p.i]>=0).sort((a,b)=>b.z-a.z)[0].i;preview(n)}}
list.addEventListener('wheel',e=>{e.preventDefault();rotate(Math.sign(e.deltaY))},{passive:false});
let drag=null;list.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag={id:e.pointerId,x:e.clientX,rotation};list.setPointerCapture(e.pointerId);list.classList.add('dragging')});
list.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;rotation=drag.rotation+(e.clientX-drag.x)/Math.max(1,list.clientWidth)*Math.PI*2;position()});
function endDrag(e){if(drag?.id!==e.pointerId)return;drag=null;list.classList.remove('dragging');if(visible[cur].classList.contains('orb-backside')){const n=coords.map((p,i)=>({i,z:project(p.lat,p.lon).z})).filter(p=>ordered[p.i]>=0).sort((a,b)=>b.z-a.z)[0].i;preview(n)}}
list.addEventListener('pointerup',endDrag);list.addEventListener('pointercancel',endDrag);
window.addEventListener('keydown',e=>{if(menu.hidden)return;if(e.key==='Escape'){e.preventDefault();document.querySelector('#homeBack').click();return}if(e.target.closest('.options,.orbit-dock'))return;if(e.key==='Enter'){e.preventDefault();visible[cur].click();return}if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();let n=cur,step=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;do{n=(n+step+ordered.length)%ordered.length}while(ordered[n]<0);centerOn(n);visible[n].focus({preventScroll:true});preview(n)});
const dock=document.createElement('div');dock.className='orbit-dock';dock.innerHTML='<button type="button" aria-label="Girar para esquerda">‹</button><span>GIRE A ESFERA</span><button type="button" aria-label="Girar para direita">›</button>';list.parentElement.append(dock);dock.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>rotate(i?1:-1));
const count=document.createElement('div');count.className='roster-count';count.textContent='19 LUTADORES  /  01 EM BREVE';list.parentElement.append(count);
const help=document.createElement('p');help.className='orbit-help';help.textContent='ARRASTE O GLOBO OU USE A RODA  ·  SETAS / ENTER  ·  ESC VOLTAR';menu.append(help);
const credit=document.createElement('a');credit.className='image-credit';credit.href='https://shamanking-project.com/shamanking/character/';credit.target='_blank';credit.rel='noopener noreferrer';credit.textContent='Arte de referência: SHAMAN KING (2021) · site oficial';menu.append(credit);
const badge=document.createElement('div');badge.className='edition-tag';badge.textContent='SPIRIT CLASH  /  CROSS ARENA';home.prepend(badge);
const build=document.createElement('div');build.className='build-tag';build.textContent='ARCADE ART UPDATE  ·  V0.6';home.append(build);
new MutationObserver(()=>{if(!menu.hidden){const n=ordered.indexOf(pick[slot]);centerOn(n>=0?n:0);preview(n>=0?n:0)}}).observe(menu,{attributes:true,attributeFilter:['hidden']});
centerOn(0);preview(0);
})();