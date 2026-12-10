'use strict';
// Only use measured timing for atlases matching the archived conversion.
// This does not certify pixel equivalence, nested sprites or ActionScript.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {source,timeline}=require('./effect-timeline.cjs');
const root=process.argv[2],file=path.join(root,'roster.json'),roster=JSON.parse(fs.readFileSync(file,'utf8'));
const report={sourceFPS:30,sourceSha256:'d33f00d3cce2320838d006d8a146a7bdc5dc3e16fd4a883e8384c409d43eb0d1',mapped:[],unmatched:[],missing:['XG_xdash','XG_rush','XG_rush_air']};
for(const [name,t] of Object.entries(source)){
 const f=roster.effects[name],native=f&&timeline(name,f.rects);
 if(native){f.nativeTimeline=native;report.mapped.push({name,...native})}
 else report.unmatched.push({name,expectedAtlas:t.atlas,actualAtlas:f?.rects?.length??null});
}
assert.ok(report.mapped.length>0,'No matching original effect atlases');
fs.writeFileSync(file,JSON.stringify(roster));fs.writeFileSync(path.join(root,'roster.js'),'window.ROSTER='+JSON.stringify(roster)+';\n');
fs.copyFileSync(path.join(__dirname,'effect-timeline.cjs'),path.join(root,'effect-timeline.js'));
const engine=path.join(root,'game.js');let js=fs.readFileSync(engine,'utf8');
function replaceOne(a,b){assert.equal(js.split(a).length,2,'Unexpected engine source: '+a);js=js.replace(a,b)}
replaceOne('Math.min(v.f.rects.length-1,Math.floor(v.age*25))','window.EffectTimeline.frame(v.f,v.age);if(ix<0)continue;const unused=0');
 // drawFx has a comma-declared destructuring after ix; keep valid declaration.
replaceOne('const unused=0,[x,y,w,h,ox,oy]','const [x,y,w,h,ox,oy]');
replaceOne('v.age<v.f.rects.length/25','v.age<window.EffectTimeline.duration(v.f)');
fs.writeFileSync(engine,js);
const html=path.join(root,'index.html');let h=fs.readFileSync(html,'utf8');
assert.match(h,/<script src="game\.js[^"]*"><\/script>/);
h=h.replace(/<script src="game\.js[^"]*"><\/script>/,'<script src="effect-timeline.js"></script>$&');fs.writeFileSync(html,h);
const audit=path.join(root,'conversion-audit.json'),a=JSON.parse(fs.readFileSync(audit,'utf8'));
a.effectTiming=report;fs.writeFileSync(audit,JSON.stringify(a,null,2));console.log(JSON.stringify(report));
