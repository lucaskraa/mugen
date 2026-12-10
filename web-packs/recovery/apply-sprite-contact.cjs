'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2],engine=path.join(root,'game.js');
let js=fs.readFileSync(engine,'utf8');
function replaceOne(a,b){assert.equal(js.split(a).length,2,'Unexpected engine source: '+a);js=js.replace(a,b)}
replaceOne('const [, ,w,h,ox,oy]=animationFrame(p),ax=', 'const sourceRect=animationFrame(p);const [, ,w,h,ox,oy]=sourceRect,ax=');
replaceOne('const visibleOverlap=intersects([Math.min(ax,bx),p.y+(oy-p.f.foot)*p.scale,Math.max(ax,bx),p.y+(oy+h-p.f.foot)*p.scale]);','const visibleOverlap=count===0&&intersects([Math.min(ax,bx),p.y+(oy-p.f.foot)*p.scale,Math.max(ax,bx),p.y+(oy+h-p.f.foot)*p.scale])&&window.SpriteContact.visibleContact(p.frameImage||p.im,sourceRect,{x:p.x,y:p.y,dir:p.dir,scale:p.scale,foot:p.f.foot},target);');
replaceOne('(due&&gap<m[1]&&(g.visibleOverlap||g.close))','(due&&gap<m[1]&&g.visibleOverlap)');
fs.writeFileSync(engine,js);
fs.copyFileSync(path.join(__dirname,'sprite-contact.cjs'),path.join(root,'sprite-contact.js'));
const html=path.join(root,'index.html');let h=fs.readFileSync(html,'utf8');assert.match(h,/<script src="game\.js[^"]*"><\/script>/);
h=h.replace(/<script src="game\.js[^"]*"><\/script>/,'<script src="sprite-contact.js"></script>$&');fs.writeFileSync(html,h);
const audit=path.join(root,'conversion-audit.json'),data=JSON.parse(fs.readFileSync(audit,'utf8'));
data.collisionFallback='Source atlas alpha contact required; no proximity-only damage. Original collision markers unchanged; not original ActionScript.';
fs.writeFileSync(audit,JSON.stringify(data,null,2));
