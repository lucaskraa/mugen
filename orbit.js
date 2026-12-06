(function(){
const ordered=[0,1,2,3,5,7,4,8,6,11,12,9,17,16,23,18,20,10,-1,13];
const list=document.querySelector('#roster');
const buttons=Array.from(list.children);
let rotation=0,cur=0;
const visible=ordered.map((id,n)=>{
 let b=id<0?document.createElement('button'):buttons[id];
 if(id<0){b.textContent='EM BREVE';b.title='Mikihisa Asakura — em desenvolvimento';b.disabled=true;b.className='locked';list.append(b)}
 else{b.title=data[id].name;b.setAttribute('aria-label',data[id].name);b.addEventListener('focus',()=>preview(n));b.addEventListener('mouseenter',()=>preview(n))}
 return b;
});
buttons.forEach((b,i)=>{if(!ordered.includes(i))b.hidden=true});
function position(){visible.forEach((b,n)=>{let outer=n<12,angle=(n-(outer?0:12))*2*Math.PI/(outer?12:8)-Math.PI/2+rotation;let radius=outer?41:23;b.style.left=(50+radius*Math.cos(angle))+'%';b.style.top=(50+radius*Math.sin(angle))+'%'})}
function preview(n){let id=ordered[n];if(id<0)return;cur=n;let box=document.querySelector('#p'+(slot+1));box.querySelector('strong').textContent=data[id].name;portrait(box.querySelector('canvas'),id,slot?-1:1)}
list.addEventListener('wheel',e=>{e.preventDefault();rotation+=Math.sign(e.deltaY)*Math.PI/12;position()},{passive:false});
window.addEventListener('keydown',e=>{if(document.querySelector('#menu').hidden)return;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.key)||e.target.tagName==='SELECT')return;e.preventDefault();if(e.key==='Enter'){visible[cur].click();return}let step=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;do{cur=(cur+step+20)%20}while(ordered[cur]<0);rotation-=step*Math.PI/12;position();visible[cur].focus({preventScroll:true})});
let help=document.createElement('p');help.className='orbit-help';help.textContent='19 disponíveis • 1 em desenvolvimento · Setas ou mouse para escolher · Roda do mouse para girar · Enter confirma';document.querySelector('#menu').append(help);
position();
})();
