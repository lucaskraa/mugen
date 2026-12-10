// Auto-load verified original resource bundle from the same GitHub Pages site.
const $=id=>document.getElementById(id);
const base=new URL("./",location.href), urls=new Map(), decoder=new TextDecoder();
const expected="5b6631f12d78ed9db6fded8c81e33c8d2e41207c7799ad6d3e9001edfb25744a";
const names=["first-000.bin","first-001.bin","first-002.bin"];
async function fetchPart(n){const r=await fetch(new URL("web-packs/first/"+n,base));if(!r.ok)throw Error(n+": HTTP "+r.status);return r.arrayBuffer()}
async function unpack(bytes){
 const v=new DataView(bytes.buffer), entries=new Map();let pos=0,total=0;
 while(pos+30<=bytes.length){
  const sig=v.getUint32(pos,true);if(sig===0x02014b50||sig===0x06054b50)break;
  if(sig!==0x04034b50)throw Error("Pacote inválido.");
  const flags=v.getUint16(pos+6,true),method=v.getUint16(pos+8,true),compressed=v.getUint32(pos+18,true),length=v.getUint32(pos+22,true),nl=v.getUint16(pos+26,true),xl=v.getUint16(pos+28,true);
  const begin=pos+30+nl+xl,end=begin+compressed;
  if(flags&9||end>bytes.length||length>24e6||total+length>40e6)throw Error("Pacote incompleto.");
  const path=decoder.decode(bytes.subarray(pos+30,pos+30+nl));if(path.startsWith("/")||path.split("/").includes("..")||entries.has(path))throw Error("Caminho inválido.");
  const blob=new Blob([bytes.subarray(begin,end)]);let data;
  if(method===0)data=await blob.arrayBuffer();else if(method===8)data=await new Response(blob.stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();else throw Error("Compressão incompatível.");
  if(data.byteLength!==length)throw Error("Recurso incompleto: "+path);entries.set(path,new Uint8Array(data));total+=length;pos=end;
 }return entries;
}
const type=p=>p.endsWith(".webp")?"image/webp":p.endsWith(".png")?"image/png":p.endsWith(".jpg")?"image/jpeg":p.endsWith(".mp3")?"audio/mpeg":"application/octet-stream";
async function boot(){
 let done=0;const parts=await Promise.all(names.map(async n=>{const b=await fetchPart(n);$("progress").value=++done;return b}));
 const bytes=new Uint8Array(parts.reduce((s,b)=>s+b.byteLength,0));let offset=0;for(const b of parts){bytes.set(new Uint8Array(b),offset);offset+=b.byteLength}
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
 if(hash!==expected)throw Error("Falha de integridade dos recursos.");
 $("status").textContent="Preparando lutadores, arenas e sons…";
 const entries=await unpack(bytes), read=p=>{if(!entries.has(p))throw Error("Arquivo ausente: "+p);return decoder.decode(entries.get(p))};
 for(const [p,data] of entries)if(p.startsWith("assets/"))urls.set(p,URL.createObjectURL(new Blob([data],{type:type(p)})));
 const asset=p=>urls.get(p)||new URL(p,base).href;
 const rewrite=s=>s.replace(/assets\/[^"'\s()<>{}]+?\.(?:png|jpg|webp|mp3|ogg)/g,asset);
 const css=rewrite(read("style.css")),roster=rewrite(read("roster.js")),game=rewrite(read("game.js"));
 let html=rewrite(read("index.html")).replace('<link rel="stylesheet" href="style.css">',"<style>"+css+"</style>").replace('<script src="roster.js"></script>','<script>'+roster.replace(/<\/script/gi,"<\\/script")+'</script>').replace('<script src="game.js"></script>','<script>'+game.replace(/<\/script/gi,"<\\/script")+'</script>');
 $("game").srcdoc=html;$("loading").hidden=true;$("game").hidden=false;
}
$("retry").onclick=()=>location.reload();
boot().catch(e=>{$("status").textContent="Não foi possível carregar: "+e.message;$("retry").hidden=false;console.error(e)});
