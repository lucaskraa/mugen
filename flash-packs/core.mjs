// Stored ZIP reader, using Blob slices rather than loading the entire 221 MB into RAM.
const decoder = new TextDecoder("utf-8",{fatal:true});
export async function zipIndex(blob){
 if(blob.size>350*1024*1024)throw Error("ZIP acima de 350 MB.");
 const entries=new Map();let offset=0;
 while(offset+4<=blob.size){
  const head=new DataView(await blob.slice(offset,offset+30).arrayBuffer());
  const sig=head.getUint32(0,true);
  if(sig===0x02014b50||sig===0x06054b50)break;
  if(sig!==0x04034b50||head.byteLength<30)throw Error("Cabeçalho ZIP inválido.");
  const flags=head.getUint16(6,true),method=head.getUint16(8,true),size=head.getUint32(18,true),plain=head.getUint32(22,true),nl=head.getUint16(26,true),xl=head.getUint16(28,true);
  if(flags&9||method!==0||size!==plain)throw Error("Use o ZIP original preparado, sem recomprimir.");
  const begin=offset+30+nl+xl,end=begin+size;
  if(!nl||end>blob.size||entries.size>=100)throw Error("Arquivo ZIP truncado ou grande demais.");
  const path=decoder.decode(await blob.slice(offset+30,offset+30+nl).arrayBuffer());
  if(path.startsWith("/")||path.includes("\\")||path.split("/").includes("..")||entries.has(path))throw Error("Caminho ZIP inválido.");
  entries.set(path,blob.slice(begin,end));offset=end;
 }
 if(!entries.has("manifest.json"))throw Error("Manifesto do lote não encontrado.");
 return entries;
}
export async function sha256(blob){
 return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await blob.arrayBuffer())),x=>x.toString(16).padStart(2,"0")).join("");
}
export function expectedPaths(c){
 return [...c.fighters.map(id=>"assets/fighter/"+id+".swf"),...c.assists.map(id=>"assets/fighter/fz/"+id+".swf"),...c.configs.map(id=>"assets/config/"+id+".xml"),"manifest.json"];
}
export async function validatePack(entries,c,progress=()=>{}){
 const expected=expectedPaths(c);
 if(expected.some(p=>!entries.has(p))||Array.from(entries.keys()).some(p=>!expected.includes(p)&&!p.startsWith("android-source/")))throw Error("O ZIP não contém exatamente o lote de 30 lutadores, 40 assistências e 6 XML.");
 const m=JSON.parse(await entries.get("manifest.json").text());
 if(m.format!==c.format||m.fighters?.length!==30||m.assists?.length!==40||m.fighter_forms?.length!==36)throw Error("Manifesto incompatível.");
 let n=0;
 for(const [folder,list,ids] of [["assets/fighter/",m.fighters,c.fighters],["assets/fighter/fz/",m.assists,c.assists]]){
  for(const id of ids){
   const info=list.find(x=>x.file===id+".swf"),path=folder+id+".swf",b=entries.get(path);
   if(!info||info.bytes!==b.size||!(/^[0-9a-f]{64}$/.test(info.sha256))||await sha256(b)!==info.sha256)throw Error("Arquivo não corresponde ao manifesto: "+path);
   progress(++n,70);
  }
 }
 for(const form of c.forms){
  const item=m.fighter_forms.find(x=>x.id===form.id);
  if(!item||item.url!=="assets/fighter/"+form.file+".swf"||item.startFrame!==form.startFrame)throw Error("Vínculo inválido: "+form.id);
 }
 return m;
}
// Extract original MP3 sound tags, with a hard cap on inflated bytes.
export async function mp3Samples(blob){
 const head=new Uint8Array(await blob.slice(0,8).arrayBuffer()),sig=String.fromCharCode(...head.slice(0,3));
 const length=new DataView(head.buffer).getUint32(4,true)-8;
 if(length<4||length>120*1024*1024)throw Error("SWF acima do limite de prévia.");
 let bytes;
 if(sig==="FWS")bytes=new Uint8Array(await blob.slice(8).arrayBuffer());
 else if(sig==="CWS"){
  const reader=blob.slice(8).stream().pipeThrough(new DecompressionStream("deflate")).getReader();
  const chunks=[];let total=0;
  try{for(;;){const {value,done}=await reader.read();if(done)break;total+=value.length;if(total>length)throw Error("SWF inválido.");chunks.push(value)}}
  finally{await reader.cancel().catch(()=>{})}
  bytes=new Uint8Array(total);let pos=0;for(const chunk of chunks){bytes.set(chunk,pos);pos+=chunk.length}
 }else throw Error("Prévia de som não suporta esta compressão.");
 if(bytes.length!==length)throw Error("SWF truncado.");
 const view=new DataView(bytes.buffer),out=[];
 function parse(start,end,depth=0){
  if(depth>20)throw Error("SWF muito complexo.");
  while(start+2<=end){
   const tag=view.getUint16(start,true);start+=2;const code=tag>>>6;let n=tag&63;
   if(n===63){if(start+4>end)throw Error("Tag truncada.");n=view.getUint32(start,true);start+=4}
   const stop=start+n;if(stop>end)throw Error("Tag truncada.");
   if(code===14&&n>9&&(bytes[start+2]>>>4)===2&&out.length<100){
    out.push({id:view.getUint16(start,true),blob:new Blob([bytes.subarray(start+9,stop)],{type:"audio/mpeg"})});
   }
   if(code===39&&n>=4)parse(start+4,stop,depth+1);
   start=stop;if(code===0)break;
  }
 }
 parse(Math.ceil((5+4*(bytes[0]>>>3))/8)+4,bytes.length);return out;
}

export async function validateAndroid(entries,inventory){
 const extra=[...entries.keys()].filter(p=>p.startsWith("android-source/"));
 if(!extra.length)return false;
 const paths=inventory.files.map(x=>x.path).concat("android-source/index.json");
 if(extra.length!==paths.length||paths.some(p=>!entries.has(p)))throw Error("Backup Android incompleto.");
 for(const f of inventory.files){const b=entries.get(f.path);if(b.size!==f.bytes||await sha256(b)!==f.sha256)throw Error("Backup Android não corresponde: "+f.path);}
 return true;
}
