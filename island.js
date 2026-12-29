function Island(canvas,select){
    const T=THREE,E=Omega
    const scene=new T.Scene()
    const cam=new T.PerspectiveCamera(36,1,.05,160)
    const gl=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
    gl.setPixelRatio(Math.min(2,devicePixelRatio))
    scene.background=new T.Color(0x102e49)
    scene.fog=new T.Fog(0x102e49,43,86)
    const sky=new T.HemisphereLight(0xebfcff,0xa7b0db,1.77)
    const sun=new T.DirectionalLight(0xffe6b0,2.1)
    sun.position.set(-5,9,3)
    scene.add(sky,sun)
    const temp=new T.Object3D(),color=new T.Color()
    const matte=new T.MeshStandardMaterial({roughness:.8,flatShading:true})
    const bright=new T.MeshBasicMaterial()
    const groups=[]
    function part(shape,count,m=matte){
        const g=new T.InstancedMesh(shape,m,count)
        g.frustumCulled=false
        groups.push(g)
        scene.add(g)
        return g
    }
    const block=part(new T.BoxGeometry(),1800)
    const sphere=part(new T.SphereGeometry(1,16,10),860)
    const leaf=part(new T.IcosahedronGeometry(1,0),750)
    const dot=part(new T.SphereGeometry(1,10,7),1660,bright)
    const ring=part(new T.TorusGeometry(1,.044,6,36),175,bright)
    const cone=part(new T.ConeGeometry(1,1,6),200)
    const sea=part(new T.BoxGeometry(),410,bright)
    const shade=part(new T.SphereGeometry(1,16,6),200,
        new T.MeshBasicMaterial({color:0x151b26,transparent:true,opacity:.32}))
    function put(group,c,x,y,z,w,h=w,d=w,r=0,a=0,b=0){
        temp.position.set(x,y,z)
        temp.scale.set(w,h,d)
        temp.rotation.set(r,a,b)
        temp.updateMatrix()
        group.setColorAt(group.count,color.set(c))
        group.setMatrixAt(group.count++,temp.matrix)
    }
    function place(i){
        const x=i%8-3.5,z=Math.floor(i/8)-3.5
        const y=.62-.021*(x*x+z*z)+.115*Math.sin(7*i)
        return [x*1.94,y,z*1.94]
    }
    const water=0x164264
    function ocean(t){
        put(sea,water,0,-1.34,0,124,.2,124)
        put(sea,0x227e8d,0,-1.23,0,16.33,.038,16.33)
        for(let i=0;i<388;i++){
            const x=17*Math.cos(21*i)
            const z=16*Math.sin(78*i)
            if(Math.abs(x)<8&&Math.abs(z)<8)continue
            put(sea,i%4?0x26597b:0x3784a4,x+.32*Math.sin(i+t),
                -1.222,z,.45+.37*Math.sin(t+i),.018,.055)
        }
    }
    function ground(c,x,y,z,frost){
        if(c.a)put(shade,0xffffff,x+.47,y+.014,z+.369,.35,.01,.28)
        const green=c.plant>.72?0x699e57:c.plant>.24?0x6a9755:0x928456
        put(block,0x423e55,x,y-1.42,z,1.92,2.42,1.92)
        put(block,0x945943,x,y-.27,z,1.92,.34,1.92)
        put(block,frost?0xb7dbe0:green,x,y-.088,z,1.93,.176,1.93)
        const h=.14+c.plant*.36
        put(shade,0xffffff,x+.65,y+.012,z-.55,.336,.01,.21)
        for(let k=0;k<3;k++){
            const a=x+.38+k*.2,b=z-.6+.12*(k%2)
            put(block,0x653f33,a,y+h*.38,b,.07,h*.74,.07)
            put(leaf,frost?0x65b3b0:k===1?0x90d44a:0x308269,
                a,y+h*.77,b,.13+h*.08,h*.56,.18)
        }
    }
    function home(c,x,y,z){
        if(!c.hut)return
        put(shade,0xffffff,x+.1,y+.013,z,.66,.01,.59)
        const h=c.hut*.73
        put(block,0xd18c52,x,y+h/2,z,.79,h,.72)
        put(block,0x724537,x,y+h*.33,z+.369,.205,h*.66,.038)
        if(c.hut<=.35)return
        put(cone,0xb34345,x,y+h+.206,z,.7,.53,.69,0,.52)
        for(const a of [-1,1])put(dot,0xffdb72,
            x+a*.243,y+h*.59,z+.37,.071,.061,.019)
        for(let j=0;j<Math.ceil(c.food*4);j++)
            put(block,0xf6b535,x-.272,y+.05+j*.09,z+.53,.24,.086,.2)
        if(c.build)put(dot,0xffd567,x,y+h+.52,z,.078)
    }
    function creature(a,x,y,z,t,families){
        const s=.74+.48*a.size
        const k=.242+.087*a.coat
        color.setHSL(families?(a.line*.618)%1:.105+a.coat*.43,.78,.62)
        const paint=color.getHex()
        put(sphere,paint,x,y,z,k*s,k*s,.248*s)
        for(const d of [-1,1]){
            put(sphere,0x372c43,x+d*.135*s,y-k*s,z+.07*s,
                .084*s,.087*s,.12*s)
            put(sphere,paint,x+d*.155*s,y+k*s*.92,z,
                .086*s,(.11+.09*a.coat)*s,.076*s,0,0,-d*.32)
            const h=Math.sin(t*2+a.line+x+z)>.986 ? .012 : .087
            put(dot,0xf7ffff,x+d*.114*s,y+.04*s,z+.224*s,
                .076*s,h*s,.043*s)
            put(dot,0x132442,x+d*.114*s,y+.042*s,z+.259*s,
                .039*s,h*s*.63,.019*s)
        }
    }
    function news(c,x,y,z,t){
        if(c.call){
            const r=.16+.3*(t%1)
            put(ring,0x46efff,x,y+.77+t%1,z,r,r,r,1.57)
        }
        if(c.fed)put(ring,0xffdc56,x,y+.025,z,.54,.54,.54,1.57)
        if(!(c.send>=0))return
        const [u,v,w]=place(c.send)
        for(let j=0;j<=12;j++){
            const p=j===12?t%1:j/12
            const a=x+(u+.43-x)*p,b=z+(w+.36-z)*p
            put(dot,j===12?0xffdd37:0xfff2ae,a,
                y+(v-y)*p+.54+2.9*p*(1-p),b,j===12?.112:.042)
        }
    }
    let mode,pose,drag
    function view(k){
        mode=k
        pose={island:[.41,.63,32.2],map:[0,1.55,28],
            close:[.23,.59,4.35]}[k].slice()
    }
    view('island')
    const ray=new T.Raycaster()
    const up=new T.Vector3(0,1,0)
    function pick(e){
        const r=canvas.getBoundingClientRect()
        const x=(e.clientX-r.left)/r.width*2-1
        const y=1-(e.clientY-r.top)/r.height*2
        ray.setFromCamera({x,y},cam)
        const p=new T.Vector3()
        let best=Infinity,found
        for(let i=0;i<64;i++){
            const [a,h,b]=place(i)
            if(!ray.ray.intersectPlane(new T.Plane(up,-h),p))continue
            if(Math.abs(p.x-a)>.97||Math.abs(p.z-b)>.97)continue
            const d=p.distanceTo(cam.position)
            if(d<best){best=d;found=i}
        }
        if(found!==undefined)select(found)
    }
    function draw(f,t,id,families,messages){
        const frost=f.winter>.5
        sun.intensity=frost?1.32:2.1
        sky.intensity=frost?2.16:1.77
        for(const g of groups)g.count=0
        ocean(t)
        for(const c of f.land){
            const [x,y,z]=place(c.i)
            ground(c,x,y,z,frost)
            home(c,x-.39,y,z-.29)
            const a=x+.43,b=z+.36
            if(c.a)creature(c.a,a,y+.35+.034*Math.sin(t*3+c.i),b,t,families)
            if(messages)news(c,a,y,b,t)
            if(c.i===id)put(ring,0xffffff,x,y+.016,z,.936,.936,.936,1.57)
        }
        for(const g of groups)if(g.count){
            g.instanceMatrix.needsUpdate=true
            g.instanceColor.needsUpdate=true
        }
        const w=canvas.clientWidth,h=canvas.clientHeight,r=gl.getPixelRatio()
        if(!w||!h)return
        if(Math.abs(canvas.width-w*r)>1||Math.abs(canvas.height-h*r)>1)
            gl.setSize(w,h,false)
        cam.aspect=w/h
        cam.updateProjectionMatrix()
        const [u,v,d]=pose
        const dist=d*Math.max(1,1.22/cam.aspect)
        scene.fog.near=dist+8
        scene.fog.far=dist+38
        const [x,y,z]=mode==='close'?place(id):[0,0,0]
        const a=dist*Math.cos(v)
        cam.position.set(x+a*Math.sin(u),y+dist*Math.sin(v)+.37,z+a*Math.cos(u))
        cam.lookAt(x,y+.37,z)
        gl.render(scene,cam)
    }
    canvas.onpointerdown=e=>{
        canvas.setPointerCapture(e.pointerId)
        drag={x:e.clientX,y:e.clientY,a:pose[0],b:pose[1]}
    }
    canvas.onpointermove=e=>{
        if(!drag)return
        pose[0]=drag.a-(e.clientX-drag.x)*.007
        pose[1]=Math.min(1.56,Math.max(.06,drag.b+(e.clientY-drag.y)*.006))
    }
    canvas.onpointerup=e=>{
        if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)pick(e)
        drag=null
    }
    canvas.onpointercancel=()=>drag=null
    canvas.onwheel=e=>{
        e.preventDefault()
        pose[2]=Math.min(60,Math.max(3,pose[2]*Math.exp(e.deltaY*.001)))
    }
    return {view,draw}
}
