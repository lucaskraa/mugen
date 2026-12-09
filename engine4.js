'use strict';
const $=s=>document.querySelector(s), C=$('#game'), g=C.getContext('2d');g.imageSmoothingEnabled=false;
const rosterData=[
['Yoh Asakura','Amidamaru','#68e1e6','blade',1.02,76,112],
['Hao Asakura','Spirit of Fire','#ff6244','flame',1,78,114],
['Tao Ren','Bason','#edbb48','spear',1.1,94,111],
['Horohoro','Kororo','#75c8ff','ice',1.08,78,110],
['Faust VIII','Eliza','#d7c6b7','summon',.86,70,116],
['Bokuto no Ryu','Tokageroh','#75d6af','blade',.94,90,119],
['Lyserg','Morphine','#c2eb82','wire',1.16,70,104],
['Chocolove','Mic','#ffd673','rush',1.25,62,108],
['Anna','Shikigami','#f38fc9','seal',1.04,68,105],
['Silva','Cinco espíritos','#c8e7ae','totem',.94,82,118],
['Tao Jun','Lee Pai Long','#78dea4','summon',1,68,112],
['Jeanne','Shamash','#fff0af','seal',.98,82,110],
['Marco','Arcanjo','#ffdd81','gun',1,80,115],
['Boris','Vampiro','#ea668d','rush',1.08,76,116],
['Lee Pai Long','Kung fu','#f0b65b','rush',1.2,70,114],
['Kanna Bismarch','Ashcroft','#afbcff','spear',.96,95,114],
['Opacho','Mama','#f5c6b8','seal',1.25,60,77],
['Matamune','Espírito felino','#ddcc9c','blade',1.18,68,85],
['Sati','Espírito sagrado','#f4d099','seal',.92,80,116],
['Peyote','Grande fantasma','#bc9be9','sound',1,78,115],
['Brocken Meyer','Blocks','#ffca46','blocks',1.04,68,85],
['Big Guy Bill','The Big Guys','#84b9ff','rush',.85,88,127],
['Yohken','Espírito ancestral','#b5e2dc','blade',.97,85,115],
['Luchist','Lucifer','#b8a3ff','gun',1.03,90,118]];
const labels={
blade:['Corte espiritual','Investida da lâmina','Grande corte espiritual','Over Soul'],
flame:['Chama espiritual','Pilar de fogo','Inferno espiritual','Espírito de fogo'],
spear:['Estocada espiritual','Lança giratória','Investida imperial','Armadura espiritual'],
ice:['Cristais de gelo','Avalanche','Tempestade glacial','Modo glacial'],
summon:['Invocação','Guardião espectral','Exército dos espíritos','Pacto espiritual'],
wire:['Fio espiritual','Armadilha de cristal','Rede espiritual','Fusão do pêndulo'],
rush:['Investida','Sequência devastadora','Impacto supremo','Despertar'],
seal:['Selo espiritual','Círculo de proteção','Purificação final','Aura sagrada'],
totem:['Totem projetado','Força dos cinco','Ritual dos totens','Fusão totêmica'],
gun:['Disparo espiritual','Rajada luminosa','Julgamento final','Aura do arcanjo'],
sound:['Acorde espectral','Onda sonora','Sinfonia dos mortos','Ritmo espiritual'],
blocks:['Punho de blocos','Muralha de blocos','Fortaleza de blocos','Armadura de blocos']};
const moveNames=[["Shinkū Buddha Giri", "Gokōjin", "Gokōjin / Byakkō", "Invocar Amidamaru"], ["Espírito de Fogo", "Pilar de chamas", "Grande inferno", "Fúria do Spirit of Fire"], ["Bason: Estocada", "Lança imperial", "Dragão da tempestade", "Armadura de Bason"], ["Cristal Kororo", "Onda de gelo", "Avalanche branca", "Over Soul: Kororo"], ["Invocação dos ossos", "Eliza: Golpe espectral", "Legião espectral", "Pacto com Eliza"], ["Tokageroh: Corte", "Serpente de madeira", "Dragão da serpente", "Over Soul: Tokageroh"], ["Pêndulo de Morphine", "Armadilha de cristal", "Rede do pêndulo", "Over Soul: Morphine"], ["Garras de Mic", "Punhos felinos", "Rajada do jaguar", "Over Soul: Mic"], ["Rosário", "Selo dos shikigami", "Ritual de purificação", "Aura do itako"], ["Totem projetado", "Cinco espíritos", "Grande ritual dos totens", "Armadura totêmica"], ["Comando espiritual", "Guardião de jade", "Golpe de Lee Pai Long", "Vínculo da marionete"], ["Lança de Shamash", "Círculo sagrado", "Julgamento de Shamash", "Armadura sagrada"], ["Arcanjo: Disparo", "Rajada luminosa", "Execução do arcanjo", "Aura do arcanjo"], ["Garras do vampiro", "Sangue carmesim", "Tempestade noturna", "Forma vampírica"], ["Punho marcial", "Chute giratório", "Sequência devastadora", "Força reanimada"], ["Lança de Ashcroft", "Investida do cavaleiro", "Carga do cavaleiro fantasma", "Armadura de Ashcroft"], ["Onda de Mama", "Selo de energia", "Grande onda psíquica", "Over Soul: Mama"], ["Corte felino", "Lâmina espiritual", "Corte da lua", "Espírito do guardião"], ["Oração espiritual", "Mandala luminosa", "Luz sagrada", "Aura de Sati"], ["Acorde espectral", "Onda sonora", "Sinfonia dos mortos", "Ritmo fantasma"], ["Punho de Blocks", "Muralha de blocos", "Fortaleza Blocks", "Armadura de blocos"], ["Investida de Bill", "The Big Guys", "Touchdown espiritual", "Formação dos Big Guys"], ["Corte ancestral", "Estocada da alma", "Grande técnica ancestral", "Over Soul ancestral"], ["Disparo de Lucifer", "Vórtice das trevas", "Sentença de Lucifer", "Armadura de Lucifer"]];
const data=rosterData.map((r,i)=>({i,name:r[0],spirit:r[1],color:r[2],type:r[3],speed:r[4],reach:r[5],height:Math.round(r[6]*1.17),powers:moveNames[i]}));
const yoh4={img:new Image(),portrait:new Image(),ready:false,portraitReady:false,cells:window.YOH4?.cells||{}};
yoh4.img.onload=()=>{yoh4.ready=true;refreshArt()};yoh4.portrait.onload=()=>{yoh4.portraitReady=true;refreshArt()};if(window.YOH4){yoh4.img.src=window.YOH4.atlas;yoh4.portrait.src=window.YOH4.portrait}
let debugBoxes=false;
function yohFrame(p,pose,t){
 if(!p)return [10,0];
 if(p.act){let a=p.act,k=a.k,s=a.spec,phase=Math.min(.999,a.t/(s.start+s.active+s.rec)),n=Math.floor(phase*6);
 if(k===5)return [11,Math.min(5,n)];
 if(k===4&&a.transformed)return [12,Math.min(23,Math.floor(phase*24))];
 if(k===4)return [11,18+n];
 if(p.aw){let arr=k===0?[6,12,13,15,17,6]:k===1?[6,14,15,15,17,6]:k===2?[6,12,13,16,17,6]:[18,19,20,21,22,23];return [11,arr[n]]}
 let arr=k===0?[[6,6,7,7,6,0],[6,7,8,8,6,0],[9,9,10,11,9,0]][s.comboStep||0]:k===1?[9,9,11,11,9,0]:k===2?[12,13,14,15,17,0]:[12,13,16,17,15,0];return [10,arr[n]]}
 if(p.stun||p.hitFlash)return [10,p.fall?23:22];
 if(p.block)return [p.aw?11:10,p.aw?9:19];
 if(p.y<FLOOR-4)return [p.aw?11:10,p.aw?10:20];
 if(p.move)return [p.aw?11:10,p.aw?7+Math.floor(t/6)%2:2+Math.floor(t/5)%4];
 return [p.aw?11:10,p.aw?6:Math.floor(t/12)%2];
}
function yohSprite(c,d,x,y,dir,pose,t,opts){
 let [grp,idx]=yohFrame(opts.player,pose,t),cell=yoh4.cells[grp+':'+idx];if(!cell)return false;
 let sc=d.height/72,w=cell[2]*sc,h=cell[3]*sc;c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);c.drawImage(yoh4.img,...cell,Math.round(-w*.48),Math.round(-h),Math.round(w),Math.round(h));c.restore();return true;
}
const art={}, poses=['idle','run','light','heavy','guard','jump','special'];
let active=false,paused=false,mode='cpu',stage=0,players=[],pick=[0,1],slot=0,frame=0,clock=99*60,round=1,score=[0,0],roundState='intro',roundTicks=0,matchEnded=false,shots=[],fx=[],particles=[],hitstop=0,shake=0,cinematic=null,comboRecord=0,arcadeWins=0,keys=new Set(),buffered=new Set(),gamepads=[],musicOn=true,ac=null,master=null,musicGain=null,fxGain=null,musicBeat=0,nextBeat=0;
const FLOOR=296, W=640, H=360, portraits=[];
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function sprite(c,d,x,y,dir,pose='idle',t=0,opts={}){
 if(opts.player&&window.LocalPacks?.draw(c,opts.player,x,y,dir,pose,t))return;
 if(d.i===0&&opts.player&&window.YohSprites?.draw(c,opts.player,x,y,dir,t))return;
 if(d.i===0&&yoh4.ready&&yohSprite(c,d,x,y,dir,pose,t,opts))return;
 const a=art[pose]?.ready?art[pose]:art.idle;
 if(!a?.ready){rect(c,x-15,y-70,30,70,d.color);return}
 const cell=a.cells[d.i], idle=art.idle?.cells[d.i]||cell;
 if(!cell)return;
 // Native pixel art uses identical scale for every pose of a given character.
 const scale=d.height/idle[3], w=cell[2]*scale,h=cell[3]*scale;
 let bob=pose==='idle'?Math.round(Math.sin(t*.08)*1.4):pose==='run'?Math.round(Math.sin(t*.5)*2):0;
 c.save();c.translate(Math.round(x),Math.round(y-bob));c.scale(dir,1);
 if(opts.damage){c.rotate(-.12);c.globalAlpha=opts.damage%4<2?.65:1}
 if(opts.aw){c.shadowColor=d.color;c.shadowBlur=13}
 if(pose==='run'&&Math.floor(t/5)%2===1){c.scale(1,.95);c.translate(0,-2)}
 if(pose==='guard'){c.scale(.96,.88);c.translate(-4,0)}
 if(opts.charge){c.translate(Math.round(Math.sin(t*2)*1.8),0)}
 c.drawImage(a.img,...cell,Math.round(-w/2),Math.round(-h),Math.round(w),Math.round(h));
 c.restore()
}
function portrait(c,i,flip=1){let q=c.getContext('2d');q.imageSmoothingEnabled=false;q.clearRect(0,0,c.width,c.height);if(i===0&&yoh4.portraitReady){let im=yoh4.portrait,sc=Math.min(c.width/im.width,c.height/im.height),w=im.width*sc,h=im.height*sc;q.save();if(flip===-1){q.translate(c.width,0);q.scale(-1,1)}q.drawImage(im,(c.width-w)/2,c.height-h,w,h);q.restore();return;}q.save();q.scale(c.width/120,c.height/145);let d=data[i],cell=art.idle?.cells[i],w=cell?cell[2]*d.height/cell[3]:d.height,scale=Math.min(1,116/w,130/d.height);q.translate(60,134);q.scale(scale,scale);sprite(q,d,0,0,flip,'idle',0);q.restore()}
function refreshArt(){portraits.forEach(({c,i})=>portrait(c,i));choices();heroArt()}
function heroArt(){let h=$('#hero');h.replaceChildren();if(yoh4.portraitReady){let im=document.createElement('img');im.src=window.YOH4.portrait;im.alt='Yoh Asakura';h.append(im);return;}[1,0,2].forEach((i,j)=>{let c=document.createElement('canvas');c.width=120;c.height=145;portrait(c,i,j===2?-1:1);h.append(c)})}
for(let p of poses){let a=window.ART?.[p];if(a){let img=new Image();art[p]={img,cells:a.cells,ready:false};img.onload=()=>{art[p].ready=true;if(p==='idle')refreshArt()};img.src=a.src}}
let stageReady=false,stageImg=new Image();stageImg.onload=()=>stageReady=true;stageImg.src=window.STAGE_ATLAS;let extraReady=false,extraImg=new Image();extraImg.onload=()=>extraReady=true;extraImg.src=window.STAGE_EXTRA;
let roster=$('#roster');
data.forEach((d,i)=>{let b=document.createElement('button'),c=document.createElement('canvas');c.width=120;c.height=145;portrait(c,i);portraits.push({c,i});b.append(c,document.createElement('br'),document.createTextNode(d.name));b.onclick=()=>{pick[slot]=i;tone(360,.07,'square',.045);if(slot===0){slot=1;choices()}else{slot=0;choices();start();enterFull()}};roster.append(b)});
function choices(){$('#choice').textContent=slot===0?'J1 • ESCOLHA SEU LUTADOR':'J2 • ESCOLHA '+($('#mode').value==='train'?'O ALVO DE TREINO':'O ADVERSÁRIO');[0,1].forEach(i=>{let box=$('#p'+(i+1));box.querySelector('strong').textContent=data[pick[i]].name;portrait(box.querySelector('canvas'),pick[i],i?-1:1)});[...roster.children].forEach((b,i)=>{b.classList.toggle('p1',i===pick[0]);b.classList.toggle('p2',i===pick[1])})}
choices();heroArt();
function audioInit(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.65;master.connect(ac.destination);musicGain=ac.createGain();musicGain.gain.value=.095;musicGain.connect(master);fxGain=ac.createGain();fxGain.gain.value=.22;fxGain.connect(master);nextBeat=ac.currentTime+.05}catch{}}if(ac?.state==='suspended')ac.resume().catch(()=>{})}
function tone(hz,len=.12,wave='triangle',vol=.2,to=0,dest=fxGain,when=null){if(!ac||!musicOn||!dest)return;let t=when??ac.currentTime,o=ac.createOscillator(),v=ac.createGain();o.type=wave;o.frequency.setValueAtTime(Math.max(24,hz),t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(24,to),t+len);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v).connect(dest);o.start(t);o.stop(t+len+.01)}
let swordNoise=null;
function bladeNoise(len=.12,vol=.12,high=2200){if(!ac||!musicOn||!fxGain)return;try{if(!swordNoise){swordNoise=ac.createBuffer(1,Math.floor(ac.sampleRate*.45),ac.sampleRate);let a=swordNoise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)}let src=ac.createBufferSource(),ff=ac.createBiquadFilter(),v=ac.createGain(),t=ac.currentTime;src.buffer=swordNoise;ff.type='bandpass';ff.frequency.setValueAtTime(high,t);ff.frequency.exponentialRampToValueAtTime(Math.max(200,high/4),t+len);ff.Q.value=.8;v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+len);src.connect(ff).connect(v).connect(fxGain);src.start(t);src.stop(t+len)}catch{}}
function sfx(kind){if(window.LocalPacks?.effect(kind,musicOn))return;if(kind==='sword'){bladeNoise(.13,.28,3200);tone(850,.075,'triangle',.12,220)}
 else if(kind==='spiritSword'){bladeNoise(.2,.22,2600);tone(620,.24,'sine',.2,1300);tone(330,.3,'triangle',.13,150)}
 else if(kind==='spiritOn'){tone(180,.4,'sine',.22,840);tone(415,.35,'triangle',.1,1040);bladeNoise(.28,.07,1500)}
 else if(kind==='spiritOff'){tone(700,.35,'sine',.16,105);bladeNoise(.14,.05,1000)}
 else if(kind==='hit'){tone(140,.12,'sawtooth',.36,45);tone(620,.045,'triangle',.12,110)}else if(kind==='guard'){tone(230,.08,'square',.12,115)}else if(kind==='super'){tone(72,.8,'sawtooth',.18,240);tone(450,.45,'triangle',.16,920)}else if(kind==='whoosh'){tone(330,.1,'triangle',.1,85)}else if(kind==='jump')tone(185,.12,'square',.065,480);else if(kind==='ko'){tone(182,.3,'sawtooth',.15,40);tone(350,.35,'triangle',.08,70)}}
