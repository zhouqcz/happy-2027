const $=s=>document.querySelector(s)
function clock(){
 const n=Math.max(0,Math.floor((Date.now()-Date.parse('2024-09-02T00:00:00+08:00'))/1000))
 const values=[Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60]
 if(!$('#clock').childElementCount)values.forEach((v,i)=>{const b=document.createElement('b'),em=document.createElement('em');em.textContent='天时分秒'[i];$('#clock').append(b,em)})
 $('#clock').querySelectorAll('b').forEach((b,i)=>{b.textContent=String(values[i]).padStart(2,'0')})
}
function savedValue(key,fallback){try{return JSON.parse(localStorage.getItem(key)??'null')??fallback}catch{return fallback}}
function remember(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches
let soundOn=savedValue('effects6',true)!==false,ac,master
function enableFX(){
 if(!soundOn)return
 try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.05;master.connect(ac.destination)}
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 }catch{}
}
function chime(type){
 if(!soundOn||document.hidden)return
 try{
 if(!master||ac.state!=='running')return
 const o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime
 const freq=type==='star'?1670:type==='heart'?230:918
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*(type==='star'?1.32:.76),t+.14)
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(type==='star'?.12:.38,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+.24)
 o.connect(gain);gain.connect(master);o.onended=()=>{try{o.disconnect();gain.disconnect()}catch{}};o.start(t);o.stop(t+.25)
 }catch{}
}
function fxState(){$('#effects').textContent='音效 '+(soundOn?'开':'关');$('#effects').setAttribute('aria-pressed',String(soundOn))}
$('#effects').onclick=()=>{soundOn=!soundOn;remember('effects6',soundOn);fxState();if(soundOn)enableFX();try{if(master)master.gain.value=soundOn?.05:0}catch{}if(soundOn)chime('paper')}
fxState()
document.addEventListener('pointerdown',enableFX,{passive:true})
function create(tag,cls,text){let el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el}
function buildCards(){
 const deck=$('#cards');if(deck.childElementCount)return
 const words=['陪你视频，直到你睡着。','下次见面的第一顿饭，我请。','从中国寄一份惊喜到日本，给你。','想我了就叫我，陪你打一局。']
 words.forEach((text,i)=>{
 const btn=create('button','ticket'),fold=create('span','fold'),front=create('span','front'),back=create('span','back',text)
 front.append(create('i','serial','零'+('一二三四'[i])),create('span','prompt','轻点翻开这一份'),create('i','stamp','礼'))
 back.append(create('span','turnHint','轻点翻回'))
 fold.append(front,back);btn.append(fold);deck.append(btn)
 const key='gift6-'+i
 let open=savedValue(key,false)===true,glowed=open||savedValue(key+'-seen',false)===true
 function paint(){btn.classList.toggle('flipped',open);btn.setAttribute('aria-pressed',String(open));front.setAttribute('aria-hidden',String(open));back.setAttribute('aria-hidden',String(!open))}
 paint()
 btn.onclick=()=>{
 open=!open;paint();remember(key,open);chime('paper')
 if(!open||glowed||quiet)return
 glowed=true;remember(key+'-seen',true)
 const group=create('span','dust');group.setAttribute('aria-hidden','true');btn.append(group)
 for(let j=0;j<16;j++){const dot=create('i','','✦');dot.style.setProperty('--x',Math.cos(j*2.4)*(85+j*5)+'px');dot.style.setProperty('--y',Math.sin(j*2.4)*74+'px');group.append(dot)}
 setTimeout(()=>group.remove(),1000)
 }
 })
}
$('#seal').onclick=()=>{
 const a=$('article');a.hidden=!a.hidden;$('#seal').setAttribute('aria-expanded',String(!a.hidden));$('#seal b').textContent=a.hidden?'拆开信封':'收好这封信'
 if(!a.hidden){chime('paper');a.scrollIntoView({behavior:quiet?'instant':'smooth',block:'start'})}
}
let hearts=Number(savedValue('happy27-hearts',0));if(!Number.isSafeInteger(hearts)||hearts<0)hearts=0
function heart(){$('#heart').textContent='心动 '+hearts+' 次'}
$('#heart').onclick=()=>{hearts++;heart();chime('heart');remember('happy27-hearts',hearts)}
heart()
function chapters(){
 const sections=document.querySelectorAll('main>section')
 const seen=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('revealed');seen.unobserve(e.target)}},{rootMargin:'80px'})
 const active=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){for(const link of document.querySelectorAll('nav a')){if(link.hash==='#'+e.target.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}}},{rootMargin:'-12% 0px -50% 0px'})
 for(const s of sections){seen.observe(s);active.observe(s)}
}

