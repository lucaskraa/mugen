const {test}=require('node:test'),assert=require('node:assert/strict');
const {source,timeline,frame,duration}=require('./effect-timeline.cjs');
function effect(name){const rects=Array.from({length:source[name].atlas},()=>[]);return {rects,nativeTimeline:timeline(name,rects)}}
test('fire preserves every original two-frame hold and final empty frame',()=>{
 const f=effect('XG_fire');
 for(let i=0;i<22;i++)assert.equal(frame(f,i/30),Math.floor(i/2));
 assert.equal(frame(f,22/30),-1);assert.equal(duration(f),23/30);
});
test('all measured sequences preserve visible and blank source frames',()=>{
 for(const [name,t] of Object.entries(source)){
 const f=effect(name);
 assert.equal(duration(f),t.total/30);
 for(let i=0;i<t.visible;i++)assert.equal(frame(f,i/30),Math.floor(i/t.hold));
 for(let i=t.visible;i<t.total;i++)assert.equal(frame(f,i/30),-1);
 }
});
test('unmatched atlas is not falsely labelled native',()=>assert.equal(timeline('XG_fire',[[]]),null));
