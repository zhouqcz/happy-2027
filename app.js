const q=s=>document.querySelector(s),by=id=>q('#'+id),bind=(id,f)=>by(id).onclick=f
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const low=reduce||navigator.connection?.saveData||navigator.hardwareConcurrency<=4
const snow=by('snow'),g=snow.getContext('2d'),rand=Math.random,TAU=2*Math.PI
const sparks=[],stars=Array.from({length:low?58:135},(_,i)=>[rand(),rand(),i%3,rand()*TAU])
let width,height,visible=true,frame=0,last=0,meteor=0,meteorX=0,serial=0
function size(){if(innerWidth===width&&Math.abs(innerHeight-height)<=100)return;width=innerWidth;height=innerHeight;const d=Math.min(devicePixelRatio||1,2);snow.width=Math.round(width*d);snow.height=Math.round(height*d);g.setTransform(d,0,0,d,0,0)}
size();addEventListener('resize',size)
function resume(){if(!frame&&!document.hidden&&(visible||sparks.length))frame=requestAnimationFrame(draw)}
new IntersectionObserver(([e])=>{visible=e.intersectionRatio>.1;if(!visible&&!sparks.length)g.clearRect(0,0,width,height);resume()},{threshold:[0,.11]}).observe(by('home'))
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else resume()})
const digits=['111101001010111','111101101101111','111101001010111','111001010010010'].map((s,i)=>i===0||i===2?'111001111100111':s)
function explode(x,y,kind=serial++%4){
 if(document.hidden)return
 chime('star')
 const color=['#ffe2a6','#f9a9ca','#b2d7ff','#fff1ce'][serial%4],n=reduce?14:low?48:82
 function spark(u,v,secondary=false){if(sparks.length<(low?165:330))sparks.push({x,y,u,v,color,life:1,secondary})}
 if(kind===3){let k=Math.min(width/430,1.5);for(let j=0;j<4;j++)for(let i=0;i<15;i++)if(digits[j][i]==='1')spark((j*4+i%3-7)*.48*k,(Math.floor(i/3)-2)*.54*k-1)}
 else for(let i=0;i<n;i++){
 let a=i*TAU/n,s=kind===0?2+rand()*3:4.5
 if(kind===1)spark(4*Math.sin(a)**3,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/4-.6)
 else spark(s*Math.cos(a),s*Math.sin(a)-.9,kind===2&&i%14===0)
 }
 resume()
}
const pendingBursts=new Set()
function cancelBursts(){g.clearRect(0,0,width,height);for(const id of pendingBursts)clearTimeout(id);pendingBursts.clear();sparks.length=0;cancelAnimationFrame(frame);frame=0}
addEventListener('pagehide',cancelBursts)
addEventListener('pageshow',resume)
const pauseMotion=v=>document.documentElement.classList.toggle('paused',v)
document.addEventListener('visibilitychange',()=>pauseMotion(document.hidden))
addEventListener('pagehide',()=>pauseMotion(true))
addEventListener('pageshow',()=>pauseMotion(document.hidden))
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelBursts()})
function burst(count=8){if(pendingBursts.size||document.hidden)return;for(let i=0;i<count;i++){const timer=setTimeout(()=>{pendingBursts.delete(timer);explode((i%4===3?.5:.22+rand()*.56)*width,(.15+rand()*.44)*height,i%4)},i*470);pendingBursts.add(timer)}}
by('home').addEventListener('click',e=>{if(!e.target.closest('button'))explode(e.clientX,e.clientY)})
function draw(t){
 frame=0;if(!visible&&!sparks.length){g.clearRect(0,0,width,height);return}
 if(t-last<(sparks.length?14:32)){resume();return}
 const dt=Math.min(2.5,(t-last)/16.67);last=t;g.clearRect(0,0,width,height)
 if(visible){
 g.fillStyle='#fff0d8'
 for(const [x,y,z,a] of stars){g.globalAlpha=.5+.4*Math.sin(t*.0015+a);let r=.65+.51*z;g.fillRect((x*width+Math.sin(t*.00028+a)*(z+1)*4),y*height-scrollY*z*.14,r,r)}
 if(!reduce&&t>meteor+6300){meteor=t;meteorX=width*(.55+.43*rand())}
 const u=(t-meteor)/850;if(u<1&&meteor){g.strokeStyle='#ffe5bf';for(let i=0;i<13;i++){g.globalAlpha=(1-i/13)*Math.sin(u*Math.PI);g.beginPath();g.moveTo(meteorX-u*220+i*5,u*150+48-i*3);g.lineTo(meteorX-u*220+i*5+5,u*150+45-i*3);g.stroke()}}
 }
 for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];g.strokeStyle=p.color;g.globalAlpha=p.life*.55;g.beginPath();g.moveTo(p.x-p.u*2,p.y-p.v*2);p.x+=p.u*dt;p.y+=p.v*dt;g.lineTo(p.x,p.y);g.stroke();g.fillStyle=p.color;g.globalAlpha=p.life;g.fillRect(p.x,p.y,2,2);p.v+=.043*dt;p.u*=1-.016*dt;p.v*=1-.013*dt;p.life-=.012*dt
 if(p.secondary&&p.life<.56){p.secondary=false;for(let j=0;j<7&&sparks.length<(low?165:330);j++)sparks.push({...p,u:Math.cos(j*TAU/7)*1.6,v:Math.sin(j*TAU/7)*1.6})}
 if(p.life<=0)sparks.splice(i,1)}
 g.globalAlpha=1;if(!visible&&!sparks.length)g.clearRect(0,0,width,height);if(!reduce||sparks.length)resume()
}
resume()
const fmt=z=>new Intl.DateTimeFormat('zh-CN',{timeZone:z,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),jp=fmt('Asia/Tokyo'),cn=fmt('Asia/Shanghai')
let done=false
function tick(){
 const now=new Date(),t=Math.max(0,Math.ceil((new Date(2027,0,1)-now)/1000))
 by('cities').textContent='东京 '+jp.format(now)+'　　 北京 '+cn.format(now)
 by('time').textContent=t?'距新年 '+[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60].map((v,i)=>String(v).padStart(2,'0')+'天时分秒'[i]).join(' '):'新年快乐'
 if(!t&&!done){cancelBursts();burst();done=true;q('.orbit h2').textContent='新年快乐'}clock()
}
tick();setInterval(tick,1000)
const audio=q('audio'),sel=q('select'),range=by('seek')
let soundRequest=0,saved=[0,0];try{saved=JSON.parse(localStorage.song||'[0,0]')}catch{}
if(!Array.isArray(saved)||!Number.isInteger(saved[0])||saved[0]>=sel.length||saved[0]<0||!Number.isFinite(saved[1])||saved[1]<0){
 saved=[0,0];try{localStorage.song='[0,0]'}catch{}
}
function song(i,t=0){
 soundRequest++
 sel.selectedIndex=(i+sel.length)%sel.length
 const src='music/'+(sel.selectedIndex+1)
 by('status').textContent='正在加载…';const url=src+(audio.canPlayType('audio/mp4')?'.m4a':'.mp3')+'?clip=7'
 if(audio.getAttribute('src')!==url)audio.src=url
 const seek=()=>{if(t&&t<audio.duration)audio.currentTime=t}
 audio.onloadedmetadata=seek
 if(audio.readyState>=1)seek()
 if(!audio.paused){audio.onplaying();return}
 playNow()
}
audio.ontimeupdate=()=>{if(audio.duration){range.value=1000*audio.currentTime/audio.duration;try{localStorage.song=JSON.stringify([sel.selectedIndex,audio.currentTime])}catch{}}}
range.oninput=()=>{if(audio.duration)audio.currentTime=audio.duration*range.value/1000}
function playNow(){const req=soundRequest;audio.muted=false;audio.play().catch(e=>{if(req===soundRequest&&e.name!=='AbortError')by('status').textContent='请点播放重试'})}
audio.onplaying=()=>{if(audio.paused)return;by('play').textContent='暂停';by('status').textContent='♫ 正在播放'}
audio.onpause=()=>{if(!audio.paused)return;by('play').textContent='播放';by('status').textContent='已暂停'}
audio.onerror=()=>by('status').textContent='载入失败，请重试'
by('vol').oninput=e=>{let v=+e.target.value;audio.volume=v;if(Math.abs(audio.volume-v)>.02){by('status').textContent='请用手机音量键';e.target.value=audio.volume}}
bind('play',()=>audio.paused?playNow():audio.pause())
bind('prev',()=>song(sel.selectedIndex-1));audio.onended=()=>song(sel.selectedIndex+1);bind('next',audio.onended);sel.onchange=()=>song(sel.selectedIndex)
let all=[],list=[],idx=0,scale=1,x=0,y=0
const dlg=q('dialog'),stage=by('stage'),preview=by('preview'),pic=by('original'),loadLabel=by('picLoad')
let viewToken=0,transition=null,origin=null,closing=false,returnFocus=null,gesture=null
function move(){stage.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')'}
function resetView(){gesture=null;scale=1;x=y=0;move()}
function bounds(el){
 const r=el?.getBoundingClientRect()
 if(!r||!r.width||!r.height)return 'scale(.88)'
 const w=innerWidth,h=innerHeight
 return 'translate3d('+(r.left+r.width/2-w/2)+'px,'+(r.top+r.height/2-h/2)+'px,0) scale('+Math.min(r.width/w,r.height/h)+')'
}
function flip(out=false){
 transition?.cancel();transition=null
 if(reduce||!stage.animate)return null
 const a={transform:bounds(origin),opacity:.34},b={transform:stage.style.transform||'none',opacity:1}
 transition=stage.animate(out?[b,a]:[a,b],{duration:280,easing:'cubic-bezier(.22,.7,.23,1)'})
 return transition
}
function show(i,source){
 if(closing||!list.length)return
 const opening=!dlg.hasAttribute('open'),token=++viewToken
 idx=(i+list.length)%list.length
 const item=list[idx]
 if(opening)returnFocus=source||document.activeElement
 origin=source||item.node||returnFocus
 resetView();pic.classList.remove('loaded');pic.removeAttribute('src')
 preview.src=item.thumb+'?w=7'
 by('saveHint').hidden=true;loadLabel.hidden=false;loadLabel.textContent='正在加载高清原图…'
 if(opening){
 document.documentElement.classList.add('view-open')
 if(typeof dlg.showModal==='function')dlg.showModal()
 else {dlg.setAttribute('open','');dlg.classList.add('fallback');by('close').focus({preventScroll:true})}
 flip()
 }else{transition?.cancel();transition=null}
 const hd=new Image;hd.decoding='async'
 hd.onerror=()=>{if(token===viewToken)loadLabel.textContent='原图暂时没载入，先看看这张'}
 hd.onload=async()=>{
 try{await hd.decode()}catch{}
 if(token!==viewToken||closing||!dlg.hasAttribute('open'))return
 pic.src=hd.src
 try{await pic.decode()}catch{}
 if(token!==viewToken||closing||!dlg.hasAttribute('open'))return
 pic.classList.add('loaded');loadLabel.hidden=true;by('saveHint').hidden=!item.cover
 }
 hd.src=item.src+'?w=7'
}
function closeView(){
 if(closing||!dlg.hasAttribute('open'))return
 closing=true;by('saveHint').hidden=true;const token=++viewToken
 const finish=()=>{
 if(token!==viewToken)return
 if(typeof dlg.close==='function')dlg.close();else dlg.removeAttribute('open')
 dlg.classList.remove('fallback','cover');document.documentElement.classList.remove('view-open')
 transition=null;resetView();pic.classList.remove('loaded');preview.removeAttribute('src');pic.removeAttribute('src');loadLabel.hidden=true
 list=album;closing=false
 try{returnFocus?.focus({preventScroll:true})}catch{}
 }
 const a=flip(true);if(a)a.finished.then(finish,finish);else finish()
}
bind('left',()=>show(idx-1));bind('right',()=>show(idx+1));bind('close',closeView)
dlg.oncancel=e=>{e.preventDefault();closeView()}
dlg.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();closeView()}else if(e.key==='ArrowRight')show(idx+1);else if(e.key==='ArrowLeft')show(idx-1)}
const distance=t=>Math.max(1,Math.hypot(t[1].clientX-t[0].clientX,t[1].clientY-t[0].clientY))
function touchBase(t,pan=false){
 gesture={ox:t[0].clientX,oy:t[0].clientY,x,y,scale,dist:t.length>=2?distance(t):0,pan}
}
stage.ontouchstart=e=>{if(!closing)touchBase(e.touches,e.touches.length>1||scale>1)}
stage.ontouchmove=e=>{
 if(!gesture||closing)return
 if(e.cancelable)e.preventDefault()
 const t=e.touches
 if(t.length>=2){if(!gesture.dist)touchBase(t,true);scale=Math.max(1,Math.min(5,gesture.scale*distance(t)/gesture.dist))}
 else {x=gesture.x+t[0].clientX-gesture.ox;y=gesture.y+t[0].clientY-gesture.oy}
 move()
}
stage.ontouchend=e=>{
 if(!gesture||closing)return
 if(e.touches.length){touchBase(e.touches,true);return}
 const pan=gesture.pan;gesture=null
 if(scale>1){x=Math.max(-innerWidth*(scale-1)/2,Math.min(x,innerWidth*(scale-1)/2));y=Math.max(-innerHeight*(scale-1)/2,Math.min(y,innerHeight*(scale-1)/2));move();return}
 if(!pan&&y>85&&y>Math.abs(x))closeView()
 else if(!pan&&Math.abs(x)>50&&Math.abs(x)>Math.abs(y))show(idx-Math.sign(x))
 else resetView()
}
stage.ontouchcancel=resetView
function horizontal(el,handlers){
 let p=null
 addEventListener('pagehide',()=>{p=null})
 el.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||p)return
 p={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,last:e.clientX,lock:0}
 }
 el.onpointermove=e=>{
 if(!p||p.id!==e.pointerId)return
 const dx=e.clientX-p.x,dy=e.clientY-p.y
 if(!p.lock){
 if(Math.hypot(dx,dy)<8)return
 if(Math.abs(dx)<=Math.abs(dy)){p.lock=-1;return}
 p.lock=1;try{el.setPointerCapture(p.id)}catch{}handlers.start?.()
 }
 if(p.lock!==1)return
 handlers.drag(dx,(e.clientX-p.last)/Math.max(5,e.timeStamp-p.time))
 p.time=e.timeStamp;p.last=e.clientX
 }
 function finish(e,cancel=false){
 if(!p||e.pointerId!==p.id)return
 const old=p;p=null
 if(old.lock===1)handlers.end(cancel?0:e.clientX-old.x,cancel||e.timeStamp-old.time>95)
 else if(!cancel&&!old.lock&&Math.hypot(e.clientX-old.x,e.clientY-old.y)<8)handlers.tap?.()
 }
 el.onpointerup=e=>finish(e)
 el.onpointercancel=e=>finish(e,true)
 el.addEventListener('lostpointercapture',e=>{if(e.target===el)finish(e,true)})
 el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&p?.lock!==1)finish(e,true)})
}
const prints=by('prints'),covers=[...prints.querySelectorAll('button')],dots=by('dots')
let current=0,ignoreUntil=0
function displayCover(i,offset=0){
 current=(i+5)%5
 covers.forEach((el,j)=>{
 const d=(j-current+7)%5-2
 el.style.setProperty('--delta',d);el.style.setProperty('--offset',offset+'px')
 el.dataset.side=String(Math.abs(d));el.style.zIndex=3-Math.abs(d)
 el.disabled=Math.abs(d)>1;el.setAttribute('aria-current',String(!d))
 dots.children[j].setAttribute('aria-pressed',String(!d))
 })
}
covers.forEach((b,i)=>{
 const im=b.querySelector('img');im.onload=()=>im.classList.add('loaded');if(im.naturalWidth)im.onload()
 b.onclick=e=>{
 if(e.detail&&performance.now()<ignoreUntil)return
 if(i!==current){displayCover(i);return}
 list=covers.map((el,j)=>({cover:true,thumb:'envelopes/'+(j+1)+'.webp',src:'envelopes/'+(j+1)+'.png',node:el}))
 dlg.classList.add('cover');show(i,b)
 }
 const dot=document.createElement('button');dot.setAttribute('aria-label','第 '+(i+1)+' 张');dot.onclick=()=>displayCover(i);dots.append(dot)
})
displayCover(0)
bind('backCover',()=>displayCover(current-1));bind('nextCover',()=>displayCover(current+1))
horizontal(prints,{start(){prints.classList.add('dragging')},drag(dx){displayCover(current,Math.max(-80,Math.min(80,dx*.55)))},end(dx){ignoreUntil=performance.now()+280;prints.classList.remove('dragging');displayCover(current-(Math.abs(dx)>34?Math.sign(dx):0))}})

