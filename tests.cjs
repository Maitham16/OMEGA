const test=require('node:test')
const assert=require('node:assert/strict')
const E=require('./world.js')
const values=E.world().archive()
const at=n=>values.find(v=>v.g===n)
test('The shoreline has no wrap-around neighbors',()=>{
    assert.deepEqual(E.near[0],[8,1])
    assert.deepEqual(E.near[63],[55,62])
    for(const [i,r] of E.near.entries()){
        for(const j of r)assert.ok(E.near[j].includes(i))
        assert.ok(!r.includes(i))
        assert.equal(r.length,new Set(r).size)
    }
})
test('Each founder has two traits and ten weights',()=>{
    assert.equal(at(0).lines,64)
    assert.equal(at(0).n,64)
    assert.equal(at(0).houses,0)
    assert.equal(at(0).aid,0)
    for(const {a} of at(0).land){
        assert.ok(a.size>=0&&a.size<=1&&a.coat>=0&&a.coat<=1)
        assert.equal(a.w.length,10)
    }
})
test('First delivery that closes a gap goes from plot 31 to 32',()=>{
    const f=at(1)
    assert.equal(f.ships,17)
    assert.equal(f.saved,1)
    assert.equal(f.land[30].send,31)
    assert.equal(f.land[31].fed,true)
    assert.ok(f.land[31].cargo>=0&&f.land[31].cargo<.16)
})
test('Saved actions refer to the outgoing residents and each receiver gets at most one gift',()=>{
    for(const f of values.slice(1,145)){
        const links=f.land.filter(c=>c.send>=0)
        assert.equal(new Set(links.map(c=>c.send)).size,links.length)
        for(const c of links){
            assert.ok(E.near[c.i].includes(c.send))
            assert.ok(f.land[c.send].call&&f.land[c.send].got)
        }
        f.land.forEach((c,i)=>assert.deepEqual(c.actor,at(f.g-1).land[i].a))
    }
})
test('The first three censuses can distinguish buildings and aid',()=>{
    assert.deepEqual([48,96,144].map(g=>[at(g).town,at(g).support,at(g).streak]),
        [[46,6,1],[64,2,0],[63,0,0]])
    assert.equal(at(144).lines,1)
})
test('Streaks follow connected district size and recent maintenance and aid',()=>{
    let streak=0,record=0
    for(const f of values.filter(f=>f.g%48===0)){
        streak=f.town>=12&&f.support>=3?streak+1:0
        record=Math.max(streak,record)
        assert.equal(f.streak,streak)
        assert.equal(f.record,record)
        assert.ok(f.town<=f.n&&f.town<=f.houses&&f.support<=f.town)
    }
    assert.equal(at(6576).first,6576)
    assert.equal(at(34416).record,9)
})
test('No calls means no deliveries and no calls from empty plots',()=>{
    const frames=E.world({radio:false}).archive(720)
    assert.equal(frames.at(-1).ships,0)
    assert.equal(frames.at(-1).saved,0)
    for(const f of frames)assert.ok(f.land.every(c=>!c.call))
})
test('Without tools there is no construction or storage',()=>{
    for(const f of E.world({tools:false}).archive(720)){
        assert.equal(f.houses,0)
        assert.equal(f.built,0)
        assert.equal(f.town,0)
        assert.ok(f.land.every(c=>!c.food))
    }
})
test('When variation is off every trait matches its founder',()=>{
    for(const f of E.world({change:false}).archive(720)){
        for(const {a} of f.land)if(a)assert.deepEqual(a,at(0).land[a.line-1].a)
    }
})
test('The intervention leaves earlier history intact',()=>{
    const f=E.world({drought:false}).archive(50024)
    assert.deepEqual(f.find(x=>x.g===49999),at(49999))
    assert.notEqual(f.find(x=>x.g===50004).n,at(50004).n)
    assert.equal(at(50004).n,27)
})
test('Every saved plot is bounded and the history spans all 100,000 turns',()=>{
    assert.equal(values.length,2289)
    assert.equal(values.at(-1).g,E.end)
    assert.equal(values.at(-1).saved,1389)
    for(const f of values){
        for(const c of f.land){
            assert.ok(c.plant>=0&&c.plant<=1.8)
            assert.ok(c.food>=0&&c.food<=c.hut*1.35)
            assert.ok(c.hut>=0&&c.hut<=1)
        }
    }
})
test('A second archive continues the same world and leaves the earlier snapshot alone',()=>{
    const world=E.world()
    const first=world.archive(48)
    const second=world.archive(96)
    assert.deepEqual(first.at(-1),at(48))
    assert.deepEqual(second.at(-1),at(144))
})
test('The first cold turn can eliminate a whole island without construction',()=>{
    const a=E.world({seed:1,tools:false}).archive(48)
    assert.equal(a[31].n,64)
    assert.ok(a[32].land.every(c=>c.actor&&c.cargo<0))
    assert.equal(a[32].n,0)
    assert.equal(a[48].n,0)
    const b=E.world({seed:1}).archive(32)
    assert.equal(b[31].houses,50)
    assert.equal(b[32].n,59)
})