const melody=[69,72,76,74,72,69,67,64,65,69,72,74,72,67,69,0],bass=[45,45,45,48,43,43,43,43,41,41,41,41,43,43,43,43];
function beat(){if(window.LocalPacks?.music(musicOn&&active&&!paused))return;if(!ac||!musicOn||!active||paused)return;if(nextBeat<ac.currentTime-.15)nextBeat=ac.currentTime+.02;while(nextBeat<ac.currentTime+.12){let i=musicBeat++%16,t=nextBeat;let hz=n=>440*Math.pow(2,(n-69)/12);tone(hz(bass[i]+stage),.16,'triangle',.48,0,musicGain,t);if(melody[i])tone(hz(melody[i]+stage),.14,'square',.15,0,musicGain,t);if(i%4===0){tone(hz(bass[i]+24+stage),.42,'triangle',.12,0,musicGain,t);tone(hz(bass[i]+31+stage),.34,'triangle',.1,0,musicGain,t)}if(i%4===0)tone(110,.11,'sine',.95,33,musicGain,t);if(i%4===2)tone(340,.08,'triangle',.55,105,musicGain,t);tone(1600,.024,'square',.045,680,musicGain,t);nextBeat+=.126}}
function toggleAudio(){audioInit();musicOn=!musicOn;$('#audioToggle').textContent='ÁUDIO: '+(musicOn?'LIGADO':'DESLIGADO');if($('#audioBattle'))$('#audioBattle').textContent=musicOn?'Som ON':'Som OFF';if(master)master.gain.value=musicOn?.65:0}$('#audioToggle').onclick=toggleAudio;if($('#audioBattle'))$('#audioBattle').onclick=toggleAudio;
function clearInput(){keys.clear();buffered.clear()}
function screen(s){for(let id of ['home','menu','battle'])$('#'+id).hidden=id!==s;clearInput();if(s==='battle')C.focus();else active=false}
function chooseMode(m){audioInit();$('#mode').value=m;slot=0;choices();screen('menu')}
$('#play').onclick=()=>chooseMode('cpu');$('#localPlay').onclick=()=>chooseMode('local');$('#trainPlay').onclick=()=>chooseMode('train');$('#arcadePlay').onclick=()=>chooseMode('arcade');$('#homeBack').onclick=()=>screen('home');$('#back').onclick=()=>{slot=0;choices();screen('menu');if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})};
function enterFull(){let e=$('#battle');if(!document.fullscreenElement&&e.requestFullscreen)e.requestFullscreen().catch(()=>{});C.focus()}
$('#full').onclick=enterFull;$('#hitboxes').onclick=()=>{debugBoxes=!debugBoxes;$('#hitboxes').textContent='Hitboxes '+(debugBoxes?'ON':'OFF')};
$('#controlsBtn').onclick=()=>{alert('YOH J1: A/D mover, W pular, Shift defender, J combo, K forte, U/I especiais da forma, O ultimate, P próxima forma, S voltar à base. L corte baixo, M diagonal, Q esquiva, E agarrão, R contra-ataque, F Sankiraimon, T Nyorai, G Amidamaru gigante, H Gokōjin gigante. J no ar = corte aéreo. Frente+J diagonal, trás+J contra, Shift+J baixo, trás+K esquiva, frente+K agarrão. J2: setas e 1–6; trás+6 volta à base. Outros J1: S defesa, P despertar.');C.focus()};

