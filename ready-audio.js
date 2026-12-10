(()=>{"use strict";
const root="assets/ready-audio/";
const tracks={menu:new Audio(root+"music/menu-loop.ogg"),battle:new Audio(root+"music/battle-loop.ogg")};
for(const a of Object.values(tracks)){a.loop=true;a.volume=.32;a.preload="metadata";}
const map={hit:"hit-medium",guard:"shield",super:"projectile",whoosh:"dodge",jump:"dodge",ko:"ko",sword:"hit-light",spiritSword:"hit-heavy",spiritOn:"projectile",spiritOff:"dodge"};
const sounds={}; for(const n of new Set([...Object.values(map),"menu-confirm","menu-move","land"])){const a=new Audio(root+"sfx/"+n+".ogg");a.preload="auto";sounds[n]=a;}
let unlocked=false,enabled=true,current=null,pending=false,failed=false;
function play(n){const a=sounds[n];if(!a||!enabled||!unlocked||a.error)return false;const copy=a.cloneNode();copy.volume=.48;copy.play().catch(()=>{});return true;}
function music(battle){const button=document.getElementById("audioToggle");enabled=!button||!button.textContent.includes("DESLIGADO");const inBattle=!document.getElementById("battle")?.hidden;const next=enabled&&unlocked?(battle?"battle":inBattle?null:"menu"):null;if(next!==current){if(current)tracks[current].pause();current=next;pending=false;failed=false;}if(current&&!pending&&!failed&&tracks[current].paused){const a=tracks[current];pending=true;a.play().catch(()=>{if(tracks[current]===a)failed=true;}).finally(()=>{pending=false;});}return !failed;}
window.ReadyAudio={music,effect:(kind,on)=>{enabled=on;return !on||play(map[kind]);}};
function unlock(){unlocked=true;failed=false;}document.addEventListener("pointerdown",unlock,true);document.addEventListener("keydown",unlock,true);
document.addEventListener("click",e=>{unlock();if(e.target.closest("button")&&!e.target.closest("#audioToggle,#audioBattle"))play("menu-confirm");const visibleBattle=!document.getElementById("battle")?.hidden;music(visibleBattle&&document.getElementById("pause")?.textContent!=="Continuar");});
})();
