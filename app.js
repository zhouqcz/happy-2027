const $=s=>document.querySelector(s)
function clock(){
 const n=Math.max(0,Math.floor((Date.now()-Date.parse('2024-09-02T00:00:00+08:00'))/1000))
 $('#clock').innerHTML=[Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map((v,i)=>'<b>'+String(v).padStart(2,'0')+'<em>'+'天时分秒'[i]+'</em></b>').join('')
}
let photos=[],list=[],shown=0
function view(p,arr){
 const top=scrollY,viewer=new PhotoSwipe({dataSource:arr.map(q=>({src:q.hd,width:q.w,height:q.h,alt:q.title})),index:arr.indexOf(p),secondaryZoomLevel:s=>s.fit*2,maxZoomLevel:s=>Math.max(2,s.fit*4),bgOpacity:.94,showHideAnimationType:'fade',loop:true})
 viewer.on('destroy',()=>window.scrollTo(0,top))
 viewer.on('uiRegister',()=>viewer.ui.registerElement({name:'double',order:8,isButton:true,title:'放大或还原',html:'2×',onClick:()=>viewer.toggleZoom()}))
 viewer.init()
}
function photo(p,hero=false){
 const b=document.createElement('button'),im=new Image()
 im.loading=hero?'eager':'lazy';im.decoding='async';im.alt=p.title;im.width=p.w;im.height=p.h;im.style.objectPosition=p.pos;if(!hero&&p.id==="real-01-videocall")im.className="call";im.src=p.thumb
 b.append(im);if(!hero){b.append(p.title);if(p.w>p.h)b.className='land'}
 b.onclick=()=>view(p,hero?photos:list);return b
}
function more(){
 list.slice(shown,shown+12).forEach(p=>$('#grid').append(photo(p)));shown=Math.min(shown+12,list.length);$('#more').hidden=shown===list.length
}
function filter(cat){
 list=photos.filter(p=>cat==='all'||p.cat===cat);shown=0;$('#grid').replaceChildren();more()
 for(const b of $('#tabs').children)b.setAttribute('aria-pressed',b.dataset.cat===cat)
}
async function init(){
 clock();setInterval(()=>{if(!document.hidden)clock()},1000)
 buildCards()
 photos=await (await fetch('data/photos.json')).json()
 for(const key of ['game-01-','real-04-','real-02-'])$('#triptych').append(photo(photos.find(p=>p.id.startsWith(key)),true))
 for(const [key,text] of Object.entries({all:'全部回忆',real:'真人相册',game:'游戏合照'})){
 let b=document.createElement('button');b.dataset.cat=key;b.textContent=text+' '+photos.filter(p=>key==='all'||key===p.cat).length;b.onclick=()=>filter(key);$('#tabs').append(b)
 }
 $('#more').onclick=more;filter('all')
}
window.addEventListener('enterstory',init,{once:true})
function buildCards(){
 const wishes=['怜宝，异地的日子咱们一起撑过去。想你就打电话，慢慢把距离熬成朝夕相伴。','见面就陪怜宝好好吃饭。你收藏的那些店，咱们一家一家吃过去，我要把你养得白白胖胖的。','知道你经常肚子疼。以后你一说疼，我就第一时间帮你买药，把手搓暖，乖乖给你揉肚子。']
 wishes.forEach((wish,i)=>{
 let card=document.createElement('div');card.className='ticket'
 card.innerHTML='<div>✿　WISH　0'+(i+1)+'　/　03<button>直接揭晓</button></div><div class="face">'+wish+'<canvas></canvas></div>'
 $('#cards').append(card)
 const cv=card.querySelector('canvas'),g=cv.getContext('2d',{willReadFrequently:true}),btn=card.querySelector('button')
 let last=null,open=false
 function paint(){
 if(open)return
 let w=cv.width=cv.clientWidth,h=cv.height=cv.clientHeight
 let r=g.createLinearGradient(0,0,w,h)
 ;['#abd4fa','#e0eeff','#ffdae7','#fff6f7','#c4dcff'].forEach((s,k)=>r.addColorStop(k/4,s))
 g.fillStyle=r;g.fillRect(0,0,w,h);g.fillStyle='#ffffffaa'
 for(let j=0;j<900;j++)g.fillRect(Math.random()*w,Math.random()*h,1.2,1.2)
 g.textAlign='center';g.fillStyle='#745c76';g.font='600 17px serif';g.fillText('✧　刮开小约定　✧',w/2,h/2+5)
 }
 function reveal(){
 if(open)return;open=true;cv.remove();btn.textContent='已揭晓 ♡';btn.disabled=true
 for(let k=0;k<18;k++){let s=document.createElement('span');s.className='bloom';s.textContent=k%2?'✿':'✧';s.style.setProperty('--x',Math.cos(k*2.4)*145+'px');s.style.setProperty('--y',Math.sin(k*2.4)*97+'px');card.append(s);setTimeout(()=>s.remove(),1050)}
 }
 function rub(e){
 let r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
 g.globalCompositeOperation='destination-out';g.lineCap='round';g.lineWidth=40;g.beginPath();g.moveTo(...(last||[x+.1,y]));g.lineTo(x,y);g.stroke();last=[x,y]
 let d=g.getImageData(0,0,cv.width,cv.height).data,count=0
 for(let j=3;j<d.length;j+=4)if(d[j]<128)count++
 if(count>=d.length*.1)reveal()
 }
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);rub(e)}
 cv.onpointermove=e=>{if(last&&!open)rub(e)}
 cv.onlostpointercapture=cv.onpointercancel=cv.onpointerup=()=>last=null
 btn.onclick=reveal;btn.onpointerup=e=>{if(e.pointerType==="touch"&&document.elementFromPoint(e.clientX,e.clientY)===btn)reveal()};paint();window.addEventListener('resize',()=>{if(!open&&cv.width!==cv.clientWidth)paint()})
 })
}
$('#seal').onclick=()=>{
 const a=$('article');a.hidden=!a.hidden;$('#seal').setAttribute('aria-expanded',!a.hidden);$('#seal b').textContent=a.hidden?'轻触玫瑰，拆开信封':'轻触玫瑰，收好这封信'
 if(!a.hidden)a.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'})
}
let hearts=0
try{hearts=Number(localStorage.getItem('happy27-hearts'))||0}catch{}
function heart(){$('#heart').textContent='♥　心动 '+hearts+' 次'}
$('#heart').onclick=()=>{hearts++;heart();try{localStorage.setItem('happy27-hearts',hearts)}catch{}}
heart()

