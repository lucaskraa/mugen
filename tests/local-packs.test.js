const test=require('node:test'), assert=require('node:assert/strict');
const {parseDEF,resolvePackFile,decodeSND,parseAIR,frameAt}=require('../local-packs.js');
test('DEF resolves the actual character assets, including nested paths and case',()=>{
 const def={name:'hero.def',webkitRelativePath:'Fighter/hero.def'};
 const sff={name:'HERO.SFF',webkitRelativePath:'Fighter/assets/HERO.SFF'};
 const air={name:'hero.air',webkitRelativePath:'Fighter/hero.air'};
 const p=parseDEF('[Info]\nname="hero"\n[Files]\nsprite = "assets\\hero.sff" ; art\nanim=hero.air\nsound=hero.snd\n[Arcade]\nanim=ignored');
 assert.equal(p.anim,'hero.air');
 assert.equal(resolvePackFile([def,sff,air],def,p.sprite),sff);
 assert.equal(resolvePackFile([def,sff,air],def,p.anim),air);
 assert.throws(()=>resolvePackFile([def,sff],def,'../unrelated.sff'),/externa/);
 assert.throws(()=>resolvePackFile([def],def,p.sprite),/ausente/);
});
function fixture(){
 const wav=Buffer.alloc(46);wav.write('RIFF',0);wav.writeUInt32LE(38,4);wav.write('WAVEfmt ',8);
 wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(8000,28);wav.writeUInt16LE(1,32);wav.writeUInt16LE(8,34);wav.write('data',36);wav.writeUInt32LE(2,40);wav[44]=128;wav[45]=129;
 const b=Buffer.alloc(24+16+wav.length);b.write('ElecbyteSnd',0);b.writeUInt32LE(1,16);b.writeUInt32LE(24,20);b.writeUInt32LE(wav.length,28);b.writeInt32LE(5,32);b.writeInt32LE(2,36);wav.copy(b,40);return b;
}
const buf=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
test('SND extraction preserves sample IDs and WAV data',()=>{
 const b=fixture();const snd=decodeSND(buf(b));
 assert.equal(snd.size,1);assert.equal(Buffer.from(snd.get('5:2')).toString('ascii',0,4),'RIFF');
 assert.equal(snd.get('5:2').length,46);
});
test('invalid or truncated SND is rejected',()=>{
 const b=fixture();assert.throws(()=>decodeSND(buf(b.subarray(0,60))),/inválida/);
 b.writeUInt32LE(2,16);b.writeUInt32LE(24,24);assert.throws(()=>decodeSND(buf(b)),/Encadeamento/);
 b[0]=0;assert.throws(()=>decodeSND(buf(b)),/Assinatura/);
});
test('AIR keeps frame offsets, flip and looping',()=>{
 const a=parseAIR('[Begin Action 0]\n0,1,3,-5,4\nLoopStart\n0,2,1,0,2,H').get(0);
 assert.equal(frameAt(a,0,true).x,3);assert.equal(frameAt(a,7,true).key,'0:2');assert.equal(frameAt(a,7,true).flip,'H');
});
