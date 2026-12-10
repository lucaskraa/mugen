import json, pathlib, sys
p=pathlib.Path(sys.argv[1])
r=json.loads((p/'roster.json').read_text())
new=json.loads((p/'expansion.json').read_text())
assert len(new)==11 and len(r['fighters'])==8
assert not ({f['id'] for f in new}&{f['id'] for f in r['fighters']})
r['fighters']+=new
assert len({f['id'] for f in r['fighters']})==19
(p/'roster.json').write_text(json.dumps(r,ensure_ascii=False))
(p/'roster.js').write_text('window.ROSTER='+json.dumps(r,ensure_ascii=False)+';\n')
(p/'expansion.json').unlink()
# Preserve the original frame artwork but keep the selected portrait above
# the dark decorative area and below the nameplate.
css=p/'style.css'
css.write_text(css.read_text()+'''
.slot-face{isolation:isolate}
.slot-face:after{z-index:0}
.slot .slot-face img{position:relative;z-index:1;width:76%;height:76%;object-fit:contain;top:-2%;background:#0a0619}
.roster{grid-template-columns:repeat(auto-fill,minmax(58px,1fr));grid-auto-rows:minmax(58px,auto);min-height:150px;gap:5px}
.fighter{max-width:none}
.slot .slot-banner{max-height:74px}
#menu .options img{object-fit:contain}
#battle .bar{z-index:3}
@media(max-width:700px){.roster{grid-template-columns:repeat(auto-fill,minmax(47px,1fr));grid-auto-rows:minmax(47px,auto);min-height:112px;gap:3px}}
@media(orientation:landscape) and (max-height:550px){#battle .bar{top:auto;bottom:0;left:50%;right:auto;transform:translateX(-50%);z-index:4}.touch{bottom:18px}}
''')
# The engine is a web adaptation, not original AS3 game logic.
html=p/'index.html'
s=html.read_text().replace('Reconstrução web com sprites originais e mecânicas de combate adaptadas. Projeto de fã, não oficial.','19 lutadores · 59 arenas · sprites e sons originais. Colisões e dano adaptados para navegador. Projeto de fã, não oficial.')
html.write_text(s)


# Arcade motion revision: retain the original timeline and frame origins.
# Apply after all checked native assets and expansion data have been assembled.
game=p/'game.js'
s=game.read_text()
def replace(old,new):
    global s
    assert s.count(old)==1, 'Unexpected engine source: '+old[:90]
    s=s.replace(old,new,1)

replace("const keys=new Set(),pressed=new Set(),assets=new Map();","const keys=new Set(),pressed=new Set(),assets=new Map(),lastTap=new Map(),doubleTap=new Set();")
replace("function down(k){if(!keys.has(k))pressed.add(k);keys.add(k)}","function down(k){if(!keys.has(k)){pressed.add(k);if(['a','d','arrowleft','arrowright'].includes(k)){const now=performance.now(),prev=lastTap.get(k);if(prev!==undefined&&now-prev<=270){doubleTap.add(k);lastTap.delete(k)}else lastTap.set(k,now)}}keys.add(k)}")
replace("'4','5',' '].includes(k)","'4','5',' ','shift','6'].includes(k)")
replace("window.addEventListener('blur',()=>{keys.clear();pressed.clear()});","window.addEventListener('blur',()=>{keys.clear();pressed.clear();doubleTap.clear();lastTap.clear()});")
replace("hitCount:0}}","hitCount:0,dashTime:0,dashDir:0,airDash:false,buffer:null}}")
replace("function control(p,c,dt){\n if(p.stun>0||p.lock>0)return;","""function control(p,c,dt){
 if(p.stun>0){p.dashTime=0;p.buffer=null;return}
 if(p.lock>0){if(c.attack&&p.lock<=.24)p.buffer={attack:c.attack,variant:c.variant};return}
 if(p.buffer){c={...c,...p.buffer};p.buffer=null}
 if(c.dash&&!p.dashTime&&(!p.airDash||p.y>=GROUND-.1)){
  p.dashDir=c.dash;p.dashTime=.30;p.airDash=p.y<GROUND-.1||p.vy<0;p.guard=false;
  p.moveDir=c.dash;p.anim=p.f.actions.dash?'dash':'walk';p.t=0;p.soundCursor=0;
 }
 if(p.dashTime>0){
  if(c.attack){p.dashTime=0;attack(p,c.attack,c.variant);if(p.lock>0)return}
  else{
   const elapsed=Math.min(dt,p.dashTime);p.x+=p.dashDir*670*elapsed;p.dashTime=Math.max(0,p.dashTime-dt);
   if(p.dashTime>0)return;
   change(p,p.y<GROUND-.1?(p.vy>0?'fall':'jumpLoop'):'idle');
  }
 }""")
