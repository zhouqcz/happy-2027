const q=s=>document.querySelector(s),by=id=>q('#'+id),bind=(id,f)=>by(id).onclick=f
const low=matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData||navigator.hardwareConcurrency<=4
const snow=by('snow'),g=snow.getContext('2d'),rand=Math.random,flakes=Array.from({length:low?22:78},()=>[rand(),rand(),rand()+.4]),sparks=[]
function size(){const d=Math.min(devicePixelRatio||1,2.5);snow.width=Math.round(innerWidth*d);snow.height=Math.round(innerHeight*d);g.scale(d,d)}
size();addEventListener('resize',size)
let homeVisible=true,snowFrame=0
function resumeSnow(){if(!snowFrame&&!document.hidden&&(homeVisible||sparks.length))snowFrame=requestAnimationFrame(draw)}
new IntersectionObserver(([e])=>{homeVisible=e.intersectionRatio>=.12;if(!homeVisible)g.clearRect(0,0,innerWidth,innerHeight);resumeSnow()},{threshold:[0,.12]}).observe(by('home'))
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(snowFrame);snowFrame=0}else resumeSnow()})
function burst(){
 for(let n=0;n<(low?2:6);n++)setTimeout(()=>{
 let x=(.14+rand()*.72)*innerWidth,y=(.1+rand()*.5)*innerHeight,c=['#ffd9a7','#ffb8d5','#bad4ff'][n%3]
 for(let j=0;j<55;j++){let a=j*2.4,v=rand()*4+1;sparks.push({x,y,c,u:v*Math.cos(a),v:v*Math.sin(a),life:1})}
 resumeSnow()},n*350)
}
function draw(){
 snowFrame=0;g.clearRect(0,0,innerWidth,innerHeight);g.fillStyle='#fff4dc99'
 if(homeVisible)for(let f of flakes){f[1]=(f[1]+f[2]*.00045)%1;g.fillRect(f[0]*innerWidth,f[1]*innerHeight,f[2],f[2])}
 for(let i=sparks.length-1;i>=0;i--){let p=sparks[i];g.globalAlpha=p.life;g.fillStyle=p.c;g.fillRect(p.x+=p.u,p.y+=p.v,2.4,2.4);p.v+=.04;p.u*=.99;if((p.life-=.012)<=0)sparks.splice(i,1)}
 g.globalAlpha=1;if(!homeVisible&&!sparks.length)g.clearRect(0,0,innerWidth,innerHeight);resumeSnow()
}
draw()
const fmt=z=>new Intl.DateTimeFormat('zh-CN',{timeZone:z,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),jp=fmt('Asia/Tokyo'),cn=fmt('Asia/Shanghai')
let done=false
function tick(){
 const now=new Date(),t=Math.max(0,Math.ceil((new Date(2027,0,1)-now)/1000))
 by('cities').textContent='东京 '+jp.format(now)+'　　 北京 '+cn.format(now)
 by('time').textContent=t?'距新年 '+[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60].map((v,i)=>String(v).padStart(2,'0')+'天时分秒'[i]).join(' '):'新年快乐'
 if(!t&&!done){burst();done=true;q('.orbit h2').textContent='小登，新年快乐'}clock()
}
tick();setInterval(tick,1000)
const audio=q('audio'),sel=q('select'),range=q('input')
let saved=[0,0];try{saved=JSON.parse(localStorage.song||'[0,0]')}catch{}
function song(i,t=0){
 sel.selectedIndex=(i+3)%3
 const src='music/'+(sel.selectedIndex+1)
 audio.src=src+(audio.canPlayType('audio/mp4')?'.m4a':'.mp3')
 audio.onloadedmetadata=()=>{if(t&&t<audio.duration)audio.currentTime=t}
 audio.play().catch(()=>by('play').textContent='▶')
}
audio.ontimeupdate=()=>{if(audio.duration){range.value=1000*audio.currentTime/audio.duration;try{localStorage.song=JSON.stringify([sel.selectedIndex,audio.currentTime])}catch{}}}
range.oninput=()=>{if(audio.duration)audio.currentTime=audio.duration*range.value/1000}
audio.onplaying=()=>by('play').textContent='Ⅱ';audio.onpause=()=>by('play').textContent='▶'
bind('play',()=>audio.paused?audio.play().catch(()=>{}):audio.pause())
bind('prev',()=>song(sel.selectedIndex-1));audio.onended=()=>song(sel.selectedIndex+1);bind('next',audio.onended);sel.onchange=()=>song(sel.selectedIndex)
let all=[],list=[],idx=0,scale=1,x=0,y=0
const dlg=q('dialog'),pic=q('dialog img')
function move(){pic.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'}
function show(i){idx=(i+list.length)%list.length;pic.src=list[idx].src;scale=1;x=y=0;move();if(!dlg.open)dlg.showModal()}
bind('left',()=>show(idx-1));bind('right',()=>show(idx+1));bind('close',()=>dlg.close())
dlg.onkeydown=e=>{if(e.key==='ArrowRight')show(idx+1);if(e.key==='ArrowLeft')show(idx-1)}
let start,dist,base,pinch
const distance=t=>Math.hypot(t[1].clientX-t[0].clientX,t[1].clientY-t[0].clientY)
pic.ontouchstart=e=>{let t=e.touches;pinch=t.length>1;start=[t[0].clientX-x,t[0].clientY-y];if(pinch){dist=distance(t);base=scale}}
pic.ontouchmove=e=>{e.preventDefault();let t=e.touches;if(t.length>1)scale=Math.max(1,Math.min(5,base*distance(t)/dist));else if(!pinch){x=t[0].clientX-start[0];y=t[0].clientY-start[1]}move()}
pic.ontouchend=e=>{if(e.touches.length||scale>1)return;if(!pinch){if(y>85&&y>Math.abs(x))dlg.close();else if(Math.abs(x)>50)show(idx-Math.sign(x))}x=y=0;move()}
function filter(cat,b){
 list=all.filter(p=>cat==='全部'||p.cat===cat);q('#tabs .active')?.classList.remove('active');b.classList.add('active')
 by('grid').replaceChildren(...list.map((p,i)=>{let im=new Image;im.loading='lazy';im.alt=p.cat;im.style.aspectRatio=p.w+'/'+p.h;im.src=p.thumb;im.onclick=()=>show(i);return im}))
}
bind('fire',burst)
bind('start',async()=>{
 song(...saved);burst();by('start').hidden=true;by('fire').hidden=false;q('main').hidden=false;buildCards();by('dome').scrollIntoView({behavior:'smooth'})
 all=await (await fetch('data/photos.json')).json()
 for(let cat of ['全部','我们','她','游戏时光','日常']){let b=document.createElement('button');b.textContent=cat;b.onclick=()=>filter(cat,b);by('tabs').append(b)}
 q('#tabs button').click();sky()
})

function sky(){
 const c=by('stars'),video=q('video'),hint=by('hint'),cam=by('camera')
 let w,h,rot=0,mix=0,target=0,drag=null,visible=false,frame=0,stream,model,token=0,last=0
 const mobile=matchMedia('(max-width:900px),(pointer:coarse)').matches
 const n=low?18:mobile?24:32
 let radius=0,prevTime=0,inView=false
 const cards=Array.from({length:n},(_,i)=>{
 const u=i/n*Math.PI*2,b=(i+.5)/n*2-1
 return {photo:all[Math.floor(i*all.length/n)],angle:i*2.4,b,k:Math.sqrt(1-b*b),hx:Math.sin(u)**3,hy:-(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u))/18,el:null,px:0}
 })
 async function loadCard(card,px){
 card.px=px
 const im=new Image;im.alt='';im.decoding='async';im.draggable=false
 im.src=card.photo.src.replace('/src/','/'+px+'/')
 try{await im.decode()}catch{im.src=card.photo.src;try{await im.decode()}catch{return}}
 if(card.px!==px)return
 if(card.el)card.el.replaceWith(im);else c.append(im)
 interrupt();card.el=im;im.style.width=im.style.height=radius*.42+'px';im.style.visibility='hidden'
 }
 new ResizeObserver(()=>{
 interrupt();w=c.clientWidth;h=c.clientHeight;radius=Math.min(w,h)*.4
 const side=radius*.42
 for(const card of cards){
 const p=card.photo,px=side*devicePixelRatio*Math.max(p.w/p.h,p.h/p.w)>600?800:600
 if(card.el)card.el.style.width=card.el.style.height=side+'px'
 if(card.px!==px)loadCard(card,px)
 }
 }).observe(c)
 let orbitStart=0,auto=false
 const duration=58000
 function interrupt(){
 if(auto){
 rot+=(performance.now()-orbitStart)*Math.PI*2/duration;auto=false
 for(const card of cards){card.anim?.cancel();card.anim=null}
 }
 if(visible&&!frame)frame=requestAnimationFrame(draw)
 }
 function position(p,angle,m){
 const a=p.angle+angle,z=p.k*Math.cos(a),x=radius*(p.k*Math.sin(a)*(1-m)+m*p.hx),y=radius*(p.b*(1-m)+m*p.hy)
 const scale=(.31+.11*z*(1-m)-.08*m)/.42
 return 'translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,'+(z*10).toFixed(2)+'px) translate(-50%,-50%) scale('+scale.toFixed(4)+')'
 }
 function orbit(){
 auto=true
 for(const card of cards){
 if(!card.el)continue
 const transforms=Array.from({length:49},(_,i)=>position(card,rot+Math.PI*2*i/48,0))
 card.anim=card.el.animate({transform:transforms},{duration,iterations:Infinity,easing:'linear'})
 }
 orbitStart=performance.now()
 }
 function shape(v){if(v===target)return;interrupt();target=v;by('shape').textContent=v?'散开星空':'收成心形'}
 bind('shape',()=>shape(1-target))
 c.onpointerdown=e=>{interrupt();drag=[e.clientX,rot];c.setPointerCapture(e.pointerId)}
 c.onpointermove=e=>{if(drag)rot=drag[1]+(e.clientX-drag[0])/95}
 c.onpointerup=e=>{if(drag&&Math.abs(e.clientX-drag[0])<6)shape(1-target);drag=null}
 c.onpointercancel=()=>drag=null
 function draw(t){
 frame=0;if(!visible)return
 frame=requestAnimationFrame(draw)
 if(!w||t-prevTime<15)return
 const dt=Math.min(48,t-prevTime);prevTime=t
 if(!auto){
 if(!drag)rot+=.000108*dt
 mix+=(target-mix)*(1-Math.exp(-dt/295))
 if(Math.abs(mix-target)<.001)mix=target
 for(let i=0;i<n;i++){
 const p=cards[i],im=p.el
 if(!im)continue
 im.style.transform=position(p,rot,mix)
 if(im.style.visibility)im.style.visibility=''
 }
 if(!drag&&!target&&!mix&&cards.every(p=>p.el?.animate))orbit()
 }
 if(!model&&(auto||(!drag&&target&&mix===1))){cancelAnimationFrame(frame);frame=0}
 if(model&&video.readyState>=2&&t-last>120){last=t;try{
 let l=model.detectForVideo(video,t).landmarks[0]
 if(l){const dist=i=>Math.hypot(l[i].x-l[0].x,l[i].y-l[0].y),count=[8,12,16,20].filter(i=>dist(i)>dist(i-2)*1.18).length;if(count>=3)shape(0);if(count===0)shape(1)}
 }catch{stop(true)}}
 }
 function stop(failed=false){
 token++;model?.close();model=null;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;cam.textContent='开启手势';hint.textContent=failed?'摄像头不可用，轻点或拖动星空':'左右拖动星空，轻点切换'
 }
 function sync(){
 visible=inView&&!document.hidden;cancelAnimationFrame(frame);frame=0
 if(visible){prevTime=0;frame=requestAnimationFrame(draw)}else{interrupt();stop()}
 }
 new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()}).observe(c)
 addEventListener('pagehide',()=>{visible=false;cancelAnimationFrame(frame);frame=0;interrupt();stop()})
 addEventListener('pageshow',sync);document.addEventListener('visibilitychange',sync)
 cam.onclick=async()=>{
 if(cam.textContent!=='开启手势')return stop()
 let id=++token;cam.textContent='关闭手势';hint.textContent='正在开启…'
 try{
 let s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:320,height:240},audio:false})
 if(id!==token)return s.getTracks().forEach(t=>t.stop())
 stream=s;video.srcObject=s;await video.play()
 const {FilesetResolver,HandLandmarker}=await import('./vendor/vision_bundle.mjs')
 const files=await FilesetResolver.forVisionTasks(new URL('vendor/wasm',location.href).href)
 if(id!==token)return
 const m=await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'vendor/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands:1})
 if(id!==token)return m.close()
 model=m;if(!frame)frame=requestAnimationFrame(draw);hint.textContent='张开手掌散开，握拳收拢'
 }catch{if(id===token)stop(true)}
 }
}
