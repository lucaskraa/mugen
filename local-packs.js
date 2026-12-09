/* Local, user-authorized MUGEN animation packs. No files are uploaded. */
(() => {
  'use strict';
  const MAX_BYTES=64*1024*1024, MAX_PIXELS=12*1024*1024;
  function parseAIR(text) {
    const actions=new Map(); let action;
    for(const raw of text.split(/\r?\n/)){
      const line=raw.split(';')[0].trim(), head=line.match(/^\[\s*Begin\s+Action\s+(-?\d+)\s*\]$/i);
      if(head){action={frames:[],loop:0};actions.set(+head[1],action);continue}
      if(!action)continue;
      if(/^loopstart$/i.test(line)){action.loop=action.frames.length;continue}
      const fields=line.split(',').map(v=>v.trim());
      if(fields.length<5||!fields.slice(0,5).every(v=>/^-?\d+$/.test(v)))continue;
      const [group,image,x,y,ticks]=fields.slice(0,5).map(Number);
      if(action.frames.length>=4096)throw Error('AIR tem ações muito extensas.');
      action.frames.push({key:group+':'+image,x,y,ticks:ticks<0?-1:Math.max(1,ticks),flip:(fields[5]||'').toUpperCase()});
    }
    return actions;
  }
  function decodePCX(b, prior, shared) {
    if(b.length<128||b[0]!==10||b[2]!==1||b[3]!==8||b[65]!==1)throw Error('PCX não é de 8 bits indexado.');
    const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
    const w=v.getUint16(8,true)-v.getUint16(4,true)+1,h=v.getUint16(10,true)-v.getUint16(6,true)+1,stride=v.getUint16(66,true);
    if(w<1||h<1||w>2048||h>2048||stride<w||stride*h>MAX_PIXELS)throw Error('Dimensões PCX inválidas.');
    const embedded=b.length>=897&&b[b.length-769]===12;
    const pal=shared&&prior?prior:embedded?b.slice(b.length-768):null;
    if(!pal)throw Error('Paleta PCX ausente (paletas ACT externas não suportadas).');
    const end=embedded?b.length-769:b.length, indices=new Uint8Array(stride*h);
    let p=128,q=0;
    while(q<indices.length&&p<end){
      let val=b[p++],n=1;
      if((val&192)===192){n=val&63;if(!n||p>=end)throw Error('RLE PCX inválido.');val=b[p++]}
      if(q+n>indices.length)throw Error('RLE PCX excede imagem.');
      indices.fill(val,q,q+n);q+=n;
    }
    if(q!==indices.length)throw Error('PCX truncado.');
    const rgba=new Uint8ClampedArray(w*h*4);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const k=indices[y*stride+x],i=(y*w+x)*4;rgba[i]=pal[k*3];rgba[i+1]=pal[k*3+1];rgba[i+2]=pal[k*3+2];rgba[i+3]=k?255:0;
    }
    return {w,h,rgba,pal};
  }
  function decodeSFF(buffer,wanted) {
    if(buffer.byteLength>MAX_BYTES||buffer.byteLength<512)throw Error('SFF inválido ou maior que 64 MB.');
    const b=new Uint8Array(buffer),v=new DataView(buffer);
    if(String.fromCharCode(...b.slice(0,11))!=='ElecbyteSpr')throw Error('Assinatura SFF inválida.');
    if(b[15]!==1)throw Error('Somente SFF v1 (PCX) é suportado; SFF v2 precisa de conversão.');
    const count=v.getUint32(20,true),header=v.getUint32(28,true);
    if(!count||count>12000||header<32||header>512)throw Error('Cabeçalho SFF inválido.');
    const entries=[],seen=new Set();let off=v.getUint32(24,true),pal=null,total=0;
    for(let i=0;i<count;i++){
      if(off<512||off+header>b.length||seen.has(off))throw Error('Encadeamento SFF inválido.');
      seen.add(off);
      const next=v.getUint32(off,true),len=v.getUint32(off+4,true),ax=v.getInt16(off+8,true),ay=v.getInt16(off+10,true),
      key=v.getInt16(off+12,true)+':'+v.getInt16(off+14,true),link=v.getUint16(off+16,true),shared=!!b[off+18];
      if(len&&off+header+len>b.length)throw Error('Sprite truncado.');
      const pcx=len?b.subarray(off+header,off+header+len):null;
      if(pcx&&!shared&&pcx.length>=897&&pcx[pcx.length-769]===12)pal=pcx.slice(pcx.length-768);
      if(pcx&&!pal&&pcx.length>=897&&pcx[pcx.length-769]===12)pal=pcx.slice(pcx.length-768);
      entries.push({key,pcx,link,shared,pal,ax,ay});
      if(i<count-1&&(!next||next<=off))throw Error('Lista SFF incompleta.');
      off=next;
    }
    const result=new Map(), cache=new Map();
    function resolve(i,depth=0){
      if(depth>64||!entries[i])throw Error('Sprite vinculado inválido.');
      if(cache.has(i))return cache.get(i);
      const e=entries[i];
      let image;
      if(e.pcx){image=decodePCX(e.pcx,e.pal,e.shared);total+=image.w*image.h;if(total>MAX_PIXELS)throw Error('Limite de memória de sprites excedido.')}
      else {if(e.link>=i)throw Error('Referência de sprite inválida.');image=resolve(e.link,depth+1)}
      cache.set(i,image);return image;
    }
    for(let i=0;i<entries.length;i++){const e=entries[i];if(wanted.has(e.key))result.set(e.key,{...resolve(i),ax:e.ax,ay:e.ay})}
    return result;
  }
  function frameAt(action,tick,loop){
    if(!action?.frames.length)return null;
    let t=Math.max(0,Math.floor(tick)),start=0;
    const f=action.frames;
    for(let i=0;i<f.length;i++){if(f[i].ticks<0||t<f[i].ticks)return f[i];t-=f[i].ticks}
    if(!loop)return f[f.length-1];
    start=Math.min(action.loop,f.length-1);
    const n=f.slice(start).reduce((sum,e)=>sum+Math.max(1,e.ticks),0);
    t%=n;
    for(let i=start;i<f.length;i++){if(f[i].ticks<0||t<f[i].ticks)return f[i];t-=f[i].ticks}
    return f[start];
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={parseAIR,decodePCX,decodeSFF,frameAt};return}
  const packs=new Map(), stages=new Map(), effects=new Map();
  const builtForest=new Image();builtForest.src='assets/cc0/forest.png';
  const builtinMusic=new Audio('assets/cc0/fight.ogg');builtinMusic.loop=true;builtinMusic.volume=.27;
  const builtinSwish=new Audio('assets/cc0/swish.ogg');builtinSwish.volume=.6;
  const builtinHit=new Audio('assets/cc0/punch.ogg');builtinHit.volume=.68;
  const defaultMusic={a:builtinMusic},defaultEffect={a:builtinSwish},defaultHit={a:builtinHit};let bgm=null;
  const standard={idle:0,run:20,back:21,jump:41,guard:130,light:200,heavy:210,special:1000,hit:5000,victory:180,defeat:170};
  async function importFighter(id,sff,air,mapping,scale){
    if(!sff||!air||sff.size>MAX_BYTES||air.size>2*1024*1024)throw Error('Selecione SFF e AIR válidos (64 MB / 2 MB).');
    const a=parseAIR(await air.text()),map={...standard,...mapping};
    if(!a.get(map.idle)?.frames.length)throw Error('Ação idle não encontrada.');
    const wanted=new Set();
    for(const num of Object.values(map))for(const f of a.get(num)?.frames||[])if(!f.key.startsWith('-'))wanted.add(f.key);
    const sprites=decodeSFF(await sff.arrayBuffer(),wanted);
    const images=new Map();
    for(const [key,s] of sprites){
      const c=document.createElement('canvas');c.width=s.w;c.height=s.h;
      c.getContext('2d').putImageData(new ImageData(s.rgba,s.w,s.h),0,0);
      images.set(key,{canvas:c,ax:s.ax,ay:s.ay,w:s.w,h:s.h});
    }
    const complete=Object.keys(map).filter(k=>a.get(map[k])?.frames.some(f=>images.has(f.key)));
    if(!complete.includes('idle'))throw Error('Não há sprite utilizável na ação idle.');
    const pixels=Array.from(images.values()).reduce((n,s)=>n+s.w*s.h,0);
    if(pixels+Array.from(packs.entries()).reduce((n,[k,v])=>n+(k===id?0:v.pixels),0)>48*1024*1024)throw Error('Limite total de memória de packs excedido. Restaure outro lutador.');
    packs.set(id,{a,map,images,scale,complete,pixels});
    return complete;
  }
  function draw(ctx,p,x,y,dir,pose,t){
    const pack=packs.get(p.d.i);if(!pack)return false;
    let k=p.result|| (p.hitFlash||p.stun?'hit':p.move&&!p.act&&!p.block?(p.moveDir&&p.moveDir!==p.dir?'back':'run'):pose);
    if(!pack.complete.includes(k))return false;
    const key=k+':'+(p.act?.spec?.kind||'');
    if(p._localAnimation!==key){p._localAnimation=key;p._localStart=t}
    const f=frameAt(pack.a.get(pack.map[k]),t-p._localStart,['idle','run','back','guard'].includes(k));
    if(!f||f.key.startsWith('-'))return true;
    const im=pack.images.get(f.key);if(!im)return false;
    const s=pack.scale,fx=f.flip.includes('H')?-1:1,fy=f.flip.includes('V')?-1:1;
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale((k==='back'?p.dir:dir)*s,s);ctx.translate(f.x,f.y);ctx.scale(fx,fy);
    ctx.drawImage(im.canvas,-im.ax,-im.ay);ctx.restore();return true;
  }
  async function imageFile(file){
    if(!file||!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>12*1024*1024)throw Error('Escolha uma imagem PNG/JPG/WebP de até 12 MB.');
    const url=URL.createObjectURL(file),img=new Image();
    try{img.src=url;await img.decode();if(img.width*img.height>16000000)throw Error('Imagem muito grande.');return img}finally{URL.revokeObjectURL(url)}
  }
  function audioFile(file,loop){
    if(!file||!file.type.startsWith('audio/')||file.size>25*1024*1024)throw Error('Escolha um arquivo de áudio de até 25 MB.');
    const url=URL.createObjectURL(file),a=new Audio(url);a.loop=loop;a.volume=loop?.35:.65;return {a,url};
  }
  function dispose(o){if(o){o.a.pause();if(o.url)URL.revokeObjectURL(o.url)}}
  function music(enabled){
    const track=bgm||defaultMusic;
    if(bgm)builtinMusic.pause();
    if(track.a.error||track.failed)return false;
    if(enabled){if(track.a.paused&&!track.pending){track.pending=true;track.a.play().catch(()=>{track.failed=true}).finally(()=>{track.pending=false})}}else track.a.pause();
    return true;
  }
  function effect(kind,enabled){
    const o=effects.get(kind)||(['sword','whoosh'].includes(kind)?defaultEffect:kind==='hit'?defaultHit:null);if(!o||!enabled||o.a.error)return false;
    o.a.currentTime=0;o.a.play().catch(()=>{});return true;
  }
  function attach(roster,stageSelect,getState){
    const button=document.createElement('button');button.textContent='Packs locais';button.type='button';
    document.querySelector('.fightTop').append(button);
    const dialog=document.createElement('dialog');dialog.style.cssText='max-width:min(520px,90vw);max-height:82vh;overflow:auto;background:#161b2b;color:white;border:1px solid #d4ac79;padding:18px;border-radius:8px;text-align:left';
    dialog.innerHTML='<h3>Packs locais autorizados</h3><p>Arquivos ficam no navegador nesta sessão. A seleção circular não é alterada. Use apenas material com permissão de uso.</p><fieldset><legend>Animações MUGEN SFF v1 + AIR</legend><label>Lutador <select data-fighter></select></label><p><label>SFF <input data-sff type="file" accept=".sff"></label></p><p><label>AIR <input data-air type="file" accept=".air"></label></p><label>Escala <input data-scale type="number" value="1" min=".1" max="5" step=".1"></label><p><label>Ações personalizadas (opcional, JSON)<br><textarea data-map rows="3" placeholder=\'{ "light": 200, "special": 1000 }\'></textarea></label></p><button data-load>Carregar animações</button><button data-reset>Restaurar lutador</button></fieldset><fieldset><legend>Cenário</legend><select data-stage></select><input data-image type="file" accept="image/png,image/jpeg,image/webp"><button data-set-stage>Carregar imagem</button><button data-clear-stage>Restaurar</button></fieldset><fieldset><legend>Áudio</legend><p>Recursos livres: <a style="color:#9bdfff" target="_blank" rel="noopener noreferrer" href="https://opengameart.org/content/fast-fight-battle-music">Música CC0</a> · <a style="color:#9bdfff" target="_blank" rel="noopener noreferrer" href="https://opengameart.org/content/battle-sound-effects">Efeitos CC0</a></p><p><input data-music type="file" accept="audio/*"><button data-set-music>Carregar música</button><button data-clear-music>Restaurar</button></p><select data-kind><option>hit</option><option>guard</option><option>sword</option><option>whoosh</option><option>jump</option><option>super</option><option>ko</option></select><input data-fx type="file" accept="audio/*"><button data-set-fx>Carregar efeito</button><button data-clear-fx>Restaurar</button></fieldset><p data-status role="status" aria-live="polite"></p><button data-close>Fechar</button>';
    document.querySelector('#battle').append(dialog);
    const q=s=>dialog.querySelector('[data-'+s+']'),msg=t=>q('status').textContent=t;
    roster.forEach(d=>{const o=new Option(d.name,String(d.i));q('fighter').append(o)});
    Array.from(stageSelect.options).forEach(o=>q('stage').append(new Option(o.text,o.value)));
    let wasPaused=false;
    button.addEventListener('click',()=>{const state=getState();wasPaused=state.paused;if(!wasPaused)state.toggle();q('stage').value=stageSelect.value;dialog.showModal()});
    dialog.addEventListener('close',()=>{if(!wasPaused&&getState().paused)getState().toggle()});
    q('close').onclick=()=>dialog.close();
    const run=(name,fn)=>{q(name).onclick=async()=>{q(name).disabled=true;try{await fn()}catch(e){msg(e.message||'Arquivo incompatível.')}finally{q(name).disabled=false}}};
    run('load',async()=>{
      const scale=Number(q('scale').value);if(!Number.isFinite(scale)||scale<.1||scale>5)throw Error('Escala entre 0,1 e 5.');
      const mapping=JSON.parse(q('map').value.trim()||'{}');
      if(!mapping||Array.isArray(mapping)||typeof mapping!=='object'||Object.entries(mapping).some(([k,v])=>!Object.hasOwn(standard,k)||!Number.isInteger(v)))throw Error('Mapeamento de ações inválido.');
      const complete=await importFighter(+q('fighter').value,q('sff').files[0],q('air').files[0],mapping,scale);
      msg('Carregado: '+complete.join(', ')+'. Ações ausentes usam a arte existente. Golpes e hitboxes continuam da engine web.');
    });
    q('reset').onclick=()=>{packs.delete(+q('fighter').value);msg('Lutador restaurado.')};
    run('set-stage',async()=>{stages.set(+q('stage').value,await imageFile(q('image').files[0]));msg('Cenário carregado.')});
    q('clear-stage').onclick=()=>{stages.delete(+q('stage').value);msg('Cenário restaurado.')};
    run('set-music',()=>{const next=audioFile(q('music').files[0],true);dispose(bgm);bgm=next;msg('Música carregada.')});
    q('clear-music').onclick=()=>{dispose(bgm);bgm=null;msg('Música restaurada.')};
    run('set-fx',()=>{const k=q('kind').value,next=audioFile(q('fx').files[0],false);dispose(effects.get(k));effects.set(k,next);msg('Efeito carregado.')});
    q('clear-fx').onclick=()=>{const k=q('kind').value;dispose(effects.get(k));effects.delete(k);msg('Efeito restaurado.')};
  }
  window.LocalPacks={attach,draw,background(ctx,stage,w,h){const img=stages.get(stage)||(stage===2&&builtForest.complete&&builtForest.naturalWidth?builtForest:null);if(!img)return false;ctx.drawImage(img,0,0,w,h);return true},music,effect};
})();