replace("if(c.jump&&grounded){p.vy=-570;change(p,p.f.actions.jumpStart?'jumpStart':'jump');play('jump')}","if(c.jump&&grounded&&p.vy===0){p.vy=-570;p.anim=p.f.actions.jumpStart?'jumpStart':'jump';p.t=0;p.soundCursor=0;play('jump')}")
replace("if(p.anim!=='jumpStart'||p.t>duration(p,'jumpStart'))change(p,a);","if(p.anim!=='jumpStart'||p.t>=duration(p,'jumpStart'))change(p,a);")
replace("}else if(p.anim==='land'&&p.t<duration(p,'land'))return;","}else if(p.anim==='land'&&p.t<duration(p,'land')&&!c.move)return;")
replace("change(p,'walk');if(p.t>duration(p,'walk')){p.t%=Math.max(.01,duration(p,'walk'));p.soundCursor=0}stepTimer","change(p,'walk');stepTimer")
replace("return{move:Number(keys.has(a[1]))-Number(keys.has(a[0])),variant:","const move=Number(keys.has(a[1]))-Number(keys.has(a[0]));const dash=doubleTap.has(a[1])?1:doubleTap.has(a[0])?-1:pressed.has(n===0?'shift':'6')?(move||players[n]?.dir||1):0;return{move,dash,variant:")
replace("p.t+=dt;p.comboTime=","p.t+=dt*(p.dashTime>0&&p.anim==='walk'?1.85:1);p.comboTime=")
replace(" frameAudio(p);\n if(p.stun>0)"," frameAudio(p);\n const cycle=duration(p,p.anim);if((p.anim==='idle'||p.anim==='walk'||p.anim==='jumpLoop')&&cycle>0&&p.t>=cycle){p.t%=cycle;p.soundCursor=0;frameAudio(p)}\n if(p.stun>0)")
replace("q.lock=0;q.attackKey=null;q.stun=.23;change(q,'hurt')","q.lock=0;q.attackKey=null;q.dashTime=0;q.buffer=null;q.stun=.23;q.anim=q.f.actions.hurt?'hurt':'idle';q.t=0;q.soundCursor=0")
replace("p.y=GROUND;p.vy=0;if(!p.lock&&!p.stun)","p.y=GROUND;p.vy=0;p.airDash=false;if(!p.lock&&!p.stun&&!p.dashTime)")
replace("time=p.lock>0||p.stun>0||over?Math.min(p.t,Math.max(0,total-.001)):p.t%Math.max(.01,total),ix=seq[0][0];if(p.anim==='walk'&&p.moveDir*p.dir<0)time=Math.max(0,total-time-.001);","time=['idle','walk','jumpLoop'].includes(p.anim)&&!over?p.t%Math.max(.01,total):Math.min(p.t,Math.max(0,total-.001)),ix=seq[0][0];")
replace("ctx.scale(p.dir*p.scale,p.scale);ctx.imageSmoothingEnabled=false;","const facing=p.dashTime>0?p.dashDir:p.anim==='walk'&&p.moveDir?p.moveDir:p.dir;ctx.scale(facing*p.scale,p.scale);ctx.imageSmoothingEnabled=false;")
replace("let dt=Math.min(.035,(now-last)/1000||0);","let dt=Math.max(0,Math.min(.075,(now-last)/1000||0));")
replace("if(!p.lock)p.dir=p.x<=q.x?1:-1;if(!q.lock)q.dir=q.x<=p.x?1:-1;","if(!p.lock&&!p.dashTime)p.dir=p.x<=q.x?1:-1;if(!q.lock&&!q.dashTime)q.dir=q.x<=p.x?1:-1;")
replace("pressed.clear();draw();requestAnimationFrame","pressed.clear();doubleTap.clear();draw();requestAnimationFrame")
# Original map config references assets/bgm/none.mp3. The uploaded
# archives do not include the original background music folder.
# Keep the alternative tracks strictly opt-in, independently of voices/SFX.
replace("let currentMusic=null;","let currentMusic=null,bgmEnabled=false;")
replace("if(!muted&&kind)music[kind].play().catch(()=>{})","if(bgmEnabled&&kind)music[kind].play().catch(()=>{})")
replace("playMusic(currentMusic)};window.__game","};function toggleBgm(){bgmEnabled=!bgmEnabled;document.querySelectorAll('[data-bgm]').forEach(b=>{b.textContent='BGM alternativa: '+(bgmEnabled?'ON':'OFF');b.setAttribute('aria-pressed',String(bgmEnabled))});playMusic(currentMusic)}document.querySelectorAll('[data-bgm]').forEach(b=>b.onclick=toggleBgm);window.__game")
replace("keys.clear();pressed.clear();$('menu').hidden=true;","keys.clear();pressed.clear();lastTap.clear();doubleTap.clear();$('menu').hidden=true;")
replace("keys.clear();pressed.clear();$('battle').hidden=true;","keys.clear();pressed.clear();lastTap.clear();doubleTap.clear();$('battle').hidden=true;")
game.write_text(s)

html=p/'index.html'
h=html.read_text()
assert 'data-key="l"' in h and 'id="sound"' in h
h=h.replace('<button id="sound">Som: ON</button>','<div class="audio-controls"><button id="sound">Som: ON</button><button data-bgm aria-pressed="false">BGM alternativa: OFF</button></div>')
h=h.replace('<div class="search"><label for="filter">LUTADORES</label>','<div class="search"><label for="filter">LUTADORES · 19</label>')
h=h.replace('<span id="status"></span>','<button data-bgm aria-pressed="false">BGM alternativa: OFF</button><span id="status"></span>')
h=h.replace('<button data-key="l" class="guard"','<button data-key="shift" class="dash" aria-label="Dash"><img src="assets/native-ui/dash_png.png" alt="DASH"></button><button data-key="l" class="guard"')
h=h.replace('K pular • L defender.','K pular • L defender • Shift ou duplo A/D: dash.')
h=h.replace('5 defesa</p>','5 defesa · 6 ou duas setas: dash</p>')
h=h.replace('sprites e sons originais. Colisões e dano adaptados para navegador.','sprites e efeitos sonoros originais. Trilha original não fornecida; música alternativa opcional. Colisões e dano adaptados.')
h=h.replace('href="style.css"','href="style.css?v=arcade4"').replace('src="game.js"','src="game.js?v=arcade4"')
html.write_text(h)

css=p/'style.css'
css.write_text(css.read_text()+'''
/* Arcade interface: original portrait and menu artwork, legible on mobile. */
header{padding:14px 18px;background:linear-gradient(110deg,#0b071b,#262054 55%,#090715);border-bottom:2px solid #6feaff}
header h1{font-size:clamp(19px,3vw,36px);line-height:1.05}
.audio-controls{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:5px}
.audio-controls button,[data-bgm]{font-size:11px;min-height:34px;padding:5px 9px}
#menu{padding:14px;box-shadow:inset 0 0 70px #080414b0}
.selection{gap:12px;grid-template-columns:minmax(120px,1fr) minmax(270px,2.5fr) minmax(120px,1fr)}
.slot,.slot:nth-child(3){border:1px solid #544c92;border-radius:7px;min-height:275px;background:linear-gradient(155deg,#18143cdd,#08061cdd);padding:10px}
.slot.active{border-color:#7ef6ff;box-shadow:0 0 12px #37d9ff44}
.slot:nth-child(3).active{border-color:#ff70ad;box-shadow:0 0 12px #ff308b44}
.slot .slot-banner{max-height:80px}.slot-face{width:min(145px,90%)}
.slot span{padding:8px 10px;min-height:38px;font-size:13px}
.center{border-radius:7px;overflow:hidden;background:#0a091eea}
.search{padding:9px 10px;gap:9px}.search label{white-space:nowrap;color:#a0ecff}
.roster{grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:auto;max-height:420px;gap:7px;padding:10px}
.fighter{min-width:0;min-height:0;aspect-ratio:1;isolation:isolate;overflow:hidden;border:1px solid #635e96;border-radius:4px}
.fighter img{padding:3px 3px 13px}.fighter span{font-size:10px;line-height:1.25;padding:2px 1px}
.fighter:hover,.fighter:focus-visible{filter:brightness(1.25);border-color:white}
.fighter.sel1.sel2{outline:2px solid #e5dcff;box-shadow:inset 3px 0 #00e8ff,inset -3px 0 #ff3b91}
.options{border-radius:7px;padding:10px;gap:12px}#start{border-radius:4px;letter-spacing:1px}
#battle .bar{min-height:38px;align-items:center;flex-wrap:wrap;background:#090917e8}
#battle .bar button{min-height:30px;font-size:11px}
.touch{padding:8px 12px}.buttons{gap:9px}.buttons button{width:56px;height:56px}.buttons .dash{border:1px solid #70d9ff;border-radius:50%;background:#10213a}
.buttons .dash img{padding:4px}.dpad button:focus-visible{outline:2px solid #a7eaff}
@media(pointer:fine) and (min-width:850px){#battle .touch{max-width:800px;margin:auto}}
@media(max-width:700px){header{padding:9px 8px;gap:6px}.audio-controls{max-width:145px}.audio-controls button{font-size:9px;min-height:28px;padding:3px 5px}#menu{padding:6px}.selection{grid-template-columns:1fr 1fr;gap:7px}.slot,.slot:nth-child(3){height:140px;min-height:140px;padding:4px;gap:2px}.slot-face{width:64px}.slot .slot-banner{max-height:34px}.slot span{font-size:10px;min-height:26px;padding:4px}.roster{grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;padding:6px;max-height:45dvh}.fighter span{font-size:8px}.search{padding:6px}.options{gap:5px;padding:6px;grid-template-columns:75px 1fr 1fr}.options img{width:75px;height:54px}.buttons button{width:45px;height:45px}.buttons{max-width:65%;gap:5px}.touch{padding:6px 4px}}
@media(orientation:landscape) and (max-height:550px){#battle .bar{top:0;bottom:auto;left:auto;right:0;transform:none;z-index:4;opacity:.85;max-width:100%;background:#090917a0}.touch{bottom:4px;padding:4px 12px;opacity:.82}.buttons{display:grid;grid-template-columns:repeat(3,45px);gap:5px;max-width:none}.buttons button{width:45px;height:45px}.dpad{width:100px;height:100px}}
''')


