const {test}=require('node:test'),assert=require('node:assert/strict');
const {intersectionCrop,hasOpaquePixel}=require('./sprite-contact.cjs');
const rect=[10,20,80,40,-30,10],actor={x:100,y:200,scale:2,dir:1,foot:50};
test('no intersection, no damage candidate',()=>assert.equal(intersectionCrop(rect,actor,[250,130,260,170]),null));
test('positive facing uses source atlas offsets',()=>assert.deepEqual(intersectionCrop(rect,actor,[80,130,100,150]),[30,25,10,10]));
test('mirrored facing uses the same source pixels',()=>assert.deepEqual(intersectionCrop(rect,{...actor,dir:-1},[100,130,120,150]),[30,25,10,10]));
test('transparent region cannot hit',()=>assert.equal(hasOpaquePixel(new Uint8Array([255,255,255,0,255,0,0,10])),false));
test('opaque source pixel can be considered contact',()=>assert.equal(hasOpaquePixel(new Uint8Array([0,0,0,0,0,0,0,200])),true));
test('edge-only touch does not overlap',()=>assert.equal(intersectionCrop(rect,actor,[200,130,250,170]),null));