const maps=[['a','d','w','s','j','k','u','i','o','p'],['arrowleft','arrowright','arrowup','arrowdown','1','2','3','4','5','6']];
const yohExtra={l:7,m:8,q:10,e:11,r:12,f:13,t:14,g:15,h:16};
const alt=['arrowleft','arrowright','arrowup','arrowdown','z','x','c','v','b','n'];
function keyAction(k,down){if(down){if(!keys.has(k))buffered.add(k);keys.add(k)}else keys.delete(k)}
window.addEventListener('keydown',e=>{if(document.querySelector('#battle dialog[open]'))return;let k=e.key.toLowerCase();if(k==='escape'&&active){e.preventDefault();if(!e.repeat)togglePause();return}if(active&&[...maps.flat(),...alt,...Object.keys(yohExtra),'shift'].includes(k)){e.preventDefault();keyAction(k,true)}});window.addEventListener('keyup',e=>keyAction(e.key.toLowerCase(),false));window.addEventListener('blur',()=>{clearInput();if(active&&!paused&&roundState==='fight')togglePause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();if(active&&!paused)togglePause()}});
for(let i=0;i<10;i++){let b=document.createElement('button');b.textContent=['◀','▶','PULO','DEFESA','COMBO','FORTE','PODER 1','PODER 2','SUPREMO','OVER SOUL'][i];b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b._heldKey=i===3&&players[0]?.d.i===0?'shift':maps[0][i];keyAction(b._heldKey,true)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keyAction(b._heldKey||maps[0][i],false);b._heldKey=null};$('#touch').append(b)}
for(const [label,key] of [['BAIXO','l'],['DIAGONAL','m'],['ESQUIVA','q'],['AGARRÃO','e'],['CONTRA','r'],['PURIFICAÇÃO','f'],['NYORAI','t'],['GIGANTE','g'],['GIGANTE OURO','h'],['VOLTAR','s']]){
 let b=document.createElement('button');b.textContent=label;b.className='yoh-extra';b.hidden=true;
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keyAction(key,true)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keyAction(key,false);$('#touch').append(b);
}
function padInput(i){let p=navigator.getGamepads?.()[i];if(!p)return Array(10).fill(false);let b=n=>!!p.buttons[n]?.pressed;return [p.axes[0]<-.35||b(14),p.axes[0]>.35||b(15),p.axes[1]<-.45||b(12)||b(0),p.axes[1]>.45||b(13)||b(4),b(2),b(3),b(5),b(1),b(7),b(6)]}
function inputs(i){let p=padInput(i),map=maps[i];return map.map((k,j)=>keys.has(k)||(i===0&&mode!=='local'&&keys.has(alt[j]))||p[j])}
function tapped(i,j){return buffered.has(maps[i][j])||(i===0&&mode!=='local'&&buffered.has(alt[j]))}
function make(i,x,dir){return {d:data[i],x,y:FLOOR,vx:0,vy:0,dir,visualDir:dir,hp:100,energy:50,stun:0,guardStun:0,aw:0,block:false,move:false,act:null,combo:0,comboTimer:0,chain:0,chainTimer:0,buffer:null,hitFlash:0,fall:0,damage:0,moveTicks:0,moveDir:0,gaitDistance:0,knockTicks:0,hitAt:0,guardAt:0,jumpAt:0,result:null,resultStart:0}}
function syncYohHelp(){if(players[0]?.d.i===0)$('#moveInfo').textContent=window.YohCombat.help(players[0]);else if(players[0])$('#moveInfo').textContent=players[0].d.powers.map((n,i)=>['U','I','O','P'][i]+' — '+n).join(' | ');}
function newRound(){players=[make(pick[0],154,1),make(pick[1],486,-1)];shots=[];fx=[];particles=[];cinematic=null;hitstop=0;shake=0;roundState=mode==='train'?'fight':'intro';roundTicks=105;clock=99*60;$('#status').textContent='ROUND '+round;syncYohHelp();clearInput();}
function start(){audioInit();mode=$('#mode').value;stage=+$('#stage').value;score=[0,0];round=1;frame=0;comboRecord=0;arcadeWins=0;matchEnded=false;paused=false;$('#pause').textContent='Pausa';active=true;screen('battle');active=true;newRound();syncYohHelp();document.querySelectorAll('.yoh-extra').forEach(b=>b.hidden=pick[0]!==0);nextBeat=ac?ac.currentTime+.1:0}
$('#start').onclick=start;$('#restart').onclick=start;
function togglePause(){if(!active)return;paused=!paused;$('#pause').textContent=paused?'Continuar':'Pausa';$('#status').textContent=paused?'PAUSADO':'LUTE!';clearInput();if(!paused)C.focus()}
$('#pause').onclick=togglePause;
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function burst(x,y,color,n=18,power=4){for(let i=0;i<n&&particles.length<180;i++){let a=Math.random()*Math.PI*2,v=Math.random()*power+1;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:12+Math.random()*18,color,size:1+Math.random()*3})}}
function hit(p,q,damage,opts={}){if(q.hp<=0||q.knockTicks>28)return false;
 const defense=q.d.i===0&&q.act&&q.act.t>=q.act.spec.start&&q.act.t<q.act.spec.start+q.act.spec.active?q.act:null;
 if(defense&&!opts.counterRetaliation){
  if(defense.spec.kind==='evade'){burst(q.x,q.y-60,'#d7ecff',7,2);sfx('whoosh');return false;}
  if(defense.spec.kind==='counter'&&!defense.counterTriggered&&!opts.unblockable){
   defense.counterTriggered=true;defense.t=defense.spec.start;defense.confirmed=true;
   q.dir=p.x>=q.x?1:-1;burst(q.x,q.y-65,'#ecefff',13,4);sfx('guard');
   if(Math.abs(q.x-p.x)<=defense.spec.reach&&Math.abs(q.y-p.y)<65)hit(q,p,defense.spec.damage,{counterRetaliation:true,heavy:true,stun:23,kb:3});
   return false;
  }
 }
 let guard=(q.block||defense?.spec.kind==='shield')&&!opts.unblockable&&(q.y>=FLOOR-3),scale=p.comboTimer>0?Math.max(.43,1-p.combo*.105):1,amt=guard?damage*.16:damage*scale*(p.d.i===0?1+Math.min(6,p.aw)*.025:p.aw?1.17:1);q.hp=mode==='train'?100:Math.max(0,q.hp-amt);q.damage+=amt;q.stun=guard?0:opts.stun||18;q.guardStun=guard?10:0;q.hitFlash=guard?5:12;q.hitAt=frame;q.move=false;q.moveTicks=0;q.visualDir=q.dir;if(!guard){q.act=null;q.buffer=null;q.chain=0;q.chainTimer=0;q.block=false}q.vx=p.dir*(opts.kb||3)*(guard?.35:1);if(!guard&&opts.launch){q.vy=-7;q.fall=16;if(q.d.i===0)q.knockTicks=42}
 p.energy=clamp(p.energy+(guard?2:5),0,100);q.energy=clamp(q.energy+3,0,100);if(!guard){p.combo=p.comboTimer?p.combo+1:1;p.comboTimer=70;comboRecord=Math.max(comboRecord,p.combo);p.chainTimer=45}p.act&&(p.act.confirmed=!guard);hitstop=guard?2:p.d.i===0?(opts.heavy?4:2):opts.heavy?7:4;shake=guard?2:opts.heavy?7:4;burst(q.x-p.dir*14,q.y-q.d.height*.6,guard?'#c2dfed':'#fff0ac',guard?10:22,opts.heavy?7:4);fx.push({kind:guard?'guard':'impact',x:q.x,y:q.y-q.d.height*.58,color:p.d.color,life:16,max:16,dir:p.dir});sfx(guard?'guard':'hit');return !guard}
