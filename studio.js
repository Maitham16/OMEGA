const E=Omega
const $=id=>document.getElementById(id)
const text=(k,v)=>$(k).textContent=v
const fmt=n=>n.toLocaleString('en-US')
const pct=n=>Math.round(n*100)+'%'
const keys=['radio','tools','change','drought']
const names=['Calls','Building','Variation','Drought']
const historyRows=[]
let world,frames,opts,index,id,playing=false,rate=1,last
const island=Island($('stage'),select)
let families=true,messages=true
function run(){
    const seed=Math.max(1,Math.min(99999,Math.floor(+$('seed').value)||1))
    $('seed').value=seed
    opts={seed}
    for(const k of keys)opts[k]=$(k).checked
    world=E.world(opts)
    frames=world.archive()
    const f=frames.at(-1)
    const off=keys.map((k,i)=>opts[k]?'':names[i]).filter(Boolean)
    historyRows.push([seed,off.join(', ')||'None',f.low,f.saved,f.record,f.n])
    id=0
    $('island').click()
    plot()
    go(0)
}
$('apply').onclick=run
$('baseline').onclick=()=>{
    $('seed').value=17
    for(const k of keys)$(k).checked=true
    run()
}
$('extend').onclick=()=>{
    frames.push(...world.archive(10000).slice(1))
    plot()
    go(frames.length-1)
}
function plot(){
    const canvas=$('history')
    canvas.width=1400
    canvas.height=90
    const c=canvas.getContext('2d')
    for(const [key,color] of [['town','#ffc35b'],['n','#f9ffff']]){
        c.strokeStyle=color
        c.lineWidth=4
        c.beginPath()
        frames.forEach((f,j)=>c.lineTo(1400*j/(frames.length-1),85-1.24*f[key]))
        c.stroke()
    }
    $('time').max=frames.length-1
}
function go(n,play=false){
    index=Math.min(frames.length-1,Math.max(0,n))
    playing=play&&index<frames.length-1
    const f=frames[index],g=f.g
    const dry=opts.drought&&g>=50000&&g<50024
    const season=f.winter>.5?'Winter':'Summer'
    text('over','World '+opts.seed+'  /  '+season+(dry?'  /  Drought':''))
    text('generation','Generation '+fmt(g))
    text('alive',f.n)
    text('lines',f.lines)
    text('homes',f.houses)
    text('body','Size '+pct(f.body))
    text('coat','Coat '+pct(f.coat))
    text('date','02   Census at '+fmt(g-g%48))
    text('town',f.town)
    text('active',f.support)
    text('streak',f.streak)
    text('deliveries',fmt(f.ships)+' sent')
    text('helped',fmt(f.saved)+' gaps closed')
    text('play',playing?'Pause':'Play')
    text('stamp',fmt(g))
    $('time').value=index
    select(id)
}
function select(n){
    id=(n+64)%64
    const a=frames[index].land[id].a
    text('detail','Plot '+(id+1)+(a?' · Family '+a.line:' · Empty'))
}
$('previous').onclick=()=>select(id-1)
$('next').onclick=()=>select(id+1)
$('time').oninput=e=>go(+e.target.value)
$('step').onclick=()=>go(index+1)
$('play').onclick=()=>{
    last=performance.now()
    go(index===frames.length-1?0:index,!playing)
}
$('rate').onclick=()=>{
    rate=rate===64?1:rate*4
    text('rate',rate+'×')
}
$('begin').onclick=()=>go(0)
$('winter').onclick=()=>go(31)
$('end').onclick=()=>go(frames.length-1)
function jump(g){
    go(frames.findIndex(f=>f.g===g))
}
$('dry').onclick=()=>jump(49999)
$('low').onclick=()=>jump(frames.at(-1).when||50000)
function find(ok){
    const i=frames.findIndex(f=>f.g%48===0&&ok(f))
    if(i<0)return popup('No match','This run never reached that target.')
    go(i)
}
$('first').onclick=()=>find(f=>f.streak===3)
$('best').onclick=()=>find(f=>f.streak&&f.streak===frames.at(-1).record)
const views=['island','close','map']
for(const k of views)$(k).onclick=()=>{
    island.view(k)
    for(const j of views)$(j).classList.toggle('on',j===k)
}
function lights(){
    $('families').classList.toggle('on',families)
    $('messages').classList.toggle('on',messages)
}
$('families').onclick=()=>{
    families=!families
    lights()
}
$('messages').onclick=()=>{
    messages=!messages
    lights()
}
function popup(title,body){
    go(index)
    text('subject',title)
    $('notes').hidden=!!body
    $('report').innerHTML=body||''
    $('modal').showModal()
}
$('help').onclick=()=>popup('Inside the island')
const fixed=n=>n.toFixed(2)
$('detail').onclick=()=>{
    const f=frames[index],c=f.land[id],a=c.a
    const trait=a?'Family '+a.line+' · Size '+pct(a.size)+' · Coat '+pct(a.coat):
        'No resident'
    const brain=a?a.w.map(fixed).join('  ·  '):'—'
    const from=f.land.find(d=>d.send===id)
    const pair='Plot '+(id+1)+' · Generation '+fmt(f.g)
    const actions=[c.call?'Called':'',c.build?'Built':'',
        from?'Received from '+(from.i+1):'',
        c.send>=0?'Sent to '+(c.send+1):'',
        c.fed?'Gap closed':''].filter(Boolean)
    const did=actions.join(' · ')||'No actions'
    const actor=c.actor?'Family '+c.actor.line+' · Balance '+c.cargo.toFixed(3):'—'
    popup(pair,'<p><b>'+trait+'</b></p><p>Brain weights</p><p>'+brain+
        '</p><p>Last turn · '+actor+'</p><p><b>'+did+
        '</b></p><p>Plants '+fixed(c.plant)+' · Store '+fixed(c.food)+
        ' · Home '+pct(c.hut)+'</p>')
}
$('log').onclick=()=>{
    const f=frames[index]
    const first=f.first?fmt(f.first):'None'
    const fed=f.land.filter(c=>c.actor&&c.cargo>=0).length
    popup('Generation '+fmt(f.g),
        '<p>Covered costs · '+fed+' last turn</p>'+
        '<p>Built here this turn · '+f.jobs+' plots</p>'+
        '<p>Deliveries · '+f.links+' this turn · '+fmt(f.ships)+' so far</p>'+
        '<p>Gaps closed · '+f.aid+' this turn · '+fmt(f.saved)+' so far</p>'+
        '<p>First streak · '+first+'</p><p>Best · '+f.record+' censuses</p>'+
        '<p>Population low during test · '+(f.g>=50000?f.low:'Pending')+'</p>')
}
$('compare').onclick=()=>{
    const cells=(row,k)=>'<tr>'+row.map(v=>'<'+k+'>'+v+'</'+k+'>').join('')+'</tr>'
    const head=['World','Off','Low','Gaps closed','Best','End']
    popup('First 100,000 generations','<table>'+cells(head,'th')+
        historyRows.map(a=>cells(a,'td')).join('')+'</table>')
}
$('csv').onclick=()=>{
    const columns=Object.keys(frames[0]).filter(k=>k!=='land')
    const rows=[['seed',...keys,...columns].join()]
    for(const f of frames)rows.push([opts.seed,...keys.map(k=>+opts[k]),
        ...columns.map(k=>f[k])].join())
    const a=document.createElement('a')
    a.download='omega-'+opts.seed+'.csv'
    a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function frame(now){
    if(playing&&now-last>=125){
        go(index+rate,true)
        last=now
    }
    island.draw(frames[index],now/1000,id,families,messages)
    requestAnimationFrame(frame)
}
lights()
run()
requestAnimationFrame(frame)
