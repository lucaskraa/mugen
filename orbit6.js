(function(){
const ordered=[0,1,2,3,5,7,4,8,6,11,12,9,17,16,23,18,20,10,-1,13];
const list=document.querySelector('#roster');
const buttons=Array.from(list.children);
let rotation=0,cur=0;
const style=document.createElement('style');style.textContent="#menu{isolation:isolate;background:radial-gradient(ellipse at center,#2d58a2 0%,#142653 43%,#080c20 85%);padding:8px 2vw 14px}\n#menu:before{content:'';position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,transparent 0 39px,#7398d329 40px 41px),repeating-linear-gradient(90deg,transparent 0 39px,#7398d329 40px 41px);mask-image:radial-gradient(ellipse,#000,transparent 90%)}\n#menu h2{letter-spacing:.055em;font-weight:1000;font-size:clamp(24px,3.2vw,50px);text-shadow:2px 3px #a45d24,0 0 20px #d0a95170}\n#choice{display:inline-block;min-width:35%;background:linear-gradient(90deg,transparent,#07122c 25% 75%,transparent);padding:5px 24px;letter-spacing:.08em}\n.select-layout{grid-template-columns:minmax(0,1fr) minmax(0,1.6fr) minmax(0,1fr);gap:3px;max-width:1600px}\n.roster-wrap{max-height:74vh;max-width:74vh}\n#roster{background:radial-gradient(circle,#fff1ac 0 1%,#ba8440 1.3% 2%,#172c5f 2.5% 17%,#b38743 17.5% 18%,#172a55 18.5% 30%,#f5d681 30.3% 31%,#3e4c74 31.5% 34%,#142955 34.5% 47%,#f8d47e 47.3% 48%,#714420 48.5% 50%,transparent 50.5%);box-shadow:0 0 28px #91baff77,inset 0 0 30px #ecb95866;border:2px solid #a27b40}\n#roster:before{inset:5%;border:2px dashed #f7de8b66}\n#roster:after{content:'\u2726';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:clamp(20px,5vw,66px);color:#ffdf81;text-shadow:0 0 20px #fdd568;pointer-events:none}\n#roster button{width:17%;height:17%;border:3px ridge #e4ba60;background:radial-gradient(ellipse at 40% 30%,#90b4d8,#253961 65%,#101831);box-shadow:0 3px 6px #0009;transition:left .32s ease,top .32s ease,filter .2s}\n#roster button.p1,#roster button.p2{border-color:#e4ba60;box-shadow:0 3px 6px #0009}\n#roster button.chosen1{border-color:#54eaff;box-shadow:0 0 14px #54eaff}\n#roster button.chosen2{border-color:#ffb33e;box-shadow:0 0 14px #ffb33e}\n#roster button.cursor{z-index:3;outline:3px solid #fff1b6;box-shadow:0 0 20px #ffedaa;filter:brightness(1.22)}\n.pick{height:60vh;background:linear-gradient(140deg,#2c65a0,#10274d 60%,#0c142b);clip-path:polygon(0 7%,100% 0,100% 100%,0 93%);border:3px solid #78ddf3;box-shadow:inset 0 0 40px #13294e}\n.pick.right{background:linear-gradient(140deg,#914e46,#29182e 65%);border-color:#ffc263}\n.pick:before{content:'J1';position:absolute;top:6%;left:6%;font-size:clamp(24px,4vw,60px);font-style:italic;font-weight:1000;color:#83f6ff;text-shadow:2px 2px #11314c;z-index:1}\n.pick.right:before{content:'J2';color:#ffcc75;left:auto;right:6%}\n.pick div{background:linear-gradient(100deg,#080e25e8,#152c54ed);border-top:2px solid #70ceed;padding:10px 5px 17px}\n.pick.right div{background:linear-gradient(100deg,#32172de8,#644028ed);border-color:#ffbb62}\n.pick canvas{height:100%;width:100%;object-fit:cover}\n#menu .options button,#menu .options select{border:1px solid #b79a6a;background:#131d38;font-size:13px;padding:8px 14px}\n@media(max-width:650px){.select-layout{grid-template-columns:1fr 1fr}.roster-wrap{max-width:90vw}.pick{height:22vh}}\n";document.head.append(style);
const oldPortrait=portrait, hi=new Image();
let ready=false;
function renderPortrait(c,i,flip=1){
 
 if(!ready){oldPortrait(c,i,flip);return}
 const q=c.getContext('2d'),[x,y,w,h]=window.SELECT_ART.cells[i];
 const small=c.width<=120, sh=h*(small?.60:1), sw=Math.min(w,sh*(small?1.0:.86)), sx=x+(w-sw)/2;
 q.clearRect(0,0,c.width,c.height);q.imageSmoothingEnabled=true;q.save();
 if(flip<0){q.translate(c.width,0);q.scale(-1,1)}
 const scale=small?Math.max(c.width/sw,c.height/sh):Math.min(c.width/sw,c.height/sh),dw=sw*scale,dh=sh*scale;
 q.drawImage(hi,sx,y,sw,sh,(c.width-dw)/2,small?0:(c.height-dh)/2,dw,dh);q.restore()
}
portrait=renderPortrait;
hi.onload=()=>{ready=true;refreshArt();preview(cur);drawCast()};
hi.src=window.SELECT_ART.src;

const visible=ordered.map((id,n)=>{
 let b=id<0?document.createElement('button'):buttons[id];
 if(id<0){b.textContent='EM BREVE';b.title='Mikihisa Asakura — em desenvolvimento';b.disabled=true;b.className='locked';list.append(b)}
 else{b.title=data[id].name;b.setAttribute('aria-label',data[id].name);b.addEventListener('focus',()=>preview(n));b.addEventListener('mouseenter',()=>preview(n));b.addEventListener('click',()=>{if(!document.querySelector('#menu').hidden){preview(n);syncSelection()}})}
 return b;
});
buttons.forEach((b,i)=>{if(!ordered.includes(i))b.hidden=true});
function position(){visible.forEach((b,n)=>{const outer=n<12,angle=(n-(outer?0:12))*2*Math.PI/(outer?12:8)-Math.PI/2+rotation;const radius=outer?42:23,depth=Math.sin(angle),scale=(outer?0.92:0.84)+depth*.16;b.style.left=(50+radius*Math.cos(angle))+'%';b.style.top=(50+radius*.72*depth)+'%';b.style.setProperty('--depth-scale',scale.toFixed(3));b.style.zIndex=String(10+Math.round((depth+1)*10));b.style.setProperty('--depth-light',(0.83+depth*.17).toFixed(2))})}
function preview(n){let id=ordered[n];if(id<0)return;cur=n;visible.forEach((b,k)=>{b.classList.toggle('cursor',k===n);b.classList.toggle('chosen1',slot===1&&ordered[k]===pick[0]);b.classList.toggle('chosen2',false);b.setAttribute('aria-current',k===n?'true':'false')});let box=document.querySelector('#p'+(slot+1));box.querySelector('strong').textContent=data[id].name;portrait(box.querySelector('canvas'),id,slot?-1:1)}
list.addEventListener('wheel',e=>{e.preventDefault();rotation+=Math.sign(e.deltaY)*Math.PI/12;position()},{passive:false});
window.addEventListener('keydown',e=>{if(document.querySelector('#menu').hidden)return;if(e.key==='Escape'){e.preventDefault();document.querySelector('#homeBack').click();return}if(e.target.closest('.options'))return;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.key)||e.target.tagName==='SELECT')return;e.preventDefault();if(e.key==='Enter'){visible[cur].click();return}let step=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;do{cur=(cur+step+20)%20}while(ordered[cur]<0);rotation-=step*Math.PI/12;position();visible[cur].focus({preventScroll:true})});
let help=document.createElement('p');help.className='orbit-help';help.textContent='19 disponíveis • 1 em desenvolvimento · Setas ou mouse para escolher · Roda do mouse para girar · Enter confirma';document.querySelector('#menu').append(help);
const menu=document.querySelector('#menu');
function syncSelection(){menu.dataset.slot=String(slot+1);document.querySelectorAll('.pick').forEach((p,i)=>p.classList.toggle('active-pick',i===slot))}
new MutationObserver(()=>{if(!menu.hidden){syncSelection();preview(cur)}}).observe(menu,{attributes:true,attributeFilter:['hidden']});
const home=document.querySelector('#home');
const cast=document.createElement('div');cast.className='arcade-cast';cast.setAttribute('aria-hidden','true');home.prepend(cast);
const castIDs=[1,2,0,3,17];
function drawCast(){cast.replaceChildren();castIDs.forEach((id,n)=>{const panel=document.createElement('div');panel.className='cast-panel';panel.style.setProperty('--n',n);const artCanvas=document.createElement('canvas');artCanvas.width=300;artCanvas.height=420;portrait(artCanvas,id);panel.append(artCanvas);const name=document.createElement('span');name.textContent=data[id].name;panel.append(name);cast.append(panel)})}
const dock=document.createElement('div');dock.className='orbit-dock';dock.innerHTML='<button type="button" aria-label="Girar para esquerda">◀</button><span>GIRAR ELENCO</span><button type="button" aria-label="Girar para direita">▶</button>';list.parentElement.append(dock);dock.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{rotation+=(i?1:-1)*Math.PI/6;position()});
position();preview(0);syncSelection();drawCast();
})();