# Loading and complete animation playback revision.
s=game.read_text()
replace("const keys=new Set(),pressed=new Set(),assets=new Map(),lastTap=new Map(),doubleTap=new Set();","const keys=new Set(),pressed=new Set(),assets=new Map(),assetLoads=new Map(),lastTap=new Map(),doubleTap=new Set();")
replace("function load(path){const i=img(path);return i.complete&&i.naturalWidth?Promise.resolve(i):new Promise((res,rej)=>{i.onload=()=>res(i);i.onerror=()=>rej(Error('Falha: '+path))})}","""function load(path){
 if(assetLoads.has(path))return assetLoads.get(path);
 const i=img(path);
 const promise=new Promise((res,rej)=>{
  let timer,done=false;
  const finish=(ok)=>{if(done)return;done=true;clearTimeout(timer);i.removeEventListener('load',ready);i.removeEventListener('error',fail);if(ok)res(i);else{assets.delete(path);assetLoads.delete(path);rej(Error('Não foi possível carregar '+path))}};
  const ready=()=>finish(i.naturalWidth>0),fail=()=>finish(false);
  i.addEventListener('load',ready);i.addEventListener('error',fail);timer=setTimeout(fail,25000);
  if(i.complete)queueMicrotask(ready);
 });
 assetLoads.set(path,promise);return promise;
}""")
s=s.replace("assets.clear();fxImages.clear();","assets.clear();assetLoads.clear();fxImages.clear();")
replace("p.lock=Math.max(.12,Math.min(8,duration(p,a)));","p.lock=Math.max(1/p.f.sourceFPS,duration(p,a))+1/p.f.sourceFPS;")
replace("p.dashDir=c.dash;p.dashTime=.30;","p.dashDir=c.dash;p.dashTime=p.f.actions.dash?duration(p,'dash')+1/p.f.sourceFPS:.30;p.dashDuration=p.dashTime;")
replace("p.x+=p.dashDir*670*elapsed;","p.x+=p.dashDir*(201/p.dashDuration)*elapsed;")
replace("if(c.attack){p.dashTime=0;attack(p,c.attack,c.variant);if(p.lock>0)return}","if(c.attack&&p.dashTime<=.12){p.buffer={attack:c.attack,variant:c.variant};}")
# The previous early branch could stop advancing while buffering. Always advance dash.
replace("if(c.attack&&p.dashTime<=.12){p.buffer={attack:c.attack,variant:c.variant};}\n  else{","if(c.attack&&p.dashTime<=.12){p.buffer={attack:c.attack,variant:c.variant};}\n  {")
replace("p.stun=.23;q.anim","p.stun=Math.max(.23,duration(q,'hurt')+1/q.f.sourceFPS);q.anim" if False else "p.stun=.23;q.anim") if False else None
replace("q.stun=.23;q.anim","q.stun=Math.max(.23,duration(q,'hurt')+1/q.f.sourceFPS);q.anim")
replace("}else if(p.anim==='land'&&p.t<duration(p,'land')&&!c.move)return;","}else if(p.anim==='land'&&p.t<duration(p,'land'))return;")
replace("const due=p.t>=Math.max(.045,duration(p,a)*m[2])","const due=p.t>=Math.min(Math.max(0,duration(p,a)-1/p.f.sourceFPS),Math.max(.015,duration(p,a)*m[2]))")
replace("if(p.hp<=0||q.hp<=0||clock<=0){","if(((p.hp<=0||q.hp<=0)&&!p.lock&&!q.lock)||clock<=0){")
# Don't let a defeated fighter launch another attack while a finishing animation plays.
replace("if(p.stun>0){p.dashTime=0;p.buffer=null;return}","if(p.hp<=0||p.stun>0){p.dashTime=0;p.buffer=null;return}")
replace("let dt=Math.max(0,Math.min(.075,(now-last)/1000||0));","let dt=Math.max(0,Math.min(1/30,(now-last)/1000||0));")
# Make load failures visible and retryable instead of an indefinite spinner or blocking alert.
replace("loading=true;$('start').disabled=true;$('start').textContent='CARREGANDO';","loading=true;$('loadStatus').textContent='Carregando lutadores e arena…';$('start').disabled=true;$('reset').disabled=true;$('start').textContent='CARREGANDO';")
replace("let loaded=await Promise.all([...fs.map(f=>load(f.atlas)),load(R.stages[+$('stage').value].image)]);","let loaded=await Promise.all([...fs.map(f=>load(f.atlas)),load(R.stages[+$('stage').value].image)]);$('loadStatus').textContent='Preparando efeitos…';")
replace("}catch(e){alert(e.message)}finally{loading=false;$('start').disabled=false;$('start').textContent='LUTAR'}","}catch(e){$('loadStatus').textContent=e.message+' — tente novamente.';$('status').textContent=e.message+' — tente novamente.';console.error(e)}finally{loading=false;$('reset').disabled=false;$('start').disabled=false;$('start').textContent='LUTAR'}")
replace("playMusic('battle');if(!playing)","$('loadStatus').textContent='';playMusic('battle');if(!playing)")
# Show the existing intro timeline in training via explicit preview, not fake frames.
game.write_text(s)
h=html.read_text().replace('game.js?v=arcade4','game.js?v=arcade5').replace('style.css?v=arcade4','style.css?v=arcade5').replace('src="roster.js"','src="roster.js?v=arcade5"')
assert '<button id="start">LUTAR</button></div>' in h
h=h.replace('<button id="start">LUTAR</button></div>','<button id="start">LUTAR</button></div><p id="loadStatus" role="status" aria-live="polite"></p>')
html.write_text(h)
css.write_text(css.read_text()+'\n#loadStatus{color:#f8da99;font-size:13px;margin:8px 0}#loadStatus:empty{display:none}\n')