function moveSpec(p,k){let chain=p.chainTimer?p.chain:0;
 if(p.d.i===0)return window.YohCombat.spec(p,k);
 if(k===0){let n=chain%3;return {kind:'normal',pose:n===1?'heavy':'light',start:[5,6,8][n],active:4,rec:[9,10,15][n],damage:[4.5,5.5,8][n],reach:p.d.reach+(n===2?10:0),lunge: n===2?15:n===1?12:9,launch:n===2,comboStep:n}}
 if(k===1)return {kind:'heavy',pose:'heavy',start:10,active:5,rec:19,damage:13,reach:p.d.reach+14,lunge:12,launch:true};
 if(k===5)return {kind:'awaken',pose:'special',start:12,active:12,rec:18,cost:40};
 if(k===4)return {kind:'super',pose:'special',start:18,active:36,rec:24,cost:65,damage:7};
 let type=p.d.type,second=k===3,fast=p.d.speed>1.1;return {kind:'special',pose:'special',start:second?12:fast?6:9,active:second?15:8,rec:second?22:17,cost:second?22:12,damage:(second?15:10)*(p.d.speed<1?1.12:1),second,type}
}
function begin(p,q,k){if(p.stun||p.guardStun||p.fall>0||p.knockTicks>0||p.result)return false;let spec=moveSpec(p,k);if(spec.kind==='none'||((spec.kind==='yohForm'||spec.unblockable)&&p.y<FLOOR-2))return false;if(p.energy<(spec.cost||0)){if(p===players[0])$('#status').textContent='FURYOKU INSUFICIENTE';return false}
 if(p.act){let a=p.act,window=a.t>=a.spec.start+a.spec.active-1&&a.t<a.spec.start+a.spec.active+a.spec.rec;let cancel=(window&&a.confirmed&&((a.k===0&&k<=4)||(a.k===1&&k>=2&&k<=4)||(a.k===2&&k===3)))||(a.spec.kind==='stance'&&a.t>=a.spec.start&&[0,1,2,3,4,12].includes(k));if(!cancel)return false}
 p.dir=q.x>=p.x?1:-1;p.visualDir=p.dir;p.energy-=spec.cost||0;p.block=false;p.move=false;p.vx=0;p.act={k,spec,t:0,transformed:!!p.aw,done:false,confirmed:false,hits:new Set()};p.buffer=null;
 if(k===0){p.chain=(spec.comboStep+1)%3;p.chainTimer=50}else if(k>=2)p.chain=0;
 if(p.d.i===0){if(k>=2||spec.heavy)$('#status').textContent='YOH • '+spec.name;
  if(spec.kind==='yohForm')sfx(spec.target===0?'spiritOff':'spiritOn');
  else if(spec.kind==='evade'||spec.kind==='stance')sfx('whoosh');
  else if(spec.kind==='yohSuper')sfx('super');
  else sfx(p.aw>=3?'spiritSword':'sword');}
 else if(k>=2){$('#status').textContent=p.d.name+' • '+p.d.powers[k-2];if(k===4)sfx('super')}else sfx('whoosh');return true}
