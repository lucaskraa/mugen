/* Downloads the exact original MUGEN files into this browser's memory.
   No anime character binaries are hosted in this repository. */
"use strict";
(() => {
 const MB=1024*1024;
 const raw=(p,f)=>"https://raw.githubusercontent.com/"+p.repo+"/"+p.ref+"/"+f.source.split("/").map(encodeURIComponent).join("/");
 const controls=(manifest)=>new Promise((resolve)=>{
   const overlay=document.getElementById("overlay"), box=document.createElement("div");
   box.style.cssText="width:min(90vw,480px);max-height:55dvh;overflow:auto;padding:12px;background:#172033;border:1px solid #627aab;border-radius:12px;color:white;font:14px system-ui";
   const title=document.createElement("strong");title.textContent="Escolha os lutadores para carregar";box.append(title);
   const note=document.createElement("p");note.textContent="Os packs originais são baixados diretamente dos autores para o celular. Jogo de fã não comercial. Mais personagens usam mais memória.";box.append(note);
   const opts=[];
   for(const [i,p] of manifest.packs.entries()){
     const label=document.createElement("label");label.style.cssText="display:flex;align-items:center;gap:10px;padding:7px 0;min-height:36px";
     const cb=document.createElement("input");cb.type="checkbox";cb.checked=i<4;cb.style.cssText="width:22px;height:22px";
     label.append(cb,document.createTextNode(p.name+" · "+p.anime+" · "+(p.size/MB).toFixed(1)+" MB"));box.append(label);opts.push({cb,p});
   }
   const total=document.createElement("p"),go=document.createElement("button");go.type="button";go.textContent="CARREGAR E JOGAR";go.style.cssText="display:block;width:100%;min-height:48px;background:#e6b354;color:#112238;border:0;border-radius:8px;font-weight:bold";
   function update(){const list=opts.filter(x=>x.cb.checked).map(x=>x.p),bytes=list.reduce((a,p)=>a+p.size,0);total.textContent=list.length+" lutadores · "+(bytes/MB).toFixed(1)+" MB"+(bytes>120*MB?" — diminua a seleção":"");go.disabled=list.length<2||bytes>120*MB;return list}
   opts.forEach(x=>x.cb.onchange=update);box.append(total,go);overlay.append(box);update();go.onclick=()=>{const selected=update();if(go.disabled)return;box.remove();resolve(selected)};
 });
 async function mount(setStatus,setProgress){
   const response=await fetch("anime-manifest.json",{cache:"no-cache"});if(!response.ok)throw Error("Manifesto de lutadores indisponível.");
   const manifest=await response.json();
   let selected;
   if(new URLSearchParams(location.search).get("smoke")==="1")selected=manifest.packs.slice(0,2);
   else selected=await controls(manifest);
   const total=selected.reduce((a,p)=>a+p.size,0);let done=0;
   const loaded=[],failed=[];
   for(const p of selected){
     try{
       setStatus("Carregando "+p.name+"...");
       const entries=[];
       for(let i=0;i<p.files.length;i+=3){
         const batch=await Promise.all(p.files.slice(i,i+3).map(async f=>{
           const r=await fetch(raw(p,f));if(!r.ok)throw Error("HTTP "+r.status+" — "+f.path);
           const b=new Uint8Array(await r.arrayBuffer());
           if(b.length!==f.size)throw Error("Arquivo incompleto: "+f.path);
           done+=b.length;setProgress(Math.min(1,done/total));return [f.path,b];
         }));entries.push(...batch);
       }
       // Install a complete pack only after every download succeeds.
       for(const [path,bytes] of entries)globalThis.fs.writeFileSync("/ikemen/chars/"+p.id+"/"+path,bytes);
       loaded.push(p);
     }catch(err){failed.push(p.name+": "+err.message);console.error("Pack skipped",p.id,err)}
   }
   if(loaded.length<2)throw Error("Menos de dois lutadores carregaram. "+failed.join("; "));
   let select="[Characters]\n";
   for(const p of loaded)select+=p.id+"/"+p.definition+", stages/stage0-720.def, music=sound/cross-battle-loop.ogg\n";
   select+="randomselect\n\n[ExtraStages]\nstages/stage0-720.def, music=sound/cross-battle-loop.ogg\nstages/takezo.def, music=sound/cross-battle-loop.ogg\n\n[Options]\narcade.maxmatches = 6,0,0,0,0,0,0,0,0,0\nteam.maxmatches = 4,0,0,0,0,0,0,0,0,0\nsurvival.maxmatches = -1,0,0,0,0,0,0,0,0,0\n";
   globalThis.fs.writeFileSync("/ikemen/data/select.def",new TextEncoder().encode(select));
   window.__animeLoaded=loaded.map(p=>p.name);window.__animeFailures=failed;
   console.log("ANIME_PACKS_READY",window.__animeLoaded,failed);window.__ikemenBootLog?.push("ANIME_PACKS_READY "+window.__animeLoaded.join(", "));
   setStatus(loaded.length+" lutadores prontos para iniciar"+(failed.length?" · "+failed.length+" falharam":""));setProgress(1);
 }
 window.AnimePacks={mount};
})();