let batch=0,observer,columns=[],heights=[],album=[]
q('nav').addEventListener('click',e=>{
 const link=e.target.closest('a')
 if(!link)return
 e.preventDefault()
 const target=q(link.hash)
 if(target)target.scrollIntoView({behavior:'instant',block:'start'})
})
function append(){
 const end=Math.min(batch+12,album.length)
 while(batch<end){
 const i=batch++,p=album[i],im=new Image
 im.loading=i<12?'eager':'lazy';im.decoding='async';im.alt=p.cat;im.width=p.w;im.height=p.h;im.style.aspectRatio=p.w+'/'+p.h;p.node=im;const tile=document.createElement('div');tile.className='tile pending';tile.style.aspectRatio=p.w+'/'+p.h;tile.append(im)
 im.onload=()=>requestAnimationFrame(()=>{tile.classList.remove('pending');im.classList.add('loaded')})
 im.onerror=()=>tile.classList.replace('pending','failed')
 im.src=p.thumb+'?w=7';if(im.complete&&im.naturalWidth)im.onload()
 im.tabIndex=0;im.onclick=()=>{p.node=im;show(i,im)};im.onkeydown=e=>{if(e.key==='Enter')im.click()}
 const col=heights.indexOf(Math.min(...heights));columns[col].append(tile);heights[col]+=p.h/p.w
 }
 if(batch>=album.length)observer?.disconnect()
}
function filter(cat,b){
 observer?.disconnect();list=all.filter(p=>cat==='全部'||p.cat===cat);album=list;q('#tabs .active')?.classList.remove('active');b.classList.add('active')
 batch=0;columns=Array.from({length:innerWidth>=740?4:2},()=>document.createElement('div'));heights=columns.map(()=>0)
 by('grid').replaceChildren(...columns);append()
 observer=new IntersectionObserver(([e],self)=>{if(self===observer&&e.isIntersecting&&e.boundingClientRect.top>=0)append()},{rootMargin:'160px'})
 if(batch<list.length)observer.observe(by('sentinel'))
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js?w=7').catch(()=>{})
const photos=fetch('data/photos.json?w=7').then(r=>r.json()).then(data=>data.filter(p=>/^(photos\/src\/)[0-9]+\.webp$/.test(p.src)&&/^photos\/thumb\/[0-9]+\.webp$/.test(p.thumb)&&Number.isFinite(p.w)&&Number.isFinite(p.h))).catch(()=>null)
bind('fire',()=>burst())
const whenIdle=window.requestIdleCallback?.bind(window)||((fn)=>setTimeout(fn,0))
let entered=false
async function enter(){
 if(entered)return
 entered=true
 song(...saved);burst(4);by('start').hidden=true;by('fire').hidden=false;q('main').hidden=false;chapters()
 const gifts=new IntersectionObserver(([e])=>{if(e.isIntersecting){gifts.disconnect();whenIdle(buildCards,{timeout:180})}},{rootMargin:'300px'})
 gifts.observe(by('wishes'))
 by('dome').scrollIntoView({behavior:reduce?'instant':'smooth'})
 all=await photos
 if(!all?.length){by('skyLoad').textContent='照片暂时加载不了，请刷新重试';return}
 for(let cat of ['全部','我们俩','你','一起打游戏','零零碎碎']){let b=document.createElement('button');b.textContent=cat;b.onclick=()=>filter(cat,b);by('tabs').append(b)}
 q('#tabs button').click();sky()
}
bind('start',enter);window.__startReady=true
if(window.__pendingStart)enter()

function sky(){
 const c=by('stars'),video=q('video'),hint=by('hint'),cam=by('camera')
 let w,h,rot=0,mix=0,target=0,drag=null,visible=false,frame=0,stream,model,token=0,last=0
 const mobile=matchMedia('(max-width:900px),(pointer:coarse)').matches
 const n=low?18:mobile?24:32
 let radius=0,prevTime=0,inView=false
 const cards=Array.from({length:n},(_,i)=>{
 const u=i/n*Math.PI*2,b=(i+.5)/n*2-1
 return {photo:all[Math.floor(i*all.length/n)],angle:i*2.4,b,k:Math.sqrt(1-b*b),hx:Math.sin(u)**3,hy:-(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u))/18,el:null,px:0,settled:false}
 })
 async function loadCard(card,px){
 card.px=px;card.settled=false
 const im=new Image;im.alt='';im.decoding='async';im.draggable=false
 const thumb=card.photo.thumb+'?w=7'
 im.src=px===320?thumb:card.photo.src.replace('/src/','/'+px+'/')+'?w=7'
 try{
  try{await im.decode()}catch(err){if(px===320)throw err;im.src=thumb;await im.decode()}
  if(card.px!==px)return
  interrupt()
  if(card.el)card.el.replaceWith(im);else c.append(im)
  card.el=im;im.style.width=im.style.height=radius*.42+'px';im.style.visibility='hidden'
  requestAnimationFrame(()=>{if(card.el===im){im.classList.add('loaded');im.style.opacity=depth(card,rot,mix);if(visible)interrupt()}})
 }catch{}finally{
  if(card.px===px){
   card.settled=true
   const ready=cards.filter(p=>p.el).length,finished=cards.every(p=>p.settled)
   if(ready>=6||finished&&ready)by('skyLoad').classList.add('done')
   else if(finished)by('skyLoad').textContent='照片暂时加载不了，请刷新重试'
   if(finished)interrupt()
  }
 }
 }
 new ResizeObserver(()=>{
 interrupt();w=c.clientWidth;h=c.clientHeight;radius=Math.min(w,h)*.4
 const side=radius*.42
 for(const card of cards){
 const p=card.photo,px=side*devicePixelRatio<=340?320:side*devicePixelRatio*Math.max(p.w/p.h,p.h/p.w)>600?800:600
 if(card.el)card.el.style.width=card.el.style.height=side+'px'
 if(card.px!==px)loadCard(card,px)
 }
 }).observe(c)
 let orbitStart=0,auto=false,vel=0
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
 return 'translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,'+(z*radius*.29*(1-m)).toFixed(2)+'px) translate(-50%,-50%) scale('+scale.toFixed(4)+')'
 }
 function depth(p,a,m){return .69+.31*p.k*Math.cos(p.angle+a)*(1-m)+.31*m}
 function orbit(){
 auto=true
 for(const card of cards){
 if(!card.el)continue
 const transforms=Array.from({length:49},(_,i)=>{let a=rot+Math.PI*2*i/48;return {transform:position(card,a,0),opacity:depth(card,a,0)}})
 card.anim=card.el.animate(transforms,{duration,iterations:Infinity,easing:'linear'})
 }
 orbitStart=performance.now()
 }
 function shape(v){if(v===target)return;vel=0;interrupt();target=v;by('shape').textContent=v?'散开星空':'收成心形'}
 bind('shape',()=>shape(1-target))
 horizontal(c,{
 start(){interrupt();target=0;by('shape').textContent='收成心形';drag=rot;vel=0},
 drag(dx,speed){rot=drag+dx/105;vel=Math.max(-.009,Math.min(.009,speed/105))},
 end(dx,stale){drag=null;if(stale||reduce)vel=0;interrupt()},
 tap(){vel=0;shape(1-target)}
 })
 function draw(t){
 frame=0;if(!visible)return
 frame=requestAnimationFrame(draw)
 if(!w||t-prevTime<15)return
 const dt=Math.min(48,t-prevTime);prevTime=t
 if(!auto){
 if(drag===null){
 if(Math.abs(vel)>.00013){rot+=vel*dt;vel*=Math.exp(-dt/320)}
 else{vel=0;if(!reduce&&!target)rot+=.000108*dt}
 }
 if(reduce)mix=target;else mix+=(target-mix)*(1-Math.exp(-dt/295))
 if(Math.abs(mix-target)<.001)mix=target
 for(let i=0;i<n;i++){
 const p=cards[i],im=p.el
 if(!im)continue
 im.style.transform=position(p,rot,mix);im.style.opacity=im.classList.contains('loaded')?depth(p,rot,mix):0
 if(im.style.visibility)im.style.visibility=''
 }
 if(!reduce&&drag===null&&!vel&&!target&&!mix&&cards.every(p=>p.settled&&(!p.el||p.el.animate)))orbit()
 }
 if(!model&&(auto||(drag===null&&((target&&mix===1)||reduce)))){cancelAnimationFrame(frame);frame=0}
 if(model&&video.readyState>=2&&t-last>60){last=t;try{
 let l=(inference.drawImage(video,0,0,256,feed.height),model.detectForVideo(feed,t)).landmarks[0]
 if(l){const dist=i=>Math.hypot(l[i].x-l[0].x,l[i].y-l[0].y),count=[8,12,16,20].filter(i=>dist(i)>dist(i-2)*1.18).length;if(count>=3)shape(0);if(count===0)shape(1)}
 }catch{stop(true)}}
 }
 const feed=document.createElement('canvas'),inference=feed.getContext('2d');feed.width=256
 let timeout
 function stop(failed=false){
 clearTimeout(timeout);video.hidden=true
 
 token++;stream?.getTracks().forEach(t=>t.stop());try{model?.close()}catch{}model=null;stream=null;video.srcObject=null;cam.textContent='开启手势';hint.textContent=failed?'摄像头不可用，轻点或拖动星空':'左右拖动星空，轻点切换'
 }
 function sync(){
 visible=inView&&!document.hidden;cancelAnimationFrame(frame);frame=0
 if(visible){prevTime=0;frame=requestAnimationFrame(draw)}else{drag=null;vel=0;interrupt();stop()}
 }
 new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()}).observe(c)
 addEventListener('pagehide',()=>{visible=false;cancelAnimationFrame(frame);frame=0;interrupt();stop()})
 addEventListener('pageshow',sync);document.addEventListener('visibilitychange',sync)
 cam.onclick=async()=>{
 if(cam.textContent!=='开启手势')return stop()
 let id=++token;cam.textContent='关闭手势';video.hidden=false;hint.textContent='1/4　请允许使用前置摄像头'

 try{
 const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:256},height:{ideal:192},frameRate:{ideal:18,max:20}},audio:false})
 if(id!==token)return s.getTracks().forEach(t=>t.stop())
 timeout=setTimeout(()=>{if(id===token){stop();hint.textContent='等待超过 15 秒，仍可触摸控制。请在 Safari 中打开重试。'}},15000)
 stream=s;video.srcObject=s;hint.textContent='2/4　正在打开预览';await video.play()
 if(id!==token)return
 feed.height=Math.round(256*video.videoHeight/video.videoWidth)||192
 hint.textContent='3/4　正在加载手势模型（首次约需几秒）'
 const {FilesetResolver,HandLandmarker}=await import('./vendor/vision_bundle.mjs?w=7')
 const files=await FilesetResolver.forVisionTasks(new URL('vendor/wasm',location.href).href);files.wasmLoaderPath+='?w=7';files.wasmBinaryPath+='?w=7'
 if(id!==token)return
 hint.textContent='4/4　正在启动识别'
 const create=delegate=>HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'vendor/hand_lite.task?w=7',delegate},runningMode:'VIDEO',numHands:1})
 let m
 try{m=await create('GPU');cam.dataset.delegate='GPU'}catch{if(id!==token)return;m=await create('CPU');cam.dataset.delegate='CPU'}
 if(id!==token)return m.close()
 clearTimeout(timeout);model=m;if(!frame)frame=requestAnimationFrame(draw);hint.textContent='张开手掌散开，握拳收拢'
 }catch{if(id===token)stop(true)}
 }
}