function emitYoh(p,q,a){
 const s=a.spec,x=p.x+p.dir*36,y=p.y-p.d.height*.52;
 if(s.kind==='yohForm'){p.aw=s.target;burst(p.x,p.y-65,s.target===6?'#e5d4ff':'#ffc47b',20,3);syncYohHelp();return;}
 if(s.kind==='evade'){p.vx=-p.dir*3.8;return;}
 if(s.kind==='yohProjectile'){shots.push({kind:s.projectile,x,y,vx:p.dir*(s.projectile==='koOni'?4.5:7.2),life:70,age:0,delay:0,owner:p,damage:s.damage,r:s.projectile==='koOni'?11:16,col:s.projectile==='koOni'?'#b3df72':'#ffcd80'});return;}
 if(s.kind==='yohSuper'){cinematic={p,q,life:s.active+10,max:s.active+10,label:s.name};shake=5;sfx('spiritSword');return;}
 // Lunges advance over consecutive simulation ticks in updateYoh.
}
function emit(p,q,a){const s=a.spec,d=p.d,col=d.color,x=p.x+p.dir*30,y=p.y-d.height*.52;
 if(d.i===0){emitYoh(p,q,a);return;}
 if(s.kind==='awaken'){if(d.i===0){p.aw=a.transformed?0:1;burst(p.x,p.y-55,a.transformed?'#e0e8ef':'#f5cace',14,3);return}p.aw=720;burst(p.x,p.y-55,col,48,7);fx.push({kind:'ring',x:p.x,y:p.y-45,color:col,life:42,max:42,dir:p.dir});sfx('super');return}
 if(s.kind==='super'){if(d.i===0){if(a.transformed){p.x=clamp(p.x+p.dir*10,25,W-25);cinematic={p,q,life:48,max:48,label:'BYAKKOU'};shake=5;sfx('spiritSword')}else sfx('sword');return}cinematic={p,q,life:44,max:44,label:d.i===0?(a.transformed?'BYAKKŌ • MU-MU-MYŌ-YAKU-MU':'GOKŌJIN'):d.powers[2]};shake=10;fx.push({kind:'super',x:p.x,y:p.y-48,color:col,life:44,max:44,dir:p.dir,type:d.type});return}
 if(s.kind==='normal'||s.kind==='heavy'){p.x+=p.dir*s.lunge;if(d.i===0)return;fx.push({kind:d.type==='rush'?'impact':'slash',x:x+p.dir*12,y,color:col,life:12,max:12,dir:p.dir});return}
 const type=s.type, second=s.second;
 if(['blade','spear','rush'].includes(type)){p.vx=p.dir*(second?9:6);if(d.i===0)return;fx.push({kind:type==='rush'?'dash':'slash',x:x+p.dir*25,y,color:col,life:24,max:24,dir:p.dir,owner:p});return}
 if(['summon','seal','wire','blocks'].includes(type)&&second){let tx=q.x;shots.push({kind:type,x:tx,y:FLOOR-43,vx:0,life:55,age:0,delay:16,owner:p,damage:s.damage,r:38,col,stationary:true});fx.push({kind:'ring',x:tx,y:FLOOR-10,color:col,life:40,max:40,dir:p.dir});return}
 if(d.i===0&&type==='wave'){shots.push({kind:'wave',x:x+p.dir*12,y,vx:p.dir*7.6,life:64,age:0,delay:0,owner:p,damage:s.damage,r:15,col:'#ffb947'});sfx('spiritSword');return}
 let count=second&&['ice','gun','flame','sound','totem'].includes(type)?3:1;
 for(let i=0;i<count;i++)shots.push({kind:type,x:x-p.dir*i*14,y:y+(i-1)*(count>1?9:0),vx:p.dir*(type==='gun'?11:type==='ice'?5.3:6.3),life:90,age:0,delay:i*6,owner:p,damage:s.damage/(count>1?1.8:1),r:second?15:10,col});
}
function updateYoh(p,q,a){
 const s=a.spec;if(s.kind==='melee'&&s.lunge&&a.t>=Math.max(1,s.start-2)&&a.t<Math.max(1,s.start-2)+5)p.x=clamp(p.x+p.dir*s.lunge/5,25,W-25);const activeNow=a.t>=s.start&&a.t<s.start+s.active;
 if(activeNow){
  const dist=(q.x-p.x)*p.dir, reach=s.reach||0, inRange=dist>=-12&&dist<=reach&&Math.abs(p.y-q.y)<(s.air?85:65);
  if(s.kind==='melee'&&!a.hits.has(q)&&inRange&&(!s.unblockable||q.y>=FLOOR-3)){
   a.hits.add(q);hit(p,q,s.damage,{stun:s.launch?25:18,kb:s.launch?5:s.heavy?4:1.4,heavy:s.heavy,launch:s.launch,unblockable:s.unblockable&&q.y>=FLOOR-3});
  }
  if(s.kind==='yohSuper'&&s.marks.includes(a.t-s.start)&&inRange){
   const final=a.t-s.start===s.marks.at(-1);
   const landed=hit(p,q,s.damage,{stun:25,kb:final?5:1.2,heavy:true,launch:final});
   if(landed&&final&&s.purification){q.energy=clamp(q.energy-28,0,100);q.aw=0;syncYohHelp();}
  }
  if(s.kind==='purify'||s.kind==='nullify'){
   shots=shots.filter(shot=>{if(shot.owner===p||Math.abs(shot.x-p.x)>reach||Math.abs(shot.y-(p.y-65))>100)return true;burst(shot.x,shot.y,'#e9ddff',8,2);return false;});
   if(s.kind==='nullify'&&inRange&&!a.hits.has(q)){
    a.hits.add(q);if(!q.block){q.energy=clamp(q.energy-22,0,100);burst(q.x,q.y-60,'#e9ddff',10,2);}
   }
  }
 }
 if(a.t>=s.start+s.active+s.rec){
  p.act=null;if(p.buffer){const k=p.buffer.k;p.buffer=null;begin(p,q,k);}
 }
}
function updateAttack(p,q){let a=p.act;if(!a)return;let s=a.spec;a.t++;if(a.t===s.start&&!a.done){a.done=true;emit(p,q,a)}
 if(p.d.i===0){updateYoh(p,q,a);return;}
 let inActive=a.t>=s.start&&a.t<s.start+s.active;
 if(inActive&&['normal','heavy'].includes(s.kind)&&!a.hits.has(q)){let dist=(q.x-p.x)*p.dir;if(dist>-12&&dist<s.reach&&Math.abs(p.y-q.y)<55){a.hits.add(q);hit(p,q,s.damage,{stun:s.launch?25:18,kb:s.launch?5:1.25,launch:s.launch,heavy:s.kind==='heavy'||s.launch})}}
 if(inActive&&s.kind==='special'&&['blade','spear','rush'].includes(s.type)&&!a.hits.has(q)&&((p.d.i===0?((q.x-p.x)*p.dir>=-12&&(q.x-p.x)*p.dir<(s.reach||p.d.reach+25)):Math.abs(p.x-q.x)<p.d.reach+25))&&Math.abs(p.y-q.y)<65){a.hits.add(q);hit(p,q,s.damage,{stun:23,kb:6,launch:s.second,heavy:true})}
 if(s.kind==='super'&&inActive){
  if(p.d.i===0){const rel=a.t-s.start,marks=a.transformed?[8,34]:[2,10,18],dist=(q.x-p.x)*p.dir;if(marks.includes(rel)&&dist>=-12&&dist<s.reach&&Math.abs(p.y-q.y)<75)hit(p,q,s.damage,{stun:24,kb:2.1,heavy:true,launch:rel===marks.at(-1)})}
  else if((a.t-s.start)%10===7&&Math.abs(p.x-q.x)<450)hit(p,q,s.damage,{stun:24,kb:1.8,heavy:true,launch:a.t>s.start+25})
 }
 if(a.t>=s.start+s.active+s.rec){if(p.d.i===0&&s.anim==='spiritUltimate')p.aw=0;p.act=null;if(p.buffer){let k=p.buffer.k;p.buffer=null;begin(p,q,k)}}}
