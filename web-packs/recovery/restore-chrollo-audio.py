"""Restore verified native StartSound events without altering the animation."""
import base64, hashlib, json, pathlib, sys, zlib

root = pathlib.Path(sys.argv[1])
source = pathlib.Path(__file__).parent
data = zlib.decompress(base64.b64decode((source / 'chrollo-sound-661.zlib.b64').read_text().strip(), validate=True))
assert len(data) == 5304
assert hashlib.sha256(data).hexdigest() == '39668d11652f0a12928583ce9f3af7e5bb2b0d9058073fb9c002a7a1cecfc2f6'
asset = 'assets/recovered-audio/chrollo-661.mp3'
(root / asset).parent.mkdir(parents=True, exist_ok=True)
(root / asset).write_bytes(data)
roster = json.loads((root / 'roster.json').read_text())
fighter = next(f for f in roster['fighters'] if f['id'] == 'chrollo')
action = fighter['actions']['downSuper']
assert fighter['sourceFPS'] == 30
assert action['sourceFrameCount'] == 303
assert round(sum(d for _, d in action['frames']) * 30) == 303
# DefineSprite 1648, label 超必杀 starts at SWF frame 1292 (one-based).
# Original StartSound tags: frames 1534, 1565, 1592, sound 661, SOUNDINFO flags 0.
indices = [242, 273, 300]
events = action.setdefault('soundEvents', [])
for index in indices:
    event = [index / 30, asset]
    assert not any(abs(t-event[0]) < 1e-7 and p != asset for t,p in events), ('unexpected sound event at recovered frame', index)
    if event not in events:
        events.append(event)
events.sort(key=lambda e: e[0])
review = fighter['review']
assert review['knownAudioGaps']['downSuper'] == indices or review['knownAudioGaps']['downSuper'] == []
review['knownAudioGaps'].pop('downSuper')
review['recoveredSoundEvents'] = {'downSuper': {'sourceSymbol': 1648, 'sourceSound': 661, 'frameIndices': indices, 'sourceFPS': 30}}
(root / 'roster.json').write_text(json.dumps(roster, ensure_ascii=False), encoding='utf8')
(root / 'roster.js').write_text('window.ROSTER='+json.dumps(roster, ensure_ascii=False)+';\n', encoding='utf8')
audit = json.loads((root / 'conversion-audit.json').read_text())
audit.setdefault('recoveredSoundEvents', {})['chrollo.downSuper'] = {'indices': indices, 'sourceSymbol': 1648, 'sourceSound': 661, 'sha256': hashlib.sha256(data).hexdigest()}
(root / 'conversion-audit.json').write_text(json.dumps(audit, ensure_ascii=False, indent=2), encoding='utf8')
print('Recovered original Chrollo StartSound events at 242, 273, 300; ActionScript remains unverified.')
