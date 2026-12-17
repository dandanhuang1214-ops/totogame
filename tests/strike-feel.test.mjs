import test from 'node:test'
import assert from 'node:assert/strict'
import {bellySilhouette,strikeStyle,strikeVoices} from '../dist/strike-feel.mjs'
import {match,impact} from '../dist/match.mjs'

test('silhouettes and sound are distinct, with no simulation timing knobs',()=>{
 const moves=['jab','belly','hammer']
 assert.deepEqual(moves.map(k=>strikeStyle(k,1).shape),['pop','pulse','sweep'])
 assert.ok(strikeStyle('jab').life<strikeStyle('belly',1).life)
 assert.ok(strikeStyle('belly',1).life<strikeStyle('hammer').life)
 assert.equal(new Set(moves.map(k=>JSON.stringify(strikeVoices(k,1)))).size,3)
 for(const k of [...moves,'echo','relay'])for(const [a,b,d,g,_,delay] of strikeVoices(k,1)){
   assert.ok(a>0&&b>0&&d>0&&g>0&&g<=1&&delay>=0)
 }
 assert.ok(bellySilhouette(.04,1).flat>bellySilhouette(.08,1).flat)
 assert.ok(bellySilhouette(.08,1).wide>bellySilhouette(.04,1).wide)
 assert.equal(bellySilhouette(.39,1).flat,0)
})
test('full force and hit stop remain unchanged by presentation',()=>{
 for(const [kind,power,expected,stop] of [['jab',0,16,.04],['belly',1,33,.07],['hammer',0,31,.07]]){
   const s=match(0,true,20),[a,b]=s.all
   assert.ok(impact(s,a,b,kind,1,power))
   assert.equal(b.size,expected)
   assert.equal(b.stop,stop)
 }
})