# Source audit and arcade audio/arena revision.
# Raw SWF label spans were measured directly from the submitted source files.
# Terminal lose padding in Bardock is not an actual 509-second animation;
# it is intentionally marked for ActionScript analysis instead of extended.
source_audit={
 'chopper':{'super':[180,433],'upSuper':[180,433],'downSuper':[180,237]},
 'aizen':{'downSuper':[180,228]},
 'chad':{'dash':[0,20],'intro':[0,77],'knockdown':[0,9],'rise':[0,22]},
 'boa':{'dash':[0,20],'intro':[0,80],'airSuper':[0,119],'guardHit':[0,12],'knockdown':[0,14],'rise':[0,27]},
 'buggy':{'dash':[0,20],'intro':[0,80],'knockdown':[0,14],'rise':[0,27]},
 'crocodile':{'lose':[30,31],'dash':[0,20],'intro':[0,80],'guardHit':[0,12],'knockdown':[0,14],'rise':[0,24]},
 'chrollo':{'downAttack':[12,13],'downSuper':[240,303],'dash':[0,20],'intro':[0,80],'knockdown':[0,9],'rise':[0,25]},
 'bardock':{'dash':[0,23],'intro':[0,553],'knockdown':[0,9],'rise':[0,23]},
 'deidara_edo':{'downSuper':[234,290],'dash':[0,18],'intro':[0,80],'airSuper':[0,3],'knockdown':[0,9],'rise':[0,23]}
}
r=json.loads((p/'roster.json').read_text())
# The last two source frames of Deidara's down attack exactly match
# frame 39 in the existing atlas (same source display-list signature).
deidara=next(f for f in r['fighters'] if f['id']=='deidara_edo')
a=deidara['actions']['downAttack']
assert round(sum(t for _,t in a['frames'])*30)==41
assert 0<=39<len(deidara['rects'])
if a['frames'][-1][0]==39:a['frames'][-1][1]+=2/30
else:a['frames'].append([39,2/30])
a['sourceFrameCount']=43
for f in r['fighters']:
 f['review']={'status':'partial','knownTimelineGaps':source_audit.get(f['id'],{}),'actionScriptReproduced':False}
# SWFs with nested sequences longer than two frames: not yet animated in the web build.
animated={'city_destroyed':93,'iiwz':43,'lava':21,'mat':9,'matwa':9,'senbonzakura':12,'waterfall':9,'waterfall2':9}
for stage in r['stages']:
 stage['sourceFPS']=24
 stage['sourceNestedFrames']=animated.get(stage['id'],1)
 stage['bgmReference']='assets/bgm/none.mp3'
 stage['animationStatus']='pending nested sequence' if stage['id'] in animated else 'static composition'
(p/'roster.json').write_text(json.dumps(r,ensure_ascii=False))
(p/'roster.js').write_text('window.ROSTER='+json.dumps(r,ensure_ascii=False)+';\n')
(p/'conversion-audit.json').write_text(json.dumps({'fighterGaps':source_audit,'repaired':{'deidara_edo.downAttack':[41,43]},'stageNestedSequences':animated,'bgmReference':'assets/bgm/none.mp3','bgmProvided':False,'newFightersCertified':0},ensure_ascii=False,indent=2))

s=game.read_text()
# Preload/decode using Web Audio, avoid delayed or overlapping voices from
# previous matches. Keep one source per scheduled event, with native offsets.
replace("function playFile(path,volume=.5){if(muted||!path)return;let a=new Audio(window.assetUrl?window.assetUrl(path):path);a.volume=volume;a.play().catch(()=>{})}function play(name){playFile(sounds[name])}","""const audioCache=new Map(),activeAudio=new Set();let audioCtx=null,audioEpoch=0,matchLoading=false;
function unlockAudio(){try{if(!audioCtx){const C=window.AudioContext||window.webkitAudioContext;if(C)audioCtx=new C()}if(audioCtx?.state==='suspended')audioCtx.resume().catch(()=>{})}catch{}}
function stopAudio(){audioEpoch++;for(const a of activeAudio){try{if(a.stop)a.stop();else{a.pause();a.currentTime=0}}catch{}}activeAudio.clear()}
function decodeAudio(path){
 if(!audioCtx||!path)return Promise.resolve(null);
 if(!audioCache.has(path)){
  const url=window.assetUrl?window.assetUrl(path):path;
  audioCache.set(path,fetch(url).then(r=>{if(!r.ok)throw Error('Audio '+r.status);return r.arrayBuffer()}).then(b=>audioCtx.decodeAudioData(b)).catch(()=>{audioCache.delete(path);return null}));
 }
 return audioCache.get(path);
}
function playFile(path,volume=.5){
 if(muted||!path)return;
 const epoch=audioEpoch;
 if(audioCtx&&audioCtx.state==='running'){
  decodeAudio(path).then(buf=>{
   if(!buf||muted||epoch!==audioEpoch)return;
   const a=audioCtx.createBufferSource(),gain=audioCtx.createGain();a.buffer=buf;gain.gain.value=volume;a.connect(gain);gain.connect(audioCtx.destination);activeAudio.add(a);a.onended=()=>{activeAudio.delete(a);a.disconnect();gain.disconnect()};a.start();
  });return;
 }
 const a=new Audio(window.assetUrl?window.assetUrl(path):path);a.volume=volume;activeAudio.add(a);a.onended=a.onerror=()=>activeAudio.delete(a);a.play().catch(()=>activeAudio.delete(a));
}
function play(name){playFile(sounds[name])}""")
replace("$('enter').onclick=()=>{","$('enter').onclick=()=>{unlockAudio();")
replace("async function start(){if(loading)return;loading=true;","async function start(){if(loading)return;unlockAudio();stopAudio();loading=true;")
# No redundant generic jump/landing sound if the source action already has an event.
replace("p.t=0;p.soundCursor=0;play('jump')","p.t=0;p.soundCursor=0;if(!p.f.actions[p.anim]?.soundEvents?.length)play('jump')")
replace("change(p,p.f.actions.land?'land':'idle');play('land')","change(p,p.f.actions.land?'land':'idle');if(!p.f.actions.land?.soundEvents?.length)play('land')")
replace("$('back').onclick=()=>{playing=false;","$('back').onclick=()=>{stopAudio();playing=false;")
replace("muted=!muted;$('sound').textContent","muted=!muted;if(muted)stopAudio();$('sound').textContent")
# Start the most-used combat sounds decoding before the first attack.
replace("players=[fighter(fs[0],230,1,loaded[0]),fighter(fs[1],570,-1,loaded[1])];","""players=[fighter(fs[0],230,1,loaded[0]),fighter(fs[1],570,-1,loaded[1])];
 if(audioCtx){const common=new Set(Object.values(sounds));for(const f of fs){for(const k of ['attack','skill','super','dash','hurt'])for(const [,path] of f.actions[k]?.soundEvents||[])common.add(path)}for(const path of common)decodeAudio(path);}
 camZoom=1;camCenter=400;""")
