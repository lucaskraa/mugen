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


site = p
source = pathlib.Path(__file__).parent / 'motion'
roster = json.loads((site / 'roster.json').read_text())
audit = json.loads((site / 'conversion-audit.json').read_text())
packs = json.loads((source / 'frames.json').read_text())
for f in roster['fighters']:
    name = f['id']
    if name not in packs:
        continue
    pack = packs[name]
    data = (source / (name + '.webp')).read_bytes()
    assert hashlib.sha256(data).hexdigest() == pack['sha256']
    f['motionAtlas'] = 'assets/fighters/' + name + '-motion.webp'
    (site / f['motionAtlas']).write_bytes(data)
    base = f['motionStart'] = len(f['rects'])
    f['rects'].extend(pack['rects'])
    for key, seq in pack['actions'].items():
        action = f['actions'].setdefault(key, dict(label=seq['label'], frames=[], soundEvents=[]))
        fps = f['sourceFPS']
        assert action['label'] == seq['label']
        assert round(sum(t for i,t in action['frames']) * fps) == seq['offset']
        for i, ticks in seq['frames']:
            assert 0 <= i < len(pack['rects']) and ticks > 0
            action['frames'].append([base+i, ticks/fps])
        assert round(sum(t for i,t in action['frames']) * fps) == seq['count']
        action['sourceFrameCount'] = seq['count']
        audit['repaired'][name+'.'+key] = [seq['offset'], seq['count']]
        audit['fighterGaps'].get(name, {}).pop(key, None)
        f['review']['knownTimelineGaps'].pop(key, None)

# Append only the individually reviewed package. Its sprite layers use source offsets.
import io, zipfile
folder = source.parent / 'akaza'
payload = b''.join(part.read_bytes() for part in sorted(folder.glob('part-*.bin')))
assert hashlib.sha256(payload).hexdigest() == (folder / 'sha256').read_text().strip()
with zipfile.ZipFile(io.BytesIO(payload)) as archive:
    fighter = json.loads(archive.read('akaza.json'))
    assert fighter['id'] == 'akaza' and not any(f['id']=='akaza' for f in roster['fighters'])
    for member in archive.namelist():
        if member == 'akaza.json':
            continue
        target = site / member
        assert member.startswith('assets/') and '..' not in target.parts
        target.parent.mkdir(exist_ok=True, parents=True)
        target.write_bytes(archive.read(member))
    for key,action in fighter['actions'].items():
        assert round(sum(t for _,t in action['frames'])*fighter['sourceFPS']) == action['sourceFrameCount'],key
    roster['fighters'].append(fighter)
audit['reviewedAdditions'] = ['akaza']
audit['scope'] = 'Visual timelines and browser combat. Damage, cancel windows and collision fallback are adapted. ActionScript is not emulated.'
# Keep the original atlas coordinates, appending the new layered poses separately.
folder = source.parent / 'arcade'
payload = b''.join(part.read_bytes() for part in sorted(folder.glob('part-*.bin')))
assert hashlib.sha256(payload).hexdigest() == (folder / 'sha256').read_text().strip()
with zipfile.ZipFile(io.BytesIO(payload)) as archive:
    patches = json.loads(archive.read('patch.json'))
    for member in archive.namelist():
        if member == 'patch.json':
            continue
        target = site / member
        assert member.startswith('assets/') and '..' not in target.parts
        target.parent.mkdir(exist_ok=True, parents=True)
        target.write_bytes(archive.read(member))

