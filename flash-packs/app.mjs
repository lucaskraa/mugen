import {scanBitmaps,decodeBitmap,originalConfig,resolveConfig} from "./original-assets.mjs";
import {zipIndex,validatePack,mp3Samples,validateAndroid,sha256} from "./core.mjs";
const $=id=>document.getElementById(id);
const catalog=await fetch("./catalog.json").then(r=>{if(!r.ok)throw Error("Catálogo indisponível.");return r.json()});
const apkInventory=await fetch("./android-inventory.json").then(r=>{if(!r.ok)throw Error("Inventário Android indisponível.");return r.json()});
const effectMeta=await fetch("./effect-inventory.json").then(r=>{if(!r.ok)throw Error("Inventário de efeitos indisponível.");return r.json()});
const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("mugen-flash-packs-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("files");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
function get(key){return new Promise((resolve,reject)=>{const r=db.transaction("files").objectStore("files").get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function store(entries){return new Promise((resolve,reject)=>{const tx=db.transaction("files","readwrite");tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Importação cancelada."));const s=tx.objectStore("files");s.clear();for(const [key,blob] of entries)s.put(blob,key)})}
let manifest=null,selected=null,audioUrl=null,samples=[],bitmapIndex=null,viewToken=0;
async function refresh(){
 const data=await get("manifest.json");manifest=data?JSON.parse(await data.text()):null;
 $("summary").textContent=manifest?"30 lutadores + 40 assistências carregados neste navegador.":"30 lutadores e 40 assistências catalogados; arquivos ainda não importados neste aparelho.";
 $("androidStatus").textContent=await get("android-source/index.json")?"6 arquivos Android preservados neste aparelho (não executados).":"6 arquivos Android catalogados no código; importe o ZIP atualizado para guardar uma cópia local.";
 const effect=await get(effectMeta.path);$("effectStatus").textContent=effect?"Efeitos originais importados neste navegador.":"effect.swf catalogado; selecione o arquivo original para importar.";$("effectPreview").disabled=!effect;
 $("forms").replaceChildren();
 const groups=new Map();
 for(const f of catalog.forms){
  if(!groups.has(f.anime)){const section=document.createElement("section"),h=document.createElement("h2"),grid=document.createElement("div");h.textContent=f.anime;grid.className="roster";section.append(h,grid);$("forms").append(section);groups.set(f.anime,grid)}
  const b=document.createElement("button");b.textContent=f.name;b.onclick=()=>show(f);groups.get(f.anime).append(b);
 }
}
function resetAudio(){if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=null;$("audio").pause();$("audio").removeAttribute("src");$("sample").replaceChildren();samples=[];}
function show(f){
 selected=f;resetAudio();viewToken++;bitmapIndex=null;$("bitmapPick").replaceChildren();$("spriteCanvas").hidden=true;$("spriteStatus").textContent="";
 $("name").textContent=f.name;$("path").textContent="assets/fighter/"+f.file+".swf · quadro inicial "+f.startFrame;
 const item=manifest?.fighters.find(x=>x.file===f.file+".swf");
 $("details").textContent=item?item.sprites+" objetos animados · "+item.sound_tags+" tags de áudio · ações originais identificadas, não testadas.":"Importe o pacote para consultar as ações e sons originais.";
 $("labels").textContent=item?.frame_labels?.join(" • ")||"";
 $("spriteExtract").disabled=!item;$("extract").disabled=!item;$("inspect").hidden=false;$("inspect").scrollIntoView({block:"nearest"});
}
$("import").onchange=async()=>{
 const file=$("import").files[0];if(!file)return;
 $("import").disabled=true;$("notice").textContent="Lendo o ZIP...";
 try{
  const entries=await zipIndex(file);
  await validatePack(entries,catalog,(n,t)=>{$("notice").textContent="Conferindo "+n+"/"+t+" SWFs…";$("progress").value=n/t});
  await validateAndroid(entries,apkInventory);
  $("notice").textContent="Gravando arquivos no armazenamento local…";
  const shared=await get(effectMeta.path);if(shared)entries.set(effectMeta.path,shared);
  await store(entries);await navigator.storage?.persist?.().catch(()=>false);
  await refresh();$("notice").textContent="Importação concluída. Sakura de assistência permanece isolada por erro no arquivo original. O motor Flash principal ainda não foi recebido.";
  $("progress").value=1;
 }catch(e){$("notice").textContent="Falha: "+e.message}
 finally{$("import").disabled=false;$("import").value=""}
};
$("extract").onclick=async()=>{
 if(!selected)return;const f=selected;resetAudio();$("extract").disabled=true;
 $("details").textContent="Lendo áudio original...";
 try{const b=await get("assets/fighter/"+f.file+".swf");if(!b)throw Error("Arquivo não importado.");const list=await mp3Samples(b);if(selected!==f)return;samples=list;for(const s of samples){const o=new Option("Som #"+s.id,s.id);$("sample").append(o)}$("details").textContent=list.length?list.length+" amostras MP3 disponíveis para ouvir (não associadas automaticamente aos golpes).":"Nenhuma amostra MP3 suportada encontrada."}
 catch(e){if(selected===f)$("details").textContent=e.message}
 finally{$("extract").disabled=false}
};
$("listen").onclick=()=>{const sample=samples.find(x=>String(x.id)===$("sample").value);if(!sample)return;if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(sample.blob);$("audio").src=audioUrl;$("audio").play().catch(()=>{})};
$("clear").onclick=async()=>{if(!confirm("Remover os packs deste navegador?"))return;resetAudio();await store(new Map());$("inspect").hidden=true;await refresh();$("notice").textContent="Arquivos locais removidos."};
// Runtime bridge for later ActionScript host integration. No dummy fight is reported as playable.
window.MugenFlashAssets={getSharedEffects:()=>get(effectMeta.path),scanSharedEffects:async()=>{const b=await get(effectMeta.path);if(!b)throw Error("Importe effect.swf.");return scanBitmaps(b)},getOriginalConfig:kind=>originalConfig(get,kind),resolveOriginalFighter:async id=>resolveConfig(await originalConfig(get,"fighter"),id),resolveOriginalAssist:async id=>resolveConfig(await originalConfig(get,"assist"),id),scanOriginalBitmaps:async id=>{const f=catalog.forms.find(x=>x.id===id);if(!f)throw Error("Lutador não encontrado.");const b=await get("assets/fighter/"+f.file+".swf");if(!b)throw Error("Importe o ZIP primeiro.");return scanBitmaps(b)},getAsset:async path=>{if(typeof path!=="string"||!path.startsWith("assets/")||path.split("/").includes(".."))throw Error("Caminho inválido.");if(path==="assets/fighter/fz/sakura_war.swf")throw Error("Assistência truncada.");return get(path)},resolveFighter:id=>catalog.forms.find(f=>f.id===id)||null,ready:()=>Boolean(manifest)};
await refresh();

$("spriteExtract").onclick=async()=>{
 if(!selected)return;const token=++viewToken,f=selected;$("spriteExtract").disabled=true;$("spriteStatus").textContent="Extraindo imagens originais…";
 try{const result=await window.MugenFlashAssets.scanOriginalBitmaps(f.id);if(token!==viewToken)return;bitmapIndex=result.images;$("bitmapPick").replaceChildren();
 for(const b of bitmapIndex){$("bitmapPick").append(new Option("Imagem #"+b.id+" • "+b.width+"×"+b.height,String(b.id)))}
 $("spriteStatus").textContent=bitmapIndex.length+" bitmaps originais e "+result.actions.length+" rótulos de quadros. São recursos brutos, não animações de luta prontas.";
 if(bitmapIndex.length)await drawBitmap(token);
 }catch(e){if(token===viewToken)$("spriteStatus").textContent=e.message}
 finally{if(token===viewToken)$("spriteExtract").disabled=false}
};
async function drawBitmap(token){const b=bitmapIndex?.find(x=>String(x.id)===$("bitmapPick").value);if(!b)return;try{const image=await decodeBitmap(b);if(token!==viewToken)return;const c=$("spriteCanvas");c.width=image.width;c.height=image.height;c.getContext("2d").putImageData(new ImageData(image.pixels,image.width,image.height),0,0);c.hidden=false;}catch(e){if(token===viewToken)$("spriteStatus").textContent=e.message}}
$("bitmapPick").onchange=()=>drawBitmap(viewToken);

$("effectImport").onchange=async()=>{
 const file=$("effectImport").files[0];if(!file)return;
 $("effectImport").disabled=true;$("effectStatus").textContent="Validando effect.swf…";
 try{
  if(file.size!==effectMeta.bytes||await sha256(file)!==effectMeta.sha256)throw Error("Arquivo diferente do effect.swf original recebido.");
  await new Promise((resolve,reject)=>{const tx=db.transaction("files","readwrite");tx.objectStore("files").put(file,effectMeta.path);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Importação cancelada."))});
  $("effectStatus").textContent="Efeitos originais importados neste navegador.";$("effectPreview").disabled=false;
 }catch(e){$("effectStatus").textContent=e.message}
 finally{$("effectImport").disabled=false;$("effectImport").value=""}
};
$("effectPreview").onclick=async()=>{
 viewToken++;selected=null;resetAudio();$("name").textContent="Efeitos compartilhados";$("path").textContent=effectMeta.path;$("details").textContent="Recursos originais, ainda não associados ao combate.";$("labels").textContent="";$("inspect").hidden=false;$("extract").disabled=true;$("spriteExtract").disabled=true;$("spriteCanvas").hidden=true;$("bitmapPick").replaceChildren();bitmapIndex=null;
 const token=viewToken;$("spriteStatus").textContent="Lendo imagens de efeitos...";
 try{const r=await window.MugenFlashAssets.scanSharedEffects();if(token!==viewToken)return;bitmapIndex=r.images;for(const b of r.images)$("bitmapPick").append(new Option("Efeito #"+b.id+" • "+b.width+"×"+b.height,String(b.id)));$("spriteStatus").textContent=r.images.length+" bitmaps de efeitos disponíveis para prévia.";if(r.images.length)await drawBitmap(token);$("inspect").scrollIntoView({block:"nearest"})}
 catch(e){if(token===viewToken)$("spriteStatus").textContent=e.message}
};
