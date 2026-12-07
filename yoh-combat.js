/* Original arcade-style move data. Times are simulation ticks at 60 Hz.
   0 base, 1 summon, 2 possession, 3 weapon, 4 armor, 5 Spirit of Sword, 6 Byakkō. */
(() => {
  'use strict';
  const names=['Base','Amidamaru','Hyōi Gattai','Over Soul','Over Soul V.2','Spirit of Sword','Byakkō'];
  const idle=['idle','spiritIdle','incorporate','overSoul','gold','spiritSword','transform'];
  const melee=(name,anim,start,active,rec,damage,reach,extra={})=>({name,anim,start,active,rec,damage,reach,kind:'melee',pose:'light',...extra});
  const special=(name,anim,start,active,rec,damage,reach,extra={})=>melee(name,anim,start,active,rec,damage,reach,{cost:14,pose:'special',...extra});
  const superMove=(name,anim,start,active,rec,damage,reach,cost=60)=>special(name,anim,start,active,rec,damage,reach,{cost,kind:'yohSuper',pose:'special',heavy:true,marks:[0,Math.floor(active/2),active-1],launch:true});
  const utility=(name,anim,start,active,rec,cost,kind)=>({name,anim,start,active,rec,cost,kind,pose:'special'});
  const transitions=[
    ['Invocar Amidamaru','summon',12],['Hyōi Gattai','incorporate',10],['Over Soul • Harusame','overSoul',12],
    ['Over Soul V.2','gold',14],['Spirit of Sword','spiritSword',16],['Byakkō','transform',18]
  ];
  function spec(p,k) {
    const f=Math.max(0,Math.min(6,p.aw||0)), chain=(p.chainTimer?p.chain:0)%3;
    if(k===5){
      if(f===6)return utility('Forma máxima','transform',1,1,1,0,'none');
      let [name,anim,cost]=transitions[f];
      return {...utility(name,anim,36,1,3,cost,'yohForm'),target:f+1};
    }
    if(k===6)return f?{...utility('Retorno à forma base',f===1?'dismiss':'return',25,1,4,0,'yohForm'),target:0}:utility('Forma base','idle',1,1,1,0,'none');
    if(k===7)return melee('Corte baixo','low',8,5,10,7,88,{low:true});
    if(k===8)return melee('Corte diagonal','medium',10,5,10,8.5,94,{heavy:true});
    if(k===9)return melee('Corte aéreo','airSlash',8,7,13,8,91,{air:true});
    if(k===10)return utility('Esquiva','evade',3,11,10,0,'evade');
    if(k===11)return melee('Agarrão','throw',7,5,19,11,48,{unblockable:true,heavy:true,launch:true,lunge:5});
    if(k===12)return {...utility('Contra-ataque','counter',4,13,16,4,'counter'),damage:11,reach:98};
    if(k===13)return {...utility('Sankiraimon','sankiraimon',12,12,12,10,'purify'),reach:110};
    if(k===14)return utility('Nyorai','nyorai',9,20,7,3,'stance');
    if(k===15)return superMove('Amidamaru gigante','giant',25,22,20,9,180,50);
    if(k===16)return superMove('Gokōjin gigante dourado','goldGiant',27,24,22,10,190,65);
    if(k===0){
      const anim=f===1?'spiritLight':f===3?'spiritWave':f===4?'haloBump':f===5?'daiGokojin':f===6?'byakkou':['light','medium','heavy'][chain];
      return melee(['Corte rápido','Corte diagonal','Corte ascendente'][chain],anim,[6,7,9][chain],5,[7,8,11][chain],[5,6.5,9][chain],f>=3?108:82,{comboStep:chain,launch:chain===2,lunge:[4,7,10][chain],heavy:chain===2});
    }
    if(k===1)return melee('Corte pesado',f===1?'spiritRise':f===4?'missile':f===5?'daiGokojin':f===6?'byakkou':f===3?'spiritWave':'heavy',11,6,13,13,f>=3?135:103,{launch:true,lunge:8,heavy:true,pose:'heavy'});
    if(f===0){
      if(k===2)return special('Ko-Oni Strike','koOni',12,7,15,8,125,{kind:'yohProjectile',projectile:'koOni',cost:10});
      if(k===3)return utility('Fumon Tonkō','fumon',5,15,12,9,'evade');
      return superMove('Corte de katana','ultimate',16,21,16,7,105,50);
    }
    if(f===1){
      if(k===2)return special('Shinkū Buddha Giri','spiritWave',13,7,15,14,120,{kind:'yohProjectile',projectile:'wave',cost:12});
      if(k===3)return special('Corte ascendente espiritual','spiritRise',11,7,16,15,125,{launch:true,heavy:true});
      return superMove('Amidamaru gigante','giant',25,22,20,9,180,50);
    }
    if(f===2){
      if(k===2)return special('Shinkū Buddha Giri','spiritWave',12,7,14,13,120,{kind:'yohProjectile',projectile:'wave',cost:12});
      if(k===3)return special('Gokōjin','gokojin',9,8,14,16,109,{heavy:true,cost:18});
      return superMove('Gokōjin 100%','gokojin100',20,22,16,9,132,55);
    }
    if(f===3){
      if(k===2)return special('Corte espiritual expansivo','spiritWave',12,8,14,15,120,{kind:'yohProjectile',projectile:'wave',cost:12});
      if(k===3)return {...utility('Amidamaru Shield','shield',7,17,12,12,'shield'),reach:100};
      return superMove('Amidamaru gigante','giant',25,22,20,9,180,50);
    }
    if(f===4){
      if(k===2)return special('Halo Bump','haloBump',10,7,16,16,106,{heavy:true,lunge:20,cost:14});
      if(k===3)return special('Over Soul Missile','missile',10,11,15,17,135,{heavy:true,lunge:30,cost:18,launch:true});
      return superMove('Gokōjin gigante dourado','goldGiant',27,24,22,10,190,65);
    }
    if(f===5){
      if(k===2)return special('Corte expansivo','daiGokojin',13,8,16,19,152,{heavy:true,cost:15});
      if(k===3)return {...utility('Amidamaru Shield','shield',7,17,12,12,'shield'),reach:100};
      return superMove('Dai Gokōjin','daiGokojin',24,20,23,10,185,60);
    }
    if(k===2)return special('Gokōjin Byakkō','byakkou',10,8,15,19,145,{heavy:true,cost:16});
    if(k===3)return {...utility('Anulação de Furyoku','nullify',11,18,14,20,'nullify'),reach:145};
    return {...superMove('Mumumyōyakumu','mumumyoyakumu',24,22,24,10,175,65),purification:true};
  }
  // Explicit exposure schedule per move. The hit key is exposed at
  // exactly the first active tick; faster motion, longer anticipation only
  // for spiritual techniques, and no artificial half-second hold on neutral.
  const contacts={light:3,medium:3,heavy:3,low:3,airSlash:3,
    ultimate:3,spiritLight:2,spiritRise:3,spiritWave:3,koOni:2,
    throw:2,counter:3,gokojin:2,gokojin100:2,haloBump:3,missile:3,
    giant:4,goldGiant:2,daiGokojin:4,byakkou:3,finish:3,
    mumumyoyakumu:3,shield:2,byakkouGuard:2,nullify:2,sankiraimon:2,
    evade:2,fumon:2};
  const timed=(keys,weights,t,d)=>{
    const sum=weights.reduce((a,b)=>a+b,0),at=Math.max(0,t)*sum/Math.max(1,d);
    let end=0;for(let i=0;i<keys.length;i++){end+=weights[i];if(at<end)return keys[i];}
    return keys.at(-1);
  };
  function frame(a){
    const {spec:s,t}=a,total=s.start+s.active+s.rec;
    if(['yohForm','none'].includes(s.kind))return Math.min(5,Math.floor(t/Math.max(1,total)*6));
    if(s.kind==='stance')return t>=s.start?5:timed([0,1,2,3,4],[1,2,2,2,2],t,s.start);
    const hit=contacts[s.anim]??3;
    if(t<s.start){
      const keys=Array.from({length:hit},(_,i)=>i);
      return timed(keys,keys.map((i)=>i===0?1:i===hit-1?3:2),t,s.start);
    }
    if(t<s.start+s.active){
      const keys=Array.from({length:5-hit},(_,i)=>i+hit);
      return timed(keys,keys.map((i)=>i===hit?2:3),t-s.start,s.active);
    }
    const r=t-s.start-s.active;
    // The follow-through persists for a short time; end on the neutral pose.
    return r<Math.min(4,Math.ceil(s.rec*.4))?4:5;
  }
  function help(p){
    return names[p.aw||0]+' | U '+spec(p,2).name+' • I '+spec(p,3).name+' • O '+spec(p,4).name+' | P próxima forma • S voltar';
  }
  window.YohCombat={names,idle,spec,frame,help};
})();
