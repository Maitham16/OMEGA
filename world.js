const Omega=(()=>{
    const side=8,N=side*side,end=100000
    const list=f=>Array.from({length:N},(_,i)=>f(i))
    const near=list(i=>[i+side,i-side,i%side?i-1:-1,
        i%side<side-1?i+1:-1].filter(j=>j>=0&&j<N))
    const clamp=(n,m=1)=>Math.min(m,Math.max(0,n))
    function world({seed=17,radio=true,tools=true,change=true,drought=true}={}){
        let s=seed|0,g=0
        function roll(){
            s=(Math.imul(s,1664525)+1013904223)|0
            return (s>>>0)/4294967296
        }
        let weather=seed+127
        function rain(){
            weather=(Math.imul(weather,22695477)+1)|0
            return (weather>>>0)/4294967296
        }
        function citizen(i){
            const w=Array.from({length:10},()=>roll()*4-2)
            return {line:i+1,size:roll(),coat:roll(),w}
        }
        const land=list(i=>({
            i,a:citizen(i),plant:1,hut:0,food:0,cargo:0
        }))
        function child(p){
            if(!change||roll()>.18)return p
            const a={...p},j=Math.floor(roll()*12)
            const d=roll()-.5
            if(j===0)a.size=clamp(a.size+d*.42)
            else if(j===1)a.coat=clamp(a.coat+d*.42)
            else{
                a.w=p.w.slice()
                a.w[j-2]=clamp(a.w[j-2]+d+3,6)-3
            }
            return a
        }
        let winter=0,ships=0,saved=0,built=0
        function grow(c){
            const a=c.a
            c.actor=a
            const dry=drought&&g>=50000&&g<50024
            const sun=rain()*(dry ? .72 : 1)
            c.hut=Math.max(0,c.hut-.031)
            c.food=Math.min(c.food*.9,c.hut*1.35)
            c.plant=clamp(c.plant+.26+sun*1.14-winter*.27,1.8)
            c.send=-1
            c.call=c.build=c.got=c.fed=false
            c.cargo=0
            if(!a)return
            const take=Math.min(c.plant,.54+.73*a.size)
            c.plant-=take
            const cost=.46+a.size*.22+a.coat*.12+
                winter*(.14+.26*(1-a.coat))
            c.cargo=take-cost+.083*c.hut
            const use=Math.min(c.food,Math.max(0,-c.cargo))
            c.food-=use
            c.cargo+=use
            const w=a.w
            c.mind=Math.tanh(w[0]+w[1]*c.cargo+w[2]*winter+w[3]*c.food)
            c.call=radio&&w[4]+w[5]*c.mind>0
        }
        function work(c){
            if(!c.a)return
            const w=c.a.w
            if(tools&&c.cargo>=.09&&c.hut<.9&&w[6]+w[7]*c.mind>0){
                c.cargo-=.09
                c.hut=clamp(c.hut+.34)
                c.build=true
                c.repair=g
                built++
            }
            if(c.cargo>=.16&&w[8]+w[9]*c.mind>0){
                const calls=near[c.i]
                const k=(g+c.i)%calls.length
                for(let t=0;t<calls.length;t++){
                    const d=land[calls[(k+t)%calls.length]]
                    if(!d.call||d.got)continue
                    c.send=d.i
                    c.cargo-=.16
                    d.got=true
                    ships++
                    break
                }
            }
        }
        function settle(c){
            if(!c.a)return
            c.fed=c.got&&c.cargo<0&&c.cargo>=-.16
            if(c.fed){
                saved++
                c.help=g
            }
            if(c.got)c.cargo+=.16
            c.food=Math.min(c.hut*1.35,c.food+Math.max(0,c.cargo)*.83)
        }
        function inherit(c){
            if(c.a&&c.cargo>=0&&roll()>.025)return child(c.a)
            let best=0,parent=null
            for(const i of near[c.i]){
                const d=land[i]
                if(!d.a||d.cargo<=0)continue
                const score=roll()*d.cargo
                if(score>best){
                    best=score
                    parent=d.a
                }
            }
            return parent?child(parent):null
        }
        let town=0,support=0,streak=0,record=0,first=0
        function census(){
            town=support=0
            const seen=new Set()
            for(const start of land){
                if(seen.has(start)||!start.a||start.hut<=.35)continue
                const q=[start]
                seen.add(start)
                let active=0
                for(const c of q){
                    if(c.help>g-48&&c.repair>g-48)active++
                    for(const j of near[c.i]){
                        const d=land[j]
                        if(d.a&&d.hut>.35&&!seen.has(d)){
                            seen.add(d)
                            q.push(d)
                        }
                    }
                }
                if(q.length>town){
                    town=q.length
                    support=active
                }
            }
            streak=town>=12&&support>=3?streak+1:0
            record=Math.max(streak,record)
            if(!first&&streak>=3)first=g
        }
        let low=N,when=0
        function step(){
            g++
            winter=(g%48>=32) ? .87 : .08
            for(const c of land)grow(c)
            for(const c of land)work(c)
            for(const c of land)settle(c)
            for(const c of land)c.next=inherit(c)
            for(const c of land)c.a=c.next
            if(g>=50000&&g<50024){
                const n=land.filter(c=>c.a).length
                if(n<low){
                    low=n
                    when=g
                }
            }
            if(g%48===0)census()
        }
        function frame(){
            const alive=land.filter(c=>c.a)
            const sum=f=>land.reduce((s,c)=>s+Number(f(c)),0)
            return {g,winter,n:alive.length,lines:new Set(alive.map(c=>c.a.line)).size,
                houses:sum(c=>c.hut>.35),links:sum(c=>c.send>=0),
                aid:sum(c=>!!c.fed),jobs:sum(c=>!!c.build),
                ships,built,saved,low,when,town,support,streak,record,first,
                body:sum(c=>c.a?.size||0)/(alive.length||1),
                coat:sum(c=>c.a?.coat||0)/(alive.length||1),
                land:land.map(c=>({...c}))}
        }
        function archive(n=end){
            const log=[frame()]
            for(let i=0;i<n;i++){
                step()
                if(g<=144||!(g%48)||Math.abs(g-50000)<=32||i===n-1)
                    log.push(frame())
            }
            return log
        }
        return {step,frame,archive}
    }
    return {world,side,near,end}
})()
if(typeof module!=='undefined')module.exports=Omega
