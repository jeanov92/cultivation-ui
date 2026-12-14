import assert from 'node:assert/strict'
import test from 'node:test'
import { buildInput } from '../src/features/sessions/edit.ts'
import { envelope, choices } from '../src/features/data/exchange.ts'
import { catalogCards } from '../src/features/cultivations/selectors.ts'
import { sessionShortcuts } from '../src/features/sessions/shortcuts.ts'

test('editing a partial session preserves extensions, notes, zero and unknown dates',()=>{
  const original = {id:'id',version:2,activities:[{name:'Test',attributes:{extra:true}}],journal:{reflection:'A'},
    notes:'',totalMinutes:20,meta:{source:'test',quality:{'/totalMinutes':'exact'}},minuteSources:{totalMinutes:'timer'}}
  const form = new FormData()
  form.set('cultivationId','a')
  form.set('source','test')
  form.set('breakMinutes','0')
  form.set('totalMinutes','15')
  const result = JSON.parse(JSON.stringify(buildInput(form,original.activities,original)))
  assert.deepEqual(result,{cultivationId:'a',activities:original.activities,journal:original.journal,
    notes:'',totalMinutes:15,breakMinutes:0,meta:{source:'test'}})
})
test('import preserves duplicate keys for strict server validation and requires a review to replace a local record',()=>{
  const body = envelope('{"name":"first","name":"second"}',{},false)
  assert.match(body,/"name":"first","name":"second"/)
  assert.deepEqual(choices({code:'RETIRED_ID'}).map(c=>c[0]),['skip'])
  assert.deepEqual(choices({code:'LOCAL_DIFFERENCE'}).map(c=>c[0]),['keepLocal','acceptChanges'])
  assert.throws(()=>envelope('not JSON',{},false))
})
test('crops with identical names retain separate histories, shortcuts and empty cards',()=>{
  const crops = [{id:'a',name:'A'},{id:'b',name:'A'}]
  const cards = catalogCards(crops,[{cultivationId:'a',activities:[{name:'B'}]}])
  assert.deepEqual(cards.map(c=>c.count),[1,0])
  assert.equal(sessionShortcuts(crops.map(c=>({id:c.id,cultivation:c.name,cultivationId:c.id,activity:'B'}))).length,2)
})
test('editing a journal preserves untouched fields and clears stale quality',()=>{
  const form = new FormData()
  form.set('journal/reflection','New')
  const input = buildInput(form,[], {meta:{source:'manual',quality:{'/journal/reflection':'exact'}},
    journal:{reflection:'Old',learnings:'Keep'}})
  assert.deepEqual(input.journal,{reflection:'New',learnings:'Keep'})
  assert.equal(input.meta.quality,undefined)
})
