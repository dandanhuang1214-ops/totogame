// Presentation only. The simulation owns hit timing, hurtboxes and knockback.
import {ease} from './match.mjs'

export function bellySilhouette(t,power=0){
 const gather=ease(t/.043)*(1-ease((t-.048)/.029))
 const snap=ease((t-.046)/.034)*(1-ease((t-.10)/.19))
 return {wide:(.07+.09*power)*gather+(.08+.17*power)*snap,
   flat:(.14+.10*power)*gather+(.035+.055*power)*snap}
}

export function strikeStyle(kind,power=0){
 if(kind==='jab')return {shape:'pop',life:.13}
 if(kind==='belly')return {shape:'pulse',life:.19+.07*power}
 if(kind==='hammer')return {shape:'sweep',life:.28}
 return {shape:'classic',life:.24}
}

// Each voice is [start Hz, end Hz, duration, relative gain, waveform, delay].
export function strikeVoices(kind,power=0){
 if(kind==='jab')return [[1080,320,.046,.68,'triangle',0],[355,155,.084,.72,'sine',.006]]
 if(kind==='belly')return [[290,95,.14,.75,'triangle',0],[182,56,.19,.56+.35*power,'sine',0],[520,275,.09,.24,'sine',.031]]
 if(kind==='hammer')return [[192,62,.22,.81,'triangle',0],[632,523,.105,.31,'triangle',.013],[936,654,.20,.24,'sine',.026]]
 return [[205,66,.15,.57,'sine',0],[690,230,.07,.39,'triangle',0]]
}