function control(p,q,i){let inp=inputs(i);const yohKeys=p.d.i===0&&i===0;if(yohKeys){inp[3]=keys.has('shift')||padInput(i)[3]||(mode!=='local'&&keys.has('arrowdown'));}if(i===1&&mode!=='local'){if(mode==='train'){p.block=false;p.move=false;return;}let dx=q.x-p.x,dist=Math.abs(dx);inp=[dx<-p.d.reach*.75,dx>p.d.reach*.75,false,q.act&&q.act.t<q.act.spec.start&&frame%5!==0,false,false,false,false,false,false];if(frame%20===0&&!p.act&&!p.stun){if(dist<100)inp[4+(Math.random()<.3?1:0)]=true;else if(p.energy>22&&Math.random()<.65)inp[6+(Math.random()<.35?1:0)]=true;else if(Math.random()<.15)inp[2]=true;if(p.energy>65&&frame%100===0)inp[8]=true;if(p.d.i===0&&p.aw<6&&p.energy>35&&frame%180===0)inp[9]=true}}
 if(p.stun||p.guardStun||p.fall>0||p.knockTicks>0){p.move=false;p.moveTicks=0;return;}
 let wasBlock=p.block;p.block=inp[3]&&!p.act&&p.y>=FLOOR-2;if(p.block){p.visualDir=p.dir;if(!wasBlock)p.guardAt=frame;}p.move=false;
 let command=-1;for(let j=9;j>=4;j--)if((i===1&&mode!=='local'?inp[j]:tapped(i,j)||(p.d.i!==0&&j===4&&inp[j])||(padInput(i)[j]&&!p.prevPad?.[j]))){command=j-4;break}
 if(p.d.i===0){
  const back=p.dir===1?inp[0]:inp[1],forward=p.dir===1?inp[1]:inp[0];
  if(yohKeys&&buffered.has('s'))command=6;
  else if(yohKeys){
   for(const [key,k] of Object.entries(yohExtra))if(buffered.has(key)){command=k;break;}
  }
  if(!yohKeys&&command===5&&back)command=6;
  if(command===0){if(p.y<FLOOR-4)command=9;else if(inp[3])command=7;else if(!yohKeys&&back)command=12;else if(!yohKeys&&forward)command=8;}
  if(!yohKeys&&command===1){if(back)command=10;else if(forward)command=11;}
  if(!yohKeys&&command===2&&back)command=13;
  if(!yohKeys&&command===3&&back)command=14;
 }
 if(command>=0){if(!begin(p,q,command)&&p.act)p.buffer={k:command,life:24}}
 if(p.buffer){p.buffer.life--;if(p.buffer.life<=0)p.buffer=null;else if(begin(p,q,p.buffer.k))p.buffer=null}
 p.prevPad=padInput(i);if(!p.act&&!p.block){let dir=Number(inp[1])-Number(inp[0]);p.move=!!dir;if(dir!==p.moveDir||!p.moveTicks){p.moveTicks=0;p.gaitDistance=0;}p.moveDir=dir;if(dir)p.visualDir=dir;p.moveTicks=dir?p.moveTicks+1:0;const running=p.moveTicks>=30;p.vx=dir*(p.d.i===0?(running?3.7:2.05):3.55)*p.d.speed;if(inp[2]&&p.y>=FLOOR-1){p.vy=-10.6;p.jumpAt=frame;sfx('jump')}}else{p.moveTicks=0;if(!p.act)p.vx*=.55;}
}
function endRound(){if(roundState!=='fight')return;let a=players[0],b=players[1],w=a.hp===b.hp?-1:a.hp>b.hp?0:1;if(w>=0)score[w]++;players.forEach((p,i)=>{p.result=w<0?null:i===w?'victory':'defeat';p.resultStart=frame;p.act=null;p.vx=p.vy=0;p.y=FLOOR;p.move=false;p.block=false;p.knockTicks=0;p.aw=0});roundState='ko';roundTicks=150;matchEnded=score.some(x=>x>=2);$('#status').textContent=w<0?'EMPATE':data[pick[w]].name+' VENCEU';sfx('ko')}
function step(){if(!active||paused)return;if(roundState==='fight'&&hitstop>0){hitstop--;return}frame++;if(roundState==='intro'){if(--roundTicks<=0){roundState='fight';$('#status').textContent='FIGHT!';tone(440,.2,'square',.1,880)}return}
 if(roundState==='ko'){if(--roundTicks<=0){if(matchEnded){if(mode==='arcade'&&score[0]>=2&&++arcadeWins<7){pick[1]=(pick[1]+1)%data.length;if(pick[1]===pick[0])pick[1]=(pick[1]+1)%data.length;score=[0,0];round=1;newRound()}else{roundState='done';$('#status').textContent=(score[0]>score[1]?data[pick[0]].name:data[pick[1]].name)+' • CAMPEÃO'}}else{round++;newRound()}}return}if(roundState!=='fight')return;
 clock--;if(mode==='train')clock=99*60;
 const previousX=players.map(p=>p.x);players.forEach((p,i)=>{let q=players[1-i];if(!p.act)p.dir=p.x<q.x?1:-1;p.stun=Math.max(0,p.stun-1);p.guardStun=Math.max(0,p.guardStun-1);p.fall=Math.max(0,p.fall-1);p.knockTicks=Math.max(0,p.knockTicks-1);p.hitFlash=Math.max(0,p.hitFlash-1);if(p.d.i!==0)p.aw=Math.max(0,p.aw-1);p.comboTimer=Math.max(0,p.comboTimer-1);if(!p.comboTimer)p.combo=0;p.chainTimer=Math.max(0,p.chainTimer-1);p.energy=Math.min(100,p.energy+(p.aw?.025:.09));if(mode==='train'){p.energy=100;p.hp=100;}control(p,q,i);updateAttack(p,q);p.vx*=p.act||p.stun?.91:1;p.x=clamp(p.x+p.vx,25,W-25);if(p.y<FLOOR||p.vy<0){p.vy+=.46;p.y=Math.min(FLOOR,p.y+p.vy);if(p.y===FLOOR){p.vy=0;p.fall=0;burst(p.x,FLOOR-2,'#aaa4a0',5,1.5)}}})
 let [a,b]=players;if(Math.abs(a.x-b.x)<41&&Math.abs(a.y-b.y)<50){let d=a.x<b.x?-1:1,m=(41-Math.abs(a.x-b.x))/2;a.x=clamp(a.x+d*m,25,W-25);b.x=clamp(b.x-d*m,25,W-25)}
 players.forEach((p,i)=>{if(p.move){const moved=Math.max(0,(p.x-previousX[i])*p.moveDir);p.gaitDistance+=moved;if(moved<.05){p.move=false;p.moveTicks=0;}}});
 shots=shots.filter(s=>{s.life--;s.age++;if(s.age<s.delay)return s.life>0;s.x+=s.vx;s.y+=s.stationary?0:Math.sin(s.age*.3)*(s.kind==='wire'?1.4:0);let q=players.find(x=>x!==s.owner);if(Math.abs(s.x-q.x)<s.r+19&&Math.abs(s.y-(q.y-q.d.height*.48))<s.r+q.d.height*.25){hit(s.owner,q,s.damage,{stun:21,kb:4,heavy:s.r>16});return false}if(shots.length>50)return false;return s.life>0&&s.x>-80&&s.x<W+80});
 buffered.clear();cinemaTick();if(a.hp<=0||b.hp<=0||clock<=0)endRound();$('#roundInfo').textContent='ROUND '+round+' | '+score[0]+' — '+score[1]+(mode==='train'?' | TREINO • VIDA ∞ • DANO TOTAL: '+Math.round(b.damage)+' • MAIOR COMBO: '+comboRecord:'');}