# Keep camera interpolation independent of the render rate, retain original
# foreground occlusion, and use the original baked background at full width.
replace("function draw(){\n ctx.clearRect","function draw(dt=1/60){\n ctx.clearRect")
replace("camZoom+=(want-camZoom)*.045;","camZoom+=(want-camZoom)*(1-Math.exp(-4*dt));")
replace("camCenter+=(target-camCenter)*.08;","camCenter+=(target-camCenter)*(1-Math.exp(-7*dt));")
replace("doubleTap.clear();draw();requestAnimationFrame","doubleTap.clear();draw(dt);requestAnimationFrame")
# Add explicit status to the map preview and an animation audit link without changing roster navigation.
replace("$('stage').onchange=()=>{$('stagePreview').src=(R.stages[+$('stage').value].preview||R.stages[+$('stage').value].image)};","""$('stage').onchange=()=>{const stage=R.stages[+$('stage').value];$('stagePreview').src=stage.preview||stage.image;const status=$('stageQuality');if(status)status.textContent=stage.sourceNestedFrames>2?'Cenário original • animação do cenário pendente':'Cenário original • composição estática';};""")
game.write_text(s)
h=html.read_text().replace('arcade5','arcade6')
assert 'id="stagePreview"' in h
# The preview image is inside the options grid; keep the new audit note outside the grid.
h=h.replace('<p id="loadStatus"','<p id="stageQuality" aria-live="polite"></p><p class="quality-note">Conversão em revisão · <a href="conversion-audit.json" target="_blank" rel="noopener">estado técnico das animações</a></p><p id="loadStatus"')
html.write_text(h)
css.write_text(css.read_text()+'\n#stageQuality,.quality-note{font-size:11px;color:#bbc6da;margin:4px 8px}.quality-note a{color:#8de8ff}\n')


# Combat timing revision: no new invented sprites or projectile art.
s=game.read_text()
def region(start,end,body):
    global s
    a=s.index(start);b=s.index(end,a)
    s=s[:a]+body+'\n'+s[b:]
replace("buffer:null}}","buffer:null,dashFinish:false,dashDuration:0,stepClock:0,hitWindows:new Set()}}")
replace("p.attackKey=a;p.hit=false;p.hitCount=0;","p.attackKey=a;p.hit=false;p.hitWindows.clear();p.hitCount=0;")
region("function control(p,c,dt){","function human(n)", """function control(p,c,dt){
 if(p.hp<=0||p.stun>0){p.dashTime=0;p.dashFinish=false;p.buffer=null;return}
 if(p.lock>0){if(c.attack&&p.lock<=.35)p.buffer={attack:c.attack,variant:c.variant};return}
 if(p.dashFinish){p.dashFinish=false;change(p,p.y<GROUND-.1?(p.vy>0?'fall':'jumpLoop'):'idle')}
 if(p.dashTime>0){
  if(c.attack)p.buffer={attack:c.attack,variant:c.variant};
  const elapsed=Math.min(dt,p.dashTime);
  // Smooth acceleration and deceleration, with exact total distance.
  const x0=1-p.dashTime/p.dashDuration,x1=x0+elapsed/p.dashDuration;
  const curve=x=>x-Math.sin(2*Math.PI*x)/(2*Math.PI)*.40;
  p.x+=p.dashDir*201*(curve(x1)-curve(x0));
  p.dashTime=Math.max(0,p.dashTime-dt);
  if(p.dashTime<=1e-8){p.dashTime=0;p.dashFinish=true}
  return;
 }
 if(p.anim==='guardHit'&&p.t<duration(p,'guardHit')){if(c.attack)p.buffer={attack:c.attack,variant:c.variant};return}
 if(p.buffer){c={...c,...p.buffer};p.buffer=null}
 if(c.dash&&(!p.airDash||p.y>=GROUND-.1)){
  p.dashDir=c.dash;
  const native=!!p.f.actions.dash;
  p.dashDuration=p.dashTime=native?duration(p,'dash')+1/p.f.sourceFPS:.30;
  p.airDash=p.y<GROUND-.1||p.vy<0;p.guard=false;p.moveDir=c.dash;
  p.anim=native?'dash':'walk';p.t=0;p.soundCursor=0;
  if(c.attack)p.buffer={attack:c.attack,variant:c.variant};
  return;
 }
 const grounded=p.y>=GROUND-.1;
 p.guard=!!c.guard&&grounded;p.moveDir=c.move||0;
 if(p.guard){change(p,'guard');return}
 if(c.attack)attack(p,c.attack,c.variant);if(p.lock>0)return;
 if(c.jump&&grounded&&p.vy===0){p.vy=-570;p.anim=p.f.actions.jumpStart?'jumpStart':'jump';p.t=0;p.soundCursor=0;if(!p.f.actions[p.anim]?.soundEvents?.length)play('jump')}
 if(!grounded||p.vy<0){
  if(c.move)p.x+=c.move*185*dt;
  const a=p.vy>0?(p.f.actions.jumpLoop?'jumpLoop':'jump'):(p.f.actions.fall?'fall':'jump');
  if(p.anim!=='jumpStart'||p.t>=duration(p,'jumpStart'))change(p,a);
 }else if(p.anim==='land'&&p.t<duration(p,'land'))return;
 else if(c.move){p.x+=c.move*205*dt;change(p,'walk');p.stepClock+=dt;if(p.stepClock>.28){if(!p.f.actions.walk?.soundEvents?.length)play('step');p.stepClock%=.28}}
 else {p.stepClock=0;change(p,'idle')}
}""")
replace("p.t+=dt*(p.dashTime>0&&p.anim==='walk'?1.85:1);","p.t+=dt;")
# Reuse one frame lookup for drawing and conservative visual collision fallback.
region("function hitGeometry(p,q){","function tick(p,q,dt)", """function animationFrame(p){
 const a=p.f.actions[p.anim]||p.f.actions.idle,seq=a.frames,total=duration(p,p.anim)||duration(p,'idle');
 let time=['idle','walk','jumpLoop'].includes(p.anim)&&!over?p.t%Math.max(.01,total):Math.min(p.t,Math.max(0,total-1e-6));
 let ix=seq[0][0];for(const [i,d] of seq){ix=i;if(time<d)break;time-=d}return p.f.rects[ix];
}
function hitGeometry(p,q){
 const action=p.f.actions[p.attackKey], rows=action?.hitFrames||[];
 let boxes=[],window=-1,count=0,active=false;
 for(const [time,b] of rows){
  if(b.length&&!active){active=true;count++}else if(!b.length)active=false;
  if(time<=p.t){boxes=b;window=b.length?count-1:-1}
 }
 const idle=q.f.rects[q.f.actions.idle.frames[0][0]],qw=Math.max(8,idle[2]*.36*q.scale),qh=Math.max(18,q.f.height*q.scale);
 const target=[q.x-qw,q.y-qh,q.x+qw,q.y];
 const intersects=b=>b[0]<target[2]&&b[2]>target[0]&&b[1]<target[3]&&b[3]>target[1];
 const overlap=boxes.some(b=>{
  const ax=p.x+b[0]*p.dir*p.scale,bx=p.x+b[2]*p.dir*p.scale;
  return intersects([Math.min(ax,bx),p.y+(b[1]-p.f.foot)*p.scale,Math.max(ax,bx),p.y+(b[3]-p.f.foot)*p.scale])
 });
 const [, ,w,h,ox,oy]=animationFrame(p),ax=p.x+ox*p.dir*p.scale,bx=p.x+(ox+w)*p.dir*p.scale;
 const visibleOverlap=intersects([Math.min(ax,bx),p.y+(oy-p.f.foot)*p.scale,Math.max(ax,bx),p.y+(oy+h-p.f.foot)*p.scale]);
 // No distant invisible hits: if source markers are absent, use the
 // actual displayed sprite/effect bounds plus limited close-range grace.
 const close=Math.abs(q.x-p.x)<=55&&Math.abs(q.y-p.y)<70;
 return {native:count>0,overlap,window,count,visibleOverlap,close};
}""")
replace("const overlap=g.native?g.overlap:due&&front&&gap<m[1]&&Math.abs(q.y-p.y)<125;\n  if(a&&!p.hit&&overlap){\n   p.hit=true;let dmg=q.guard?Math.round(m[0]*.16):m[0];","""const overlap=g.native?g.overlap:due&&front&&gap<m[1]&&(g.visibleOverlap||g.close);
  const window=g.native?g.window:0;
  if(a&&q.hp>0&&window>=0&&!p.hitWindows.has(window)&&overlap){
   p.hit=true;p.hitWindows.add(window);p.hitCount++;
   const base=Math.max(1,Math.round(m[0]/Math.max(1,g.count)));
   let dmg=q.guard?Math.max(1,Math.round(base*.16)):base;""")
