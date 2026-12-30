(()=>{
const $=s=>document.querySelector(s),sky=$('#sky'),cv=$('#fx'),c=cv.getContext('2d'),story=$('#story'),controls=$('#controls')
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),ny=Date.parse('2027-01-01T00:00:00+08:00'),colors=['#ff8fb8','#ffd68a','#8cd6ff','#ff7a9e','#fff3dc']
let W,H,t=0,prev=0,run=false,frame,particles=[],rockets=[],stars=[],wave=0,done=false,hiddenAt=0
function fit(){
 const d=Math.min(1.5,devicePixelRatio)
 W=cv.width=sky.clientWidth*d;H=cv.height=sky.clientHeight*d;W/=d;H/=d;c.setTransform(d,0,0,d,0,0)
 stars=Array.from({length:80},()=>[Math.random()*W,Math.random()*H*.69,Math.random()*6])
}
const sprites=colors.map(color=>{
 let a=document.createElement('canvas');a.width=a.height=48;let g=a.getContext('2d'),r=g.createRadialGradient(24,24,0,24,24,24)
 r.addColorStop(0,'white');r.addColorStop(.11,'#fff');r.addColorStop(.23,color+'ed');r.addColorStop(.5,color+'55');r.addColorStop(1,color+'00');g.fillStyle=r;g.fillRect(0,0,48,48);return a
})
function flare(x,y,r,k){c.drawImage(sprites[k],x-r,y-r,2*r,2*r)}
function launch(x,y,k,heart=false){if(!reduce.matches&&rockets.length<6)rockets.push({x,y,k,heart,age:0,dx:Math.abs(x/W-.5)<.26?(x<W/2?-1:1)*W*.79:(Math.random()-.5)*54})}
function burst({x,y,k,heart}){
 const R=Math.min(W,H*.6,510)*.34
 for(let i=0;i<120;i++){
  let a=i*2.39996,u=Math.cos(a),v=Math.sin(a),speed=R*(i<78?1.42+Math.random()*.24:.48+Math.random()*.6)
  if(heart&&i<90){a=(i+(Math.random()-.5)*.32)/90*6.283;u=Math.sin(a)**3;v=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;speed=R*1.44*(.85+Math.random()*.30)}
  particles.push({x,y,heart,vx:u*speed,vy:v*speed,k:heart?(i%6===0?1:i%3?3:0):i%5===0?4:i<78?k:(k+1)%4,age:0,life:1.05+Math.random()*.95,path:[],seed:Math.random()})
 }
 if(particles.length>660)particles.splice(0,particles.length-660)
}
const waves=[[0,.28,.24,0],[.28,.75,.19,1],[.73,.51,.31,2],[1.26,.19,.29,3],[1.56,.81,.28,0],[1.82,.5,.173,3,true],[2.75,.23,.32,1],[2.92,.8,.26,2],[3.08,.48,.176,0,true]]
function draw(now){
 if(document.hidden||done)return
 const dt=prev?Math.min(.08,(now-prev)/1000):0;prev=now
 if(run){
 t+=dt
 while(wave<waves.length&&waves[wave][0]<=t){let [,x,y,k,h]=waves[wave++];launch(W*x,H*y,k,h)}
 if(t>1.55||reduce.matches)sky.classList.add('new')
 if(t>(reduce.matches?1.2:4.95)){finish();return}
 }
 c.clearRect(0,0,W,H)
 for(const [x,y,f] of stars){
 let r=.5+Math.sin(now*.002+f)*.45;c.globalAlpha=r;c.fillStyle='white';c.fillRect(x-r*2,y,4*r,.9);c.fillRect(x,y-r*3,.9,6*r)
 }
 c.globalAlpha=1
 rockets=rockets.filter(p=>{
 p.age+=dt;let q=Math.max(0,1-p.age/.56)
 for(let i=16;i>=0;i--){let j=q+i*.012;c.globalAlpha=(1-i/17)**2;flare(p.x+j*p.dx,p.y+(H*.82-p.y)*j**1.65,i?5:14,p.k)}
 if(!q){burst(p);return false}return true
 })
 particles=particles.filter(p=>{
 p.age+=dt;if(p.age>p.life)return false
 p.path.unshift([p.x,p.y]);if(p.path.length>9)p.path.pop()
 const drag=Math.exp(-dt*1.35);p.vx*=drag;p.vy=p.vy*drag+dt*(p.heart?30:46);p.x+=p.vx*dt;p.y+=p.vy*dt
 let a=Math.min(1,(p.life-p.age)*1.65),l=p.path.length
 c.globalAlpha=a*.78;c.strokeStyle=colors[p.k];c.lineCap='round'
 for(let j=0;j<l;j+=3){
  c.lineWidth=2.2*(1-j/l);c.beginPath();c.moveTo(...(j?p.path[j-1]:[p.x,p.y]));c.lineTo(...p.path[Math.min(l-1,j+2)]);c.stroke()
 }
 c.globalAlpha=a;c.strokeStyle='white';c.lineWidth=.8;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(...p.path[Math.floor(l/2)]);c.stroke()
 if(p.heart){c.globalAlpha=a*.42;flare(p.x,p.y,14+p.seed*7,p.seed>.7?1:3);c.globalAlpha=a}
 flare(p.x,p.y,6+p.seed*4,p.k)
 if(p.age>.48&&Math.sin(p.age*29+p.seed*80)>.76){
 c.globalCompositeOperation='lighter';flare(p.x+10*Math.sin(p.seed*56),p.y+p.seed*14,5,1);c.globalCompositeOperation='source-over'}
 return true
 })
 c.globalAlpha=1;frame=requestAnimationFrame(draw)
}
function play(){if(run||done)return;run=true;t=wave=0;controls.hidden=true}
function tick(){
 let left=Math.ceil((ny-Date.now())/1000)
 if(left<=0)play()
 else $('#countdown').textContent='距 2027 还有 '+[Math.floor(left/3600),Math.floor(left/60)%60,left%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function finish(){
 if(done)return;done=true;cancelAnimationFrame(frame);story.hidden=false;window.dispatchEvent(new Event('enterstory'));sky.style.opacity=0
 setTimeout(()=>{sky.hidden=true;document.body.style.overflow=''},reduce.matches?0:650)
}
function open(replay){
 document.body.style.overflow='hidden';sky.hidden=false;sky.style.opacity=1;sky.classList.remove('new');done=run=false;controls.hidden=false;prev=0;particles=[];rockets=[];fit();tick();if(replay)play();frame=requestAnimationFrame(draw)
}
cv.onpointerdown=e=>launch(e.clientX,e.clientY,Math.random()<.5?0:1,true)
$('#start').onclick=play;$('#skip').onclick=finish
document.querySelectorAll('.again').forEach(b=>b.onclick=()=>open(true))
window.addEventListener('resize',()=>{if(!done)fit()})
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(frame);prev=0;if(!document.hidden&&!done){tick();frame=requestAnimationFrame(draw)}})
setInterval(()=>{if(!done&&!run&&!document.hidden)tick()},250);open(false)
})()
