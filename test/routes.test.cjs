const test = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const vm = require('node:vm')

const source = ['crossings','play'].map(name =>
  readFileSync(require.resolve('../src/'+name+'.js'),'utf8')).join('\n')

function game(saved, reduced = false) {
  const node = {setAttribute(){},getContext(){return {}}}
  return vm.runInNewContext(source + `
    ;({crossings,jumpWindow,choices,nextStep,available,stars,finished,start,undo,here,
       hint,jump,moveMoon,step,openSheet,medals,lang,volume,
       get state(){return trip}, get selected(){return selected},
       get scene(){return scene}, get sheet(){return sheet}, get saved(){return localStorage.getItem(saveKey)}})`, {
    document:{querySelector:()=>node}, navigator:{language:'en'}, matchMedia:()=>({matches:reduced}),
    localStorage:{getItem:()=>saved, setItem:(_,v)=>{saved=v}},
    Y:y=>y,moonX:q=>720+571*q,moonY:q=>170+51*q*q,buildScenery(){},foley:{play(){},suspend(){},resume(){}},
    ...Object.fromEntries(['min','max','sin','cos'].map(k=>[k,Math[k]])),
    TAU:Math.PI*2,clamp:(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
  })
}

test('jump windows agree with direct distance at both limits, outside each limit and throughout the sky',()=>{
  const g=game()
  for(const {points} of g.crossings) for(const a of points) for(const b of points){
    const range=g.jumpWindow(a,b)
    const distance=q=>Math.hypot(a[0]+a[2]*q-b[0]-b[2]*q,1.38*(a[1]-b[1]))
    if(range){
      const [lo,hi]=range
      assert.ok(-1<=lo && lo<=hi && hi<=1)
      assert.ok(distance(lo)<=278+1e-9 && distance(hi)<=278+1e-9)
      if(lo>-1) assert.ok(distance(lo-1e-7)>278)
      if(hi<1) assert.ok(distance(hi+1e-7)>278)
    }
    for(let i=-100;i<=100;i++){
      const q=i/100
      assert.equal(!!range && q>=range[0] && q<=range[1], distance(q)<=278)
    }
  }
})

test('every reachable prefix has the right hint or a dead end, and each crossing has one solution',()=>{
  const g=game()
  for(const l of g.crossings){
    function count(path){
      if(path.at(-1)===l.last) return 1
      const exits=[]
      for(const {i,range} of g.choices(l,path,0)){
        assert.ok(!path.includes(i))
        assert.equal(i===l.last,path.length===l.last)
        for(const q of range) assert.ok(g.choices(l,path,q).find(m=>m.i===i).ready)
        if(count(path.concat(i))) exits.push(i)
      }
      assert.equal(g.nextStep(l,path)?.i,exits[0])
      assert.ok(exits.length<=1)
      return exits.length
    }
    assert.equal(count([0]),1,l.en)
  }
})

test('all nine crossings, including backward leaps, stars, ending and reload',()=>{
  const g=game()
  const routes=['12','123','1234','3124','1324','34215','521346','341526','5463127']
  g.start(1)
  assert.equal(g.scene,'title')
  for(const [i,route] of routes.entries()){
    assert.equal(g.available(),i)
    g.start(i)
    const {l}=g.state
    let backward=false
    for(const to of [...route].map(Number)){
      if(g.here()===l.host){
        const [x,,travel]=l.points[l.host]
        g.moveMoon((l.star-x)/travel,true)
        assert.ok(g.state.got)
      }
      g.hint()
      for(let n=0;n<40;n++) g.step(1/60)
      assert.equal(g.selected,to)
      assert.equal(g.state.leap,null)
      const x=j=>l.points[j][0]+l.points[j][2]*g.state.q
      const left=x(to)<x(g.here())
      backward ||= left
      g.jump(to)
      assert.equal(g.state.facing,left?-1:1)
      g.step(1)
      assert.equal(g.here(),to)
    }
    if(i>=5) assert.ok(backward)
    assert.equal(g.stars(),i+1)
    assert.equal(g.finished(),i===8)
    g.step(2)
    if(i<8) assert.equal(g.sheet,'won')
  }
  assert.equal(g.scene,'end')
  const again=game(g.saved)
  assert.ok(again.finished())
  assert.equal(again.stars(),9)
  assert.equal(again.available(),8)
})

test('paused and invalid jumps are inert, undo restores a swept star and a leap in progress',()=>{
  const g=game()
  g.start(0)
  const s=g.state
  g.jump(1);g.jump(2)
  assert.equal(s.log.length,0)
  g.moveMoon(2,true);g.jump(1)
  g.openSheet('menu');g.step(1)
  assert.equal(g.here(),0)
  g.openSheet('');g.step(1)
  assert.ok(!s.got)
  g.moveMoon(-2,true)
  assert.equal(s.q,-1)
  assert.ok(s.got)
  g.jump(2);g.moveMoon(1,true);g.jump(2)
  assert.equal(s.q,-1)
  g.undo()
  assert.equal(g.here(),1)
  assert.ok(s.got && !s.leap)
  g.undo()
  assert.equal(g.here(),0)
  assert.ok(!s.got)
  assert.equal(s.q,1)
})

test('a legal wrong turn can be undone, even at a dead end',()=>{
  const g=game(JSON.stringify({medals:[2,2,2],volume:.35,lang:'zh'}),true)
  g.start(3)
  g.moveMoon(1,true);g.jump(1);g.step(.2)
  g.moveMoon(-1,true);g.jump(2);g.step(.2)
  assert.equal(g.here(),2)
  assert.equal(g.state.moves.length,0)
  g.hint()
  assert.equal(g.state.hint,null)
  g.undo();g.undo();g.hint()
  assert.equal(g.state.hint.i,3)
})

test('a starless finish unlocks the next crossing and never erases an earlier star',()=>{
  for(const previous of [0,2]){
    const g=game(JSON.stringify({medals:[2,2,previous],volume:.35,lang:'zh'}),true)
    g.start(2)
    for(const q of [-1,0,0,.6]){
      g.moveMoon(q,true);g.jump(g.state.ready[0]);g.step(.2)
    }
    assert.ok(g.state.atHome && !g.state.got)
    const again=game(g.saved)
    assert.equal(again.available(),3)
    assert.equal(again.medals[2],previous||1)
    assert.equal(again.lang,'zh')
    assert.equal(again.volume,.35)
  }
})

test('invalid saves fall back to valid settings',()=>{
  assert.equal(game('{').available(),0)
  const g=game('{"medals":[1,2,7],"volume":5,"lang":"?"}')
  assert.equal(g.available(),2)
  assert.equal(g.stars(),1)
  assert.equal(g.volume,.7)
  assert.equal(g.lang,'en')
})