function cinemaTick(){if(cinematic){if(--cinematic.life<=0)cinematic=null;return true}return false}
function background(){if(window.LocalPacks?.background(g,stage,W,H))return;if(stage>=3&&extraReady){let i=stage-3,w=extraImg.width/2,h=extraImg.height/2;g.drawImage(extraImg,(i%2)*w,Math.floor(i/2)*h,w,h,0,0,W,H)}else if(stageReady){let h=stageImg.height/3,w=h*W/H,shift=players.length?((players[0].x+players[1].x)/2-W/2)*.22:0;let sx=clamp((stageImg.width-w)/2+shift,0,stageImg.width-w);g.drawImage(stageImg,sx,Math.min(stage,2)*h,w,h,0,0,W,H)}else{rect(g,0,0,W,H,'#263956');rect(g,0,270,W,90,'#392e35')}for(let i=0;i<23;i++){let x=(i*71+frame*(stage===1?.8:.3))%W,y=(i*37+frame*.18)%260;g.globalAlpha=.38;rect(g,x,y,2,2,stage===1?'#eea65d':'#bee8c5')}g.globalAlpha=1}
function pose(p){if(p.hitFlash||p.guardStun||p.stun)return 'guard';if(p.block)return 'guard';if(p.act){let {spec:s,t}=p.act;if(t<s.start*.55)return 'idle';if(t<s.start)return s.kind==='normal'?'run':'special';if(t<s.start+s.active+Math.min(6,s.rec))return s.pose;return 'idle'}if(p.y<FLOOR-4)return 'jump';if(p.move)return Math.floor(frame/6)%2?'run':'idle';return 'idle'}
function drawFx(e){let f=e.life/e.max,c=e.color,x=e.owner?e.owner.x+e.dir*36:e.x,y=e.y;g.save();g.translate(x,y);g.globalAlpha=Math.min(1,f*2);g.strokeStyle=c;g.fillStyle=c;g.lineWidth=3;
 if(e.kind==='slash'||e.kind==='dash'){g.scale(e.dir,1);g.beginPath();g.ellipse(0,0,44+(1-f)*20,24,.15,-1.15,1.15);g.stroke();g.strokeStyle='#fff1c7';g.lineWidth=1;g.stroke()}
 else if(e.kind==='impact'){g.rotate(frame*.17);for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.fillRect(8,0,22*f,2)}}
 else if(e.kind==='guard'||e.kind==='ring'){g.beginPath();g.ellipse(0,0,15+(1-f)*45,30+(1-f)*24,0,0,7);g.stroke()}
 else if(e.kind==='super'){g.scale(e.dir,1);let len=440*(1-f+.2);if(e.type==='blocks'){for(let i=0;i<12;i++){g.fillStyle=['#e64931','#efc747','#4981e2'][i%3];g.fillRect(i*23,(i%3-1)*20,22,22)}g.restore();return}if(e.type==='ice'){for(let i=0;i<10;i++){g.fillStyle=i%2?'#d5f9ff':c;g.beginPath();g.moveTo(i*28,45);g.lineTo(i*28+12,-50*f);g.lineTo(i*28+28,45);g.fill()}g.restore();return}if(['blade','spear','rush'].includes(e.type)){g.strokeStyle=c;g.lineWidth=12;g.beginPath();g.ellipse(60,0,100*(1-f+.4),58,0,-1.45,1.45);g.stroke();g.strokeStyle='#fff';g.lineWidth=4;g.stroke();g.restore();return}g.fillStyle=c;g.globalAlpha=f*.7;g.beginPath();g.moveTo(0,-9);g.lineTo(len,-34);g.lineTo(len,34);g.lineTo(0,9);g.fill();g.globalAlpha=f;g.fillStyle='#fff';g.fillRect(0,-5,len,10)}
 g.restore();}