for patch in patches:
    name = patch['id']
    for key, action in patch['actions'].items():
        assert round(sum(t for _,t in action['frames'])*patch['sourceFPS']) == action['sourceFrameCount'], key
    f = next((f for f in roster['fighters'] if f['id'] == name), None)
    if f is None:
        assert name in ('tanjiro','zoro','kakashi','killua','rukia')
        roster['fighters'].append(patch)
        audit['reviewedAdditions'].append(name)
        continue
    assert patch['sourceFPS'] == f['sourceFPS']
    base = f['bonusStart'] = len(f['rects'])
    f['bonusAtlas'] = patch['atlas']
    f['rects'].extend(patch['rects'])
    sprites = f.setdefault('sprites', [])
    offset = len(sprites)
    sprites.extend(patch['sprites'])
    layers = f.setdefault('layers', [None]*base)
    assert len(layers) == base
    for refs in patch['layers']:
        layers.append([[i+offset,x,y] for i,x,y in refs])
    for key, action in patch['actions'].items():
        prior = f['actions'].get(key, {}).get('frames', [])
        action['frames'] = [[i+base,t] for i,t in action['frames']]
        f['actions'][key] = action
        if name != 'chopper':
            audit['repaired'][name+'.'+key] = [round(sum(t for _,t in prior)*f['sourceFPS']), action['sourceFrameCount']]
            audit['fighterGaps'].get(name, {}).pop(key, None)
            f['review']['knownTimelineGaps'].pop(key, None)
    if name == 'chopper':
        f['actions']['upSuper'] = f['actions']['super']
        f['actions'].pop('attack4', None)
        f['actions'].pop('attack5', None)
        for key in ('super', 'upSuper'):
            f['review']['knownTimelineGaps'][key] = audit['fighterGaps'][name][key] = [113, 433]
# Do not play the same sample several times on a single timeline tick.
for f in roster['fighters']:
    for action in f['actions'].values():
        events = action.get('soundEvents', [])
        action['soundEvents'] = [list(pair) for pair in dict.fromkeys(map(tuple, events))]
    if f['id'] == 'deidara_edo':
        # After tick 31 the owning timeline only has an empty control symbol.
        # The nested ActionScript continuation cannot be executed by the web player.
        a = f['actions']['airSuper']
        i, t = a['frames'].pop()
        assert not f['layers'][i] and round(t * f['sourceFPS']) == 87
        a['sourceFrameCount'] = 31
        audit['repaired']['deidara_edo.airSuper'] = [0,31]
        # Discard the one-tick full-screen splash outside the actor's bounds.
        i = a['frames'][0][0]
        refs = f['layers'][i]
        assert len(refs) == 3
        refs.pop()
        x, y = min(dx for _,dx,_ in refs), min(dy for _,_,dy in refs)
        w = max(dx + f['sprites'][j][2] for j,dx,_ in refs) - x
        h = max(dy + f['sprites'][j][3] for j,_,dy in refs) - y
        f['rects'][i] = [0,0,w,h,x,y]
    if f['id'] == 'crocodile':
        # A transparent end marker cannot be held as the final KO pose.
        seq = f['actions']['lose']['frames']
        assert f['layers'][seq[-1][0]] == []
        last_time = seq.pop()[1]
        seq[-1][1] += last_time
audit['notes'] = [
    'Deidara: airSuper contains 31 visible ticks. Script-only continuation omitted.',
    'Chopper: excluded unrelated fighter poses in attack4-5, after airAttack tick 25 and after super tick 113. DownSuper retains 180 ticks.',
    'Deidara: downSuper retains 234 ticks. Remaining background loop excluded.',
    'Byakuya: neutral super uses the animated upSuper in combat.',
    'New music is an alternate score composed for this web version.',
]
assert all(f['actions']['dash']['frames'] for f in roster['fighters'])
payload = json.dumps(roster, ensure_ascii=False)
(site / 'roster.json').write_text(payload)
(site / 'roster.js').write_text('window.ROSTER='+payload+';\n')
(site / 'conversion-audit.json').write_text(json.dumps(audit, ensure_ascii=False, indent=2))
(site / 'game.js').write_bytes((source / 'game.js').read_bytes())
for filename in ('index.html', 'style.css'):
    (site / filename).write_bytes((source / filename).read_bytes())