replace("q.dashTime=0;q.buffer=null;","q.dashTime=0;q.dashFinish=false;q.buffer=null;")
replace("else if(q.f.actions.guardHit)change(q,'guardHit');","else if(q.f.actions.guardHit){q.anim='guardHit';q.t=0;q.soundCursor=0}")
replace("if(!p.lock){p.attackKey=null;change(p,p.y<GROUND?(p.vy>0?'fall':'jump'):'idle')}","if(!p.lock){p.attackKey=null;change(p,p.y<GROUND?(p.vy>0?'fall':'jumpLoop'):'idle')}")
# Dash uses an ordinary walk sequence when a native dash is absent; do not speed it up.
replace("const facing=p.dashTime>0?p.dashDir:","const facing=(p.dashTime>0||p.dashFinish)?p.dashDir:")
region("function drawFighter(p){","function drawHUD()", """function drawFighter(p){const [x,y,w,h,ox,oy]=animationFrame(p);ctx.save();ctx.translate(p.x,p.y);
 const facing=(p.dashTime>0||p.dashFinish)?p.dashDir:p.anim==='walk'&&p.moveDir?p.moveDir:p.dir;
 ctx.scale(facing*p.scale,p.scale);ctx.imageSmoothingEnabled=false;ctx.drawImage(p.im,x,y,w,h,ox,oy-p.f.foot,w,h);ctx.restore()
}""")
# Separate simulation clock from display refresh. Never drop input just
# because a 120 Hz render frame contains no 60 Hz simulation update.
region("let generation=0;function loop","async function start()", """let generation=0,accumulator=0;const SIM_DT=1/60;
function simulate(dt){
 let [p,q]=players;
 if(!p.lock&&!p.dashTime&&!p.dashFinish)p.dir=p.x<=q.x?1:-1;
 if(!q.lock&&!q.dashTime&&!q.dashFinish)q.dir=q.x<=p.x?1:-1;
 control(p,human(0),dt);if(mode==='local')control(q,human(1),dt);else if(mode==='cpu')control(q,cpu(q,p,dt),dt);
 tick(p,q,dt);tick(q,p,dt);
 if(Math.abs(p.x-q.x)<45&&Math.abs(p.y-q.y)<60){
  const c=Math.max(52.5,Math.min(W-52.5,(p.x+q.x)/2)),side=p.x<=q.x?1:-1;p.x=c-side*22.5;q.x=c+side*22.5;
 }
 if(mode!=='training')clock=Math.max(0,clock-dt);
 flash=Math.max(0,flash-dt);for(const v of vfx)v.age+=dt;vfx=vfx.filter(v=>v.age<v.f.rects.length/25);
 if(((p.hp<=0||q.hp<=0)&&!p.lock&&!q.lock)||clock<=0){
  over=p.hp===q.hp?3:p.hp>q.hp?1:2;
  if(over!==3){players[over-1].wins++;change(players[over-1],'win');change(players[2-over],'lose')}
  $('status').textContent='Fim do round'
 }
}
function loop(now,gen){
 if(!playing||gen!==generation)return;
 const elapsed=Math.max(0,Math.min(.10,(now-last)/1000||0));last=now;
 if(!paused&&!loading&&!over){
  accumulator+=elapsed;
  let steps=0;
  while(accumulator>=SIM_DT&&steps<6&&!over){
   simulate(SIM_DT);pressed.clear();doubleTap.clear();accumulator-=SIM_DT;steps++;
  }
 }else{accumulator=0;pressed.clear();doubleTap.clear();if(over&&!paused&&!loading)players.forEach(p=>{p.t+=elapsed;frameAudio(p)})}
 if(players.length===2)draw(elapsed);
 requestAnimationFrame(t=>loop(t,gen))
}""")
replace("camZoom=1;camCenter=400;bg=loaded[2];","camZoom=1;camCenter=400;accumulator=0;aiTimer=0;aiIntent={};bg=loaded[2];")
replace("if(!playing){playing=true;last=performance.now();","last=performance.now();if(!playing){playing=true;")
replace("if(playing&&['a','d'","if(playing&&!paused&&!loading&&['a','d'")
game.write_text(s)
html.write_text(html.read_text().replace('arcade6','arcade7'))


# Input responsiveness and arcade control revision, using only existing art.
s=game.read_text()
replace("function attack(p,k,dir){","""const incompleteMoves={gaara:{skill:'downSkill'},byakuya:{super:'upSuper'}};
function commandNotice(p,message){if(p===players[0]){$('commandStatus').textContent=message;p.noticeUntil=performance.now()+2500}}
function attack(p,k,dir){""")
replace("if(!p.f.actions[a])return;\n const cost=k==='i'?45:k==='u'?12:0;if(p.energy<cost)return;","""if(!p.f.actions[a]){commandNotice(p,'Golpe indisponível');return}
 const requested=a,alt=incompleteMoves[p.f.id]?.[a];
 if(alt&&p.f.actions[alt])a=alt;
 const frames=p.f.actions[a].frames;
 if(new Set(frames.map(f=>f[0])).size<2){commandNotice(p,'Animação ainda não convertida');return}
 const cost=k==='i'?45:k==='u'?12:0;
 if(p.energy+1e-6<cost){commandNotice(p,'Energia insuficiente: '+cost);return}
 if(alt&&a!==requested)commandNotice(p,'Variante original temporária');else commandNotice(p,k==='i'?'SUPER':k==='u'?'ESPECIAL':'ATAQUE');""")
replace("if(p.lock>0){if(c.attack&&p.lock<=.35)p.buffer={attack:c.attack,variant:c.variant};return}","if(p.lock>0){if(c.attack){p.buffer={attack:c.attack,variant:c.variant};if(p.lock>.35)commandNotice(p,'Comando registrado')}return}")
# Source markerless extended sprites should hit during the visible active
# portion, not only at an arbitrary percentage of the animation.
replace("return {native:count>0,overlap,window,count,visibleOverlap,close};","""const reach=(p.dir>0?Math.max(ax,bx)-p.x:p.x-Math.min(ax,bx));
 const idleReach=Math.max(18,p.f.rects[p.f.actions.idle.frames[0][0]][2]*p.scale*.65);
 return {native:count>0,overlap,window,count,visibleOverlap,close,extended:reach>idleReach+12};""")