function drawShot(s){if(s.age<s.delay)return;g.save();g.translate(s.x,s.y);let r=s.r,col=s.col;g.fillStyle=col;g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=9;g.lineWidth=3;
 switch(s.kind){
 case 'blocks':for(let i=0;i<3;i++){g.fillStyle=['#f45246','#ecc54b','#548dcc'][i];rect(g,-r+i*r*.6,-r/2,r*.75,r*.75,g.fillStyle)}break;
 case 'ice':g.rotate(Math.PI/4);g.fillRect(-r,-r,r*2,r*2);g.fillStyle='#dfedff';g.fillRect(-r,-r,r*.65,r*2);break;
 case 'flame':g.beginPath();g.moveTo(-r*2,-r*.3);g.quadraticCurveTo(-r,-r*2,r,-r);g.quadraticCurveTo(r*2,0,r,r);g.quadraticCurveTo(-r,r*1.4,-r*2,-r*.3);g.fill();g.fillStyle='#fff29e';g.fillRect(-r/2,-r/2,r,r);break;
 case 'koOni':g.scale(Math.sign(s.vx),1);g.fillStyle='#79aa44';g.beginPath();g.ellipse(0,0,10,13,-.4,0,7);g.fill();g.fillStyle='#d1ed92';g.beginPath();g.ellipse(3,-9,5,10,.7,0,7);g.fill();g.fillStyle='#fff';g.fillRect(2,-2,2,2);g.fillRect(6,-2,2,2);break;
 case 'wave':g.scale(Math.sign(s.vx),1);g.lineWidth=5;g.beginPath();g.ellipse(-7,0,16,23,0,-1.15,1.15);g.stroke();g.lineWidth=2;g.strokeStyle='#fff6cd';g.stroke();break;
 case 'gun':g.fillRect(-r*2,-2,r*4,4);g.fillStyle='white';g.fillRect(-r,-1,r*2,2);break;
 case 'wire':case 'sound':case 'seal':g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.beginPath();g.arc(0,0,r*.6,0,7);g.stroke();break;
 case 'summon':case 'totem':g.globalAlpha=.7;g.beginPath();g.moveTo(-r,r);g.lineTo(-r*.7,-r);g.lineTo(0,-r*1.4);g.lineTo(r*.7,-r);g.lineTo(r,r);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(-r*.4,-r*.4,r*.8,3);break;
 default:g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle='white';g.fillRect(-r*.35,-r*.35,r*.7,r*.7)}
 g.restore()}
function hud(){g.textBaseline='top';g.font='bold 11px sans-serif';for(let i=0;i<2;i++){let p=players[i],x=i?355:15;g.font='bold 11px sans-serif';rect(g,x-3,12,273,23,'#151320');rect(g,x,15,267,17,'#542d36');let w=267*p.hp/100;rect(g,i?x+267-w:x,15,w,17,p.hp<25?'#e75e42':'#e7b94c');rect(g,i?x+267-w:x,15,w,4,'#fff1b9');rect(g,x,37,267,8,'#1d2531');rect(g,i?x+267-(267*p.energy/100):x,37,267*p.energy/100,8,p.d.color);rect(g,x-1,48,269,25,'#121320a8');g.fillStyle='#fff';g.textAlign=i?'right':'left';g.fillText(p.d.name,i?x+267:x,49);g.font='bold 10px monospace';g.fillStyle=p.d.color;g.fillText((p.d.i===0?window.YohCombat.names[p.aw]+' • ':'FURYOKU ')+Math.floor(p.energy)+'%',i?x+267:x,62);for(let k=0;k<2;k++){g.fillStyle=k<score[i]?'#efc765':'#353340';g.fillRect(i?612-k*12:17+k*12,76,9,9)}if(p.combo>1&&p.comboTimer){g.font='italic bold 25px sans-serif';g.fillStyle='#ffef9b';g.textAlign=i?'right':'left';g.fillText(p.combo+' HIT!',i?W-18:18,103)}}
 rect(g,W/2-25,12,50,45,'#121725');g.textAlign='center';g.fillStyle='#f5e4a3';g.font='bold 27px monospace';g.fillText(mode==='train'?'∞':String(Math.ceil(clock/60)).padStart(2,'0'),W/2,20);g.font='bold 9px monospace';g.fillText('ROUND '+round,W/2,46)}
function overlay(label){rect(g,0,138,W,71,'#11111ecb');g.font='italic bold 35px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=5;g.strokeStyle='#3b2630';g.strokeText(label,W/2,174);g.fillStyle='#ffe7a1';g.fillText(label,W/2,174)}
function render(){if(!active)return;background();if(!players.length)return;g.save();background();if(shake>0){g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake--}
 if(cinematic){rect(g,0,0,W,H,'#11112380');for(let i=0;i<13;i++)rect(g,0,i*28,W,1+Math.random()*2,cinematic.p.d.color+'66')}
 for(let p of players){g.fillStyle='#13152288';g.beginPath();g.ellipse(p.x,FLOOR+2,22,5,0,0,7);g.fill();if(p.aw&&p.d.i!==0){g.save();g.globalAlpha=.25;g.fillStyle=p.d.color;g.beginPath();g.ellipse(p.x,p.y-62,35+Math.sin(frame*.2)*4,68,0,0,7);g.fill();g.restore()}sprite(g,p.d,p.x,p.y,p.move&&!p.act&&!p.stun&&!p.block?(p.moveDir||p.dir):p.dir,pose(p),frame,{damage:p.hitFlash,aw:p.aw,charge:p.act&&p.act.t<p.act.spec.start,player:p})}
 if(debugBoxes){for(let p of players){g.save();g.lineWidth=1;g.strokeStyle='#52ff91';g.strokeRect(p.x-19,p.y-p.d.height,38,p.d.height);if(p.act&&p.act.t>=p.act.spec.start&&p.act.t<p.act.spec.start+p.act.spec.active&&(p.d.i!==0||['melee','yohSuper','counter'].includes(p.act.spec.kind))){g.strokeStyle='#ff5767';let r=p.act.spec.reach||p.d.reach+25;g.strokeRect(p.dir===1?p.x:p.x-r,p.y-82,r,65)}g.restore()}}shots.forEach(drawShot);fx=fx.filter(e=>{drawFx(e);if(!paused)e.life--;return e.life>0});particles=particles.filter(p=>{rect(g,p.x,p.y,p.size,p.size,p.color);if(!paused){p.x+=p.vx;p.y+=p.vy;p.vy+=.15;p.life--}return p.life>0});g.restore();hud();if(cinematic){g.fillStyle='#11101cdd';g.fillRect(0,98,W,28);g.font='bold 17px sans-serif';g.fillStyle=cinematic.p.d.color;g.textAlign='center';g.fillText(cinematic.label.toUpperCase(),W/2,102)}
 if(roundState==='intro')overlay(roundTicks>26?'ROUND '+round:'FIGHT!');if(roundState==='ko'&&roundTicks>109)overlay('K.O.');if(roundState==='done')overlay(score[0]>score[1]?'VITÓRIA!':'DERROTA');if(paused)overlay('PAUSA')}
let last=0,acc=0;function loop(t){if(!last)last=t;acc+=Math.min(100,t-last);last=t;while(acc>=1000/60){step();acc-=1000/60}render();beat();requestAnimationFrame(loop)}requestAnimationFrame(loop);

{ const script=document.createElement('script');script.src='local-packs.js?v=2';script.onload=()=>window.LocalPacks.attach(data,$('#stage'),()=>({paused,toggle:togglePause}));document.head.append(script); }

