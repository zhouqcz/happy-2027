const $=s=>document.querySelector(s)
function clock(){
 const n=Math.max(0,Math.floor((Date.now()-Date.parse('2024-09-02T00:00:00+08:00'))/1000))
 $('#clock').innerHTML=[Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map((v,i)=>'<b>'+String(v).padStart(2,'0')+'<em>'+'天时分秒'[i]+'</em></b>').join('')
}
function buildCards(){
 const wishes=['陪你视频，直到你睡着。','下次见面的第一顿饭，我请。','从中国寄一份惊喜到日本，给你。','想我了就叫我，陪你打一局。']
 wishes.forEach((wish,i)=>{
 let card=document.createElement('div');card.className='ticket'
 card.innerHTML='<div>礼品券　0'+(i+1)+'　/　04<button>直接揭晓</button></div><div class="face">'+wish+'<canvas></canvas></div>'
 $('#cards').append(card)
 const cv=card.querySelector('canvas'),g=cv.getContext('2d',{willReadFrequently:true}),btn=card.querySelector('button')
 let last=null,open=false
 function paint(){
 if(open)return
 let w=cv.width=cv.clientWidth,h=cv.height=cv.clientHeight
 let r=g.createLinearGradient(0,0,w,h)
 ;['#c8b098','#e9d6b8','#f6e5c6','#ebd3b4','#d2bda6'].forEach((s,k)=>r.addColorStop(k/4,s))
 g.fillStyle=r;g.fillRect(0,0,w,h);g.fillStyle='#ffffffaa'
 for(let j=0;j<900;j++)g.fillRect(Math.random()*w,Math.random()*h,1.2,1.2)
 g.textAlign='center';g.fillStyle='#745c76';g.font='600 17px serif';g.fillText('✧　刮开礼品券　✧',w/2,h/2+5)
 }
 function reveal(){
 if(open)return;open=true;cv.remove();btn.textContent='已揭晓 ♡';btn.disabled=true
 for(let k=0;k<38;k++){let s=document.createElement('span');s.className='bloom';s.textContent=k%2?'·':'✧';s.style.setProperty('--x',Math.cos(k*2.4)*145+'px');s.style.setProperty('--y',Math.sin(k*2.4)*97+'px');card.append(s);setTimeout(()=>s.remove(),1050)}
 }
 function rub(e){
 let r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
 g.globalCompositeOperation='destination-out';g.lineCap='round';g.lineWidth=40;g.beginPath();g.moveTo(...(last||[x+.1,y]));g.lineTo(x,y);g.stroke();last=[x,y]
 if(!card.dataset.last||performance.now()-Number(card.dataset.last)>50){card.dataset.last=performance.now();let d=g.getImageData(0,0,cv.width,cv.height).data,count=0
 for(let j=3;j<d.length;j+=4)if(d[j]<128)count++
 if(count>=d.length*.075)reveal()}
 }
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);rub(e)}
 cv.onpointermove=e=>{if(last&&!open)rub(e)}
 cv.onlostpointercapture=cv.onpointercancel=cv.onpointerup=()=>last=null
 btn.onclick=reveal;btn.onpointerup=e=>{if(e.pointerType==="touch"&&document.elementFromPoint(e.clientX,e.clientY)===btn)reveal()};paint();window.addEventListener('resize',()=>{if(!open&&cv.width!==cv.clientWidth)paint()})
 })
}
$('#seal').onclick=()=>{
 const a=$('article');a.hidden=!a.hidden;$('#seal').setAttribute('aria-expanded',!a.hidden);$('#seal b').textContent=a.hidden?'拆开信封':'收好这封信'
 if(!a.hidden)a.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'})
}
let hearts=0
try{hearts=Number(localStorage.getItem('happy27-hearts'))||0}catch{}
function heart(){$('#heart').textContent='♥　心动 '+hearts+' 次'}
$('#heart').onclick=()=>{hearts++;heart();try{localStorage.setItem('happy27-hearts',hearts)}catch{}}
heart()



