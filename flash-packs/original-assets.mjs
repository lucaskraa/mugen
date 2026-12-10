// Original SWF raster resources. Never execute untrusted ActionScript.
async function inflate(blob,limit){
 const reader=blob.stream().pipeThrough(new DecompressionStream("deflate")).getReader(),chunks=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>limit)throw Error("Recurso excede o tamanho declarado.");chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
 const out=new Uint8Array(total);let offset=0;for(const c of chunks){out.set(c,offset);offset+=c.length}return out;
}
export async function scanBitmaps(blob){
 if(blob.size<8)throw Error("SWF incompleto.");
 const h=new DataView(await blob.slice(0,8).arrayBuffer()),sig=String.fromCharCode(h.getUint8(0),h.getUint8(1),h.getUint8(2)),length=h.getUint32(4,true)-8;
 if(length<6||length>160*1024*1024)throw Error("SWF fora do limite de prévia.");
 const bytes=sig==="CWS"?await inflate(blob.slice(8),length):sig==="FWS"?new Uint8Array(await blob.slice(8).arrayBuffer()):null;
 if(!bytes||bytes.length!==length)throw Error("Compressão incompatível ou arquivo incompleto.");
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),images=[],actions=[];
 function walk(pos,end,sprite=null,depth=0){if(depth>20)throw Error("SWF muito complexo.");let frame=1;
 while(pos+2<=end){const tag=v.getUint16(pos,true);pos+=2;let n=tag&63;const code=tag>>>6;if(n===63){if(pos+4>end)throw Error("Tag incompleta.");n=v.getUint32(pos,true);pos+=4}const stop=pos+n;if(stop>end)throw Error("Tag incompleta.");
 if(code===1)frame++;
 if(code===43){const data=bytes.subarray(pos,stop),nul=data.indexOf(0);actions.push({sprite,frame,label:new TextDecoder().decode(nul<0?data:data.subarray(0,nul))});}
 if((code===20||code===36)&&n>=7){const format=bytes[pos+2],width=v.getUint16(pos+3,true),height=v.getUint16(pos+5,true);if([3,4,5].includes(format)&&width&&height&&width*height<=4e6&&!(code===36&&format===4)&&!(format===3&&n<8))images.push({id:v.getUint16(pos,true),format,width,height,alpha:code===36,palette:format===3?bytes[pos+7]+1:0,data:new Blob([bytes.subarray(pos+(format===3?8:7),stop)])});}
 if(code===39&&n>=4)walk(pos+4,stop,v.getUint16(pos,true),depth+1);
 pos=stop;if(code===0)break;
 }}
 walk(Math.ceil((5+4*(bytes[0]>>>3))/8)+4,bytes.length);
 return {images,actions};
}
export async function decodeBitmap(b){
 const {width:w,height:h,format,alpha,palette}=b,colors=alpha?4:3,row=format===3?Math.ceil(w/4)*4:format===4?Math.ceil(w*2/4)*4:w*4,table=format===3?palette*colors:0,size=table+row*h;
 const raw=await inflate(b.data,size);if(raw.length!==size)throw Error("Bitmap incompleto.");
 const pixels=new Uint8ClampedArray(w*h*4);
 const un=(c,a)=>a?Math.min(255,Math.round(c*255/a)):0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const dest=(y*w+x)*4;let r,g,bl,a=255;
 if(format===5){const i=y*row+x*4;a=alpha?raw[i]:255;r=raw[i+1];g=raw[i+2];bl=raw[i+3];}
 else if(format===3){const i=raw[table+y*row+x]*colors;if(i>=table)throw Error("Índice de cor inválido.");r=raw[i];g=raw[i+1];bl=raw[i+2];a=alpha?raw[i+3]:255;}
 else {const i=y*row+x*2,k=raw[i]|raw[i+1]<<8;r=Math.round(((k>>10)&31)*255/31);g=Math.round(((k>>5)&31)*255/31);bl=Math.round((k&31)*255/31);}
 pixels.set([alpha?un(r,a):r,alpha?un(g,a):g,alpha?un(bl,a):bl,a],dest);
 }return {width:w,height:h,pixels};
}
export async function originalConfig(get,kind){
 if(!["fighter","assist","select","map","mission","preload"].includes(kind))throw Error("Configuração desconhecida.");
 const blob=await get("assets/config/"+kind+".xml");if(!blob)return null;
 const doc=new DOMParser().parseFromString(await blob.text(),"application/xml");if(doc.querySelector("parsererror"))throw Error("XML original inválido: "+kind);
 return doc;
}
export function resolveConfig(doc,id){
 if(!doc)return null;
 const item=Array.from(doc.querySelectorAll("fighter")).find(x=>x.getAttribute("id")===id);
 if(!item)return null;
 const file=item.querySelector("file"),face=item.querySelector("face");
 return {id,name:item.getAttribute("name"),comicType:item.getAttribute("comic_type"),url:file?.getAttribute("url"),startFrame:Number(file?.getAttribute("startFrame")||1),portraits:face?Object.fromEntries(Array.from(face.attributes,a=>[a.name,a.value])):{}};
}
