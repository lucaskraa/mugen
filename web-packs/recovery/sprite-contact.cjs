(function(){
'use strict';
// Conservative markerless fallback. It checks actual source pixels, not
// an enlarged rectangular sprite boundary. Original hit markers take precedence.
function intersectionCrop(rect, actor, target) {
 const [sx,sy,w,h,ox,oy]=rect;
 const {x,y,scale,dir,foot}=actor;
 if(![sx,sy,w,h,ox,oy,x,y,scale,dir,foot,...target].every(Number.isFinite)||scale<=0||Math.abs(dir)!==1||w<=0||h<=0)return null;
 const x1=(target[0]-x)/(scale*dir)-ox,x2=(target[2]-x)/(scale*dir)-ox;
 const y1=(target[1]-y)/scale-oy+foot,y2=(target[3]-y)/scale-oy+foot;
 const l=Math.max(0,Math.min(x1,x2)),r=Math.min(w,Math.max(x1,x2)),t=Math.max(0,y1),b=Math.min(h,y2);
 if(r<=l||b<=t)return null;
 // Include only source pixels whose centres lie within the target.
 const left=Math.max(0,Math.ceil(l-.5)),right=Math.min(w,Math.ceil(r-.5));
 const top=Math.max(0,Math.ceil(t-.5)),bottom=Math.min(h,Math.ceil(b-.5));
 if(right<=left||bottom<=top)return null;
 return [sx+left,sy+top,right-left,bottom-top];
}
function hasOpaquePixel(rgba,minimumAlpha=64){
 for(let i=3;i<rgba.length;i+=4)if(rgba[i]>=minimumAlpha)return true;
 return false;
}
let canvas,ctx;
function visibleContact(image,rect,actor,target){
 const crop=intersectionCrop(rect,actor,target);
 if(!crop||!image)return false;
 const [sx,sy,w,h]=crop;
 if(sx<0||sy<0||sx+w>image.naturalWidth||sy+h>image.naturalHeight)return false;
 try{
  if(!canvas){canvas=document.createElement('canvas');ctx=canvas.getContext('2d',{willReadFrequently:true});}
  if(!ctx)return false;
  if(canvas.width!==w)canvas.width=w;
  if(canvas.height!==h)canvas.height=h;
  ctx.clearRect(0,0,w,h);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(image,sx,sy,w,h,0,0,w,h);
  return hasOpaquePixel(ctx.getImageData(0,0,w,h).data);
 }catch{return false;}
}
const api={intersectionCrop,hasOpaquePixel,visibleContact};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window!=='undefined')window.SpriteContact=api;

})();
