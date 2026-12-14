const {test}=require('node:test'), assert=require('node:assert/strict');
const {audit}=require('./fidelity-audit.cjs');
const fixture=(actions,review={})=>({fighters:[{id:'fixture',sourceFPS:30,rects:[[],[]],actions,review}],stages:[]});
test('truncated super and audio beyond timeline are flagged',()=>{
 const r=audit(fixture({super:{frames:[[0,6],[1,1/30]],sourceFrameCount:433,soundEvents:[[8,'s.mp3']]}})).fighters[0];
 assert.equal(r.actions.super.convertedFrames,181);assert.ok(r.issues.includes('super:source_count_mismatch'));assert.ok(r.issues.includes('super:invalid_sound_event'));
});
test('original holds preserve duration without requiring unique images for every frame',()=>{
 const r=audit(fixture({idle:{frames:[[0,5/30],[1,2/30]],sourceFrameCount:7}})).fighters[0];
 assert.equal(r.actions.idle.convertedFrames,7);assert.equal(r.actions.idle.sourceCountMatches,true);assert.equal(r.actions.idle.uniqueRects,2);
});
test('single-pose attack and off-grid duration require review',()=>{
 const r=audit(fixture({dash:{frames:[[0,.04]],sourceFrameCount:1}})).fighters[0];
 assert.ok(r.issues.includes('dash:single_pose_review'));assert.ok(r.issues.includes('dash:non_native_frame_duration'));
});
test('known audio and timeline gaps never count as validated',()=>{
 const r=audit(fixture({}, {knownTimelineGaps:{super:[180,433]},knownAudioGaps:{super:[242]},actionScriptReproduced:false}));
 assert.equal(r.validated,0);assert.equal(r.fighters[0].status,'partial');assert.ok(r.fighters[0].issues.includes('known_audio_gaps'));
});
