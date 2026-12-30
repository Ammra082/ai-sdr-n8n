const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const test = require('node:test')
const doc = JSON.parse(fs.readFileSync(fs.readdirSync('.').find(f=>f.endsWith('.json')), 'utf8'))
const nodes = doc.nodes || doc.flow
const destinations = (i, port=0) => doc.connections[nodes[i].name].main[port].map(e=>nodes.findIndex(n=>n.name===e.node))
function execute(i, data, extra={}) {
  const row = { json: data }
  const result = vm.runInNewContext('(function(){\n'+nodes[i].parameters.jsCode+'\n})()',{
    $json:data, $input:{first:()=>row,all:()=>[row]}, ...extra
  },{timeout:1000})
  return JSON.parse(JSON.stringify(result))
}
test('all workflow connections resolve',()=>{
  if (!doc.nodes) return
  assert.equal(doc.active,false)
  const names = new Set(nodes.map(n=>n.name))
  assert.equal(names.size,nodes.length)
  for(const [name,edges] of Object.entries(doc.connections)){
    assert.ok(names.has(name))
    for(const e of edges.main.flat())assert.ok(names.has(e.node))
  }
})
test('loop completion exits, email receipt precedes logging',()=>{
  assert.deepEqual(destinations(4),[])
  assert.deepEqual(destinations(4,1),[5])
  assert.deepEqual(destinations(19),[20])
  assert.deepEqual(destinations(20),[23])
  assert.deepEqual(destinations(20,1),[23])
  assert.deepEqual(destinations(23),[21])
  assert.deepEqual(destinations(19,1),[21])
})
test('acceptance, missing receipt and failure stay distinct',()=>{
  const $=()=>({item:{json:{score:8}}})
  assert.equal(execute(23,{id:"abc"},{$})[0].json.status,'Gmail accepted: abc')
  for(const data of [{},{error:true,id:'abc'}])assert.match(execute(23,data,{$})[0].json.status,/unconfirmed/)
})
test('route scores of six and seven on different branches',()=>{
  const rule=nodes[18].parameters.conditions.conditions[0]
  assert.equal(rule.operator.operation,'gte')
  assert.equal(rule.rightValue,7)
  const $=()=>({first:()=>({json:{}})})
  for(const score of [0,6,7,10,11]){
    const content=JSON.stringify({score, subject:'subject',body:'body'})
    assert.equal(execute(17,{choices:[{message:{content}}]},{$})[0].json.score,score>10?0:score)
  }
})