replace("const overlap=g.native?g.overlap:due&&front&&gap<m[1]&&(g.visibleOverlap||g.close);","""const overlap=g.native?g.overlap:front&&(
 (g.visibleOverlap&&g.extended&&p.t>=1/p.f.sourceFPS)||
 (due&&gap<m[1]&&(g.visibleOverlap||g.close))
 );""")
# Preserve the ability to hit with a command made after direction is released
# between display/simulation frames. Each attack button records its own variant.
replace("const keys=new Set(),pressed=new Set(),assets=new Map(),assetLoads=new Map(),lastTap=new Map(),doubleTap=new Set();","const keys=new Set(),pressed=new Set(),assets=new Map(),assetLoads=new Map(),lastTap=new Map(),doubleTap=new Set(),attackVariants=new Map();")
replace("if(!keys.has(k)){pressed.add(k);if(['a','d','arrowleft','arrowright'].includes(k))","if(!keys.has(k)){pressed.add(k);if(['j','u','i','1','2','3'].includes(k)){const p1=['j','u','i'].includes(k);attackVariants.set(k,keys.has(p1?'w':'arrowup')?1:keys.has(p1?'s':'arrowdown')?-1:0)}if(['a','d','arrowleft','arrowright'].includes(k))")
replace("return{move,dash,variant:keys.has(a[2])?1:keys.has(a[3])?-1:0,attack:pressed.has(a[6])?'i':pressed.has(a[5])?'u':pressed.has(a[4])?'j':null,jump:pressed.has(a[7]),guard:keys.has(a[8])}","const ak=[a[6],a[5],a[4]].find(k=>pressed.has(k));return{move,dash,variant:ak?(attackVariants.get(ak)??0):keys.has(a[2])?1:keys.has(a[3])?-1:0,attack:ak===a[6]?'i':ak===a[5]?'u':ak===a[4]?'j':null,jump:pressed.has(a[7]),guard:keys.has(a[8])}")
replace("document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(k);b.classList.add('held')};const stop=()=>{up(k);b.classList.remove('held')};b.onpointerup=stop;b.onpointercancel=stop;b.onlostpointercapture=stop});","""const touchKeys=new Map();
function touchSet(id,next){const old=touchKeys.get(id);if(old===next)return;if(old){touchKeys.delete(id);if(![...touchKeys.values()].includes(old))up(old)}if(next){touchKeys.set(id,next);down(next)}document.querySelectorAll('[data-key]').forEach(b=>b.classList.toggle('held',[...touchKeys.values()].includes(b.dataset.key)))}
function clearTouch(){touchKeys.clear();keys.clear();pressed.clear();doubleTap.clear();attackVariants.clear();document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
const pad=document.querySelector('.dpad');
function padKey(e){const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;if(Math.hypot(x,y)<.12)return null;return Math.abs(x)>Math.abs(y)?(x>0?'d':'a'):(y>0?'s':'w')}
pad.addEventListener('pointerdown',e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);touchSet(e.pointerId,padKey(e))});
pad.addEventListener('pointermove',e=>{if(pad.hasPointerCapture(e.pointerId))touchSet(e.pointerId,padKey(e))});
for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,e=>touchSet(e.pointerId,null));
document.querySelectorAll('.buttons [data-key]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touchSet(e.pointerId,b.dataset.key)};for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>touchSet(e.pointerId,null))});
window.addEventListener('blur',clearTouch);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTouch()});""")
replace("if(players.length===2)draw(elapsed);","""if(players.length===2){
 draw(elapsed);
 const p=players[0],energy=$('touchEnergy'),skillBtn=document.querySelector('[data-key="u"]'),superBtn=document.querySelector('[data-key="i"]');
 energy.textContent=Math.floor(p.energy)+' / 100';energy.style.setProperty('--energy',p.energy+'%');
 skillBtn.classList.toggle('low-energy',p.energy<12);superBtn.classList.toggle('low-energy',p.energy<45);
 if(p.noticeUntil&&performance.now()>p.noticeUntil){$('commandStatus').textContent='';p.noticeUntil=0}
 }""")
