import assert from 'node:assert/strict'
import test from 'node:test'
import { catalogCards } from '../src/features/cultivations/selectors.ts'

test('empty catalog has no cards', () => {
  assert.deepEqual(catalogCards([], []), [])
})

test('group by UUID, preserve order and list each activity once', () => {
  const crops = ['oak','Oak',' oak ','__proto__'].map((name,i)=>({id:String(i),name}))
  const sessions = [
    { cultivationId:'0', activities:[{name:'A'},{name:'B'}] },
    { cultivationId:'1', activities:[{name:'A'}] },
    { cultivationId:'0', activities:[{name:'A'}] },
    { cultivationId:'3', activities:[{name:'<&>'}] },
  ]
  assert.deepEqual(catalogCards(crops,sessions),[
    {id:'0',name:'oak',count:2,activities:['A','B']},
    {id:'1',name:'Oak',count:1,activities:['A']},
    {id:'2',name:' oak ',count:0,activities:[]},
    {id:'3',name:'__proto__',count:1,activities:['<&>']},
  ])
})