replace("$('pause').onclick=()=>{paused=!paused;","$('pause').onclick=()=>{clearTouch();paused=!paused;")
replace("$('back').onclick=()=>{stopAudio();","$('back').onclick=()=>{clearTouch();stopAudio();")
replace("async function start(){if(loading)return;unlockAudio();","async function start(){if(loading)return;clearTouch();$('commandStatus').textContent='';unlockAudio();")
game.write_text(s)
h=html.read_text().replace('arcade7','arcade8')
start=h.index('<div class="touch">');end=h.index('<p class="note">P2:',start)
h=h[:start]+'''<div class="touch"><div class="direction-control"><small>MOVIMENTO</small><div class="dpad" aria-label="Direcional"><button data-key="w" aria-label="Cima">▲</button><button data-key="a" aria-label="Esquerda">◀</button><button data-key="s" aria-label="Baixo">▼</button><button data-key="d" aria-label="Direita">▶</button><span class="pad-center" aria-hidden="true"></span></div></div><div class="control-info"><small>ENERGIA P1</small><div id="touchEnergy">100 / 100</div><div id="commandStatus" aria-live="polite"></div></div><div class="buttons" aria-label="Comandos de combate"><button data-key="k" class="utility" aria-label="Pular"><img src="assets/native-ui/jump_png.png" alt=""><span>PULO</span></button><button data-key="shift" class="dash utility" aria-label="Dash"><img src="assets/native-ui/dash_png.png" alt=""><span>DASH</span></button><button data-key="l" class="guard utility" aria-label="Defender"><span>DEF</span></button><button data-key="j" class="action basic" aria-label="Ataque"><img src="assets/native-ui/attack_png.png" alt=""><span>ATAQUE</span></button><button data-key="u" class="action skill" aria-label="Especial"><img src="assets/native-ui/skill_png.png" alt=""><span>ESPECIAL</span></button><button data-key="i" class="action super" aria-label="Super"><img src="assets/native-ui/spskill_png.png" alt=""><span>SUPER</span></button></div></div>'''+h[end:]
h=h.replace('J ataque • U especial • I super • W/S variações','J ataque • U especial (12 de energia) • I super (45 de energia) • W/S + golpe: variações')
html.write_text(h)
css.write_text(css.read_text()+'''
/* Mobile fight deck, large labeled targets with consistent geometry. */
#battle .touch{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:10px;background:linear-gradient(180deg,#11172b,#070912);border-top:1px solid #34415d;padding:12px 16px;max-width:none;margin:0;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.direction-control{display:flex;flex-direction:column;align-items:center;gap:5px;flex:none}
.direction-control small,.control-info small{font:700 10px Arial;letter-spacing:1.4px;color:#b3bed4}
#battle .dpad{position:relative;width:132px;height:132px;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);gap:2px;background:#0b101e;border:1px solid #46546d;border-radius:20px;padding:4px;touch-action:none}
#battle .dpad button{width:100%;height:100%;min-height:0;border:1px solid #536481;border-radius:9px;background:linear-gradient(#2d3c54,#161f31);color:#eef7ff;font-size:19px;box-shadow:0 2px #070a12;padding:0}
#battle .dpad button.held{background:#2b6f99;box-shadow:0 0 8px #58b9f8}
.pad-center{grid-row:2;grid-column:2;background:#202b40;border:1px solid #45536a;border-radius:50%;margin:5px}
#battle .buttons{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(2,62px);gap:8px;max-width:none;flex:none;touch-action:none}
#battle .buttons button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:100%;height:100%;min-height:0;padding:4px 2px;border-radius:15px;border:1px solid #63718c;background:linear-gradient(#303a4e,#151c2a);box-shadow:0 3px 0 #080c17;touch-action:none;color:white;filter:none;transform:none}
#battle .buttons button img{width:29px;height:29px;object-fit:contain;padding:0}
#battle .buttons button span{font:900 9px Arial;letter-spacing:.3px;text-shadow:0 1px #000}
#battle .buttons .basic{background:linear-gradient(#355d8a,#152a4a);border-color:#75a7df}
#battle .buttons .skill{background:linear-gradient(#236f62,#12392f);border-color:#63ceb0}
#battle .buttons .super{background:linear-gradient(#965125,#4c2615);border-color:#e8b16b}
#battle .buttons .guard{background:linear-gradient(#63415f,#302437);border-color:#c89abf;box-shadow:0 3px #080c17}
#battle .buttons button.held{transform:translateY(2px);box-shadow:0 0 0 2px #fff8 inset;filter:brightness(1.35)}
#battle .buttons .low-energy{opacity:.48}
.control-info{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:90px}
#touchEnergy{position:relative;isolation:isolate;min-width:90px;text-align:center;padding:5px;border:1px solid #5489b5;border-radius:5px;background:#0c1425;font:700 12px Arial;overflow:hidden}
#touchEnergy:before{content:'';position:absolute;inset:0 auto 0 0;width:var(--energy,100%);background:#21668b;z-index:-1}
#commandStatus{font-size:10px;color:#e4d1a9;text-align:center;min-height:25px;max-width:130px}
@media(max-width:600px) and (orientation:portrait){#battle .touch{padding:9px 6px;gap:5px;flex-wrap:wrap}#battle .dpad{width:116px;height:116px}#battle .buttons{grid-template-columns:repeat(3,clamp(43px,14vw,58px));grid-template-rows:repeat(2,53px);gap:5px}.control-info{order:3;flex:1 0 100%;flex-direction:row;justify-content:center;min-height:24px}#commandStatus{min-height:0;max-width:none}.direction-control small{font-size:9px}#battle .buttons button img{width:23px;height:23px}#battle .buttons button span{font-size:8px}#battle canvas{max-height:none;height:auto;aspect-ratio:4/3}}
@media(orientation:landscape) and (max-height:550px){#battle .touch{position:absolute;inset:auto 0 0;pointer-events:none;background:transparent;border:0;opacity:1;padding:6px max(10px,env(safe-area-inset-right)) 6px max(10px,env(safe-area-inset-left))}#battle .dpad,#battle .buttons{pointer-events:auto;opacity:.89}#battle .dpad{width:min(30dvh,112px);height:min(30dvh,112px)}#battle .buttons{grid-template-columns:repeat(3, min(15dvh,57px));grid-template-rows:repeat(2,min(15dvh,57px));gap:5px}#battle .buttons button img{width:24px;height:24px}#battle .buttons button span{font-size:8px}.control-info{align-self:flex-end;opacity:.9}.direction-control small{display:none}#battle .bar{top:0;bottom:auto;left:auto;right:0;transform:none}}
''')


# Recover native frames directly from original SWF display lists. These
# lossless assets are checked against their extraction hashes at build time.
import base64, hashlib
native=json.loads((pathlib.Path(__file__).parent/'recovered-timelines.json').read_text())
r=json.loads((p/'roster.json').read_text())
audit=json.loads((p/'conversion-audit.json').read_text())
for id,pack in native.items():
 f=next(f for f in r['fighters'] if f['id']==id)
 raw=base64.b64decode(pack['data'],validate=True)
 assert hashlib.sha256(raw).hexdigest()==pack['sha'], id+' recovered atlas checksum'
 asset='assets/fighters/'+id+'-recovered.webp'
 (p/asset).write_bytes(raw)
 f['recoveredAtlas']=asset
 f['recoveredStart']=len(f['rects'])
 f['rects']+=pack['rects']
 seq=[[i if i>=0 else f['recoveredStart']-i-1,n/f['sourceFPS']] for i,n in pack['frames']]
 action='downSuper' if id=='chrollo' else 'dash'
 if action=='dash':
  f['actions'][action]={'label':'瞬步','frames':seq,'soundEvents':[],'sourceFrameCount':20}
  assert sum(n for _,n in pack['frames'])==20
 else:
  assert round(sum(t for _,t in f['actions'][action]['frames'])*f['sourceFPS'])==240
  f['actions'][action]['frames']+=seq
  f['actions'][action]['sourceFrameCount']=303
  assert round(sum(t for _,t in f['actions'][action]['frames'])*f['sourceFPS'])==303
  f['review']['knownAudioGaps']={action:[242,273,300]}
 f['review']['knownTimelineGaps'].pop(action,None)
 audit['fighterGaps'].get(id,{}).pop(action,None)
 audit['repaired'][id+'.'+action]=[0,20] if action=='dash' else [240,303]
audit['scope']='Native display-list frame recovery only; original ActionScript and remaining sound events are pending.'
(p/'roster.json').write_text(json.dumps(r,ensure_ascii=False))
(p/'roster.js').write_text('window.ROSTER='+json.dumps(r,ensure_ascii=False)+';\n')
(p/'conversion-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2))
s=game.read_text()
replace("let loaded=await Promise.all([...fs.map(f=>load(f.atlas)),load(R.stages[+$('stage').value].image)]);","let loaded=await Promise.all([...fs.map(f=>load(f.atlas)),load(R.stages[+$('stage').value].image),...fs.map(f=>f.recoveredAtlas?load(f.recoveredAtlas):Promise.resolve(null))]);")
replace("players=[fighter(fs[0],230,1,loaded[0]),fighter(fs[1],570,-1,loaded[1])];","players=[fighter(fs[0],230,1,loaded[0]),fighter(fs[1],570,-1,loaded[1])];players.forEach((p,i)=>p.recoveredIm=loaded[3+i]);")
replace("return p.f.rects[ix];","p.frameImage=ix>= (p.f.recoveredStart??Infinity)?p.recoveredIm:p.im;return p.f.rects[ix];")
replace("ctx.drawImage(p.im,x,y,w,h,ox,oy-p.f.foot,w,h);","ctx.drawImage(p.frameImage||p.im,x,y,w,h,ox,oy-p.f.foot,w,h);")
game.write_text(s)
html.write_text(html.read_text().replace('arcade8','arcade9'))
