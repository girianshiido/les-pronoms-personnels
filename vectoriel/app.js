const $=q=>document.querySelector(q)
const words='je tu il elle on nous vous ils elles'.split(' ')
const person=[1,2,3,3,3,1,2,3,3]
const descriptions=['La femme pose la main sur sa poitrine.','La femme montre l’homme à qui elle parle.','Elle parle à son voisin et montre un autre homme.','Elle parle à son voisin et montre une autre femme.','Elle inclut ses deux amis dans son geste.','Les trois amis se serrent les uns contre les autres.','Elle s’adresse aux trois personnes qui la regardent.','Elle parle à son voisin et montre deux hommes.','Elle parle à son voisin et montre deux femmes.']
const stage=$('#stage'),main=$('main'),park=$('#park')
const soundIcon='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M3 11H9L16 5Q18 4 18 7V25Q18 28 16 27L9 21H3Q1 21 1 19V13Q1 11 3 11"/><path class="waves" d="M22 11Q26 16 22 21M26 6Q34 16 26 26" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/></svg>'
for(const b of document.querySelectorAll('#rank,#word,#number'))b.insertAdjacentHTML('beforeend',soundIcon)
let index=0, start=0,people=[],mouth,balloon,playing,request=0
const voice=new Audio()
const clips=['je','tu','il','elle','on','nous','vous','il','elle']
const audioPath=key=>'audio/'+key+'.wav'
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function stop(){
 request++
 voice.pause()
 playing?.classList.remove('sounding')
 playing=null
}
function say(key,button){
 stop()
 const token=request
 voice.src=audioPath(key)
 voice.onplaying=()=>{
  if(request!==token)return
  playing=button
  button.classList.add('sounding')
  if(button===$('#word'))start=performance.now()
 }
 voice.onended=stop
 voice.play().catch(()=>{if(token===request)stop()})
}
function repeatWord(){say(clips[index],$('#word'))}
$('#word').onclick=repeatWord
$('#number').onclick=()=>say(index<5?'singulier':'pluriel',$('#number'))
$('#rank').onclick=()=>say(person[index],$('#rank'))
const background=scenery()
function show(next,read=true){
 index=(next+9)%9
 const p=person[index],word=words[index]
 main.classList.toggle('plural',index>=5)
 $('#number span').textContent=index<5?'Singulier':'Pluriel'
 $('#rank span').innerHTML=p+'<sup>'+(p===1?'re':'e')+'</sup> personne'
 $('#rank').setAttribute('aria-label',['','Première','Deuxième','Troisième'][p]+' personne')
 $('#word span').textContent=word
 $('#dots').innerHTML=repeat(9,j=>j===index?'<i class="active"></i>':'<i></i>')
 stage.setAttribute('aria-label',descriptions[index])
 stage.innerHTML=background+scene(index,word)
 people=[...stage.querySelectorAll('.actor')].map((node,j)=>({...actors[j],node,eyes:node.querySelector('.eyes'),head:node.querySelector('.head'),arms:node.querySelectorAll('[data-pose]')}))
 balloon=$('#balloon')
 mouth=$('#mouth')
 start=performance.now()
 paint(start)
 if(read)repeatWord()
}
function ease(t){return (1-Math.cos(Math.PI*Math.min(1,Math.max(0,t))))/2}
function paint(now){
 const time=(now-start)%3500
 const t=reduce.matches?1:ease(time/420)-ease((time-2220)/780)
 people.forEach(({node,eyes,head,arms,slide,x,y,scale},j)=>{
  if(slide)node.setAttribute('transform','translate('+(x+slide*t)+' '+y+') scale('+scale+')')
  const blink=!reduce.matches&&((now+j*971)%3920)<120
  eyes.setAttribute('transform',blink?'translate(0 4) scale(1 .1)':'')
  head.setAttribute('transform',reduce.matches?'':'translate(0 '+(Math.sin(now*.003+j)*1.6)+') rotate('+(slide?Math.sign(slide)*t*6:0)+' 0 -210)')
  arms.forEach(arm=>moveArm(arm,t))
 })
 const speaking=playing===$('#word')&&!voice.paused
 const open=speaking? .5+.5*Math.abs(Math.sin(voice.currentTime*15)): .25
 mouth.setAttribute('transform','translate(0 21) scale(1 '+open+') translate(0 -21)')
 balloon.setAttribute('transform','scale('+(reduce.matches?1:.78+.22*ease(time/240)-.22*ease((time-2450)/550))+')')
 balloon.style.opacity=reduce.matches?1:1-ease((time-2500)/500)+ease((time-3350)/150)
}
let last=0
function animate(now){
 if(now-last>30){paint(now);last=now}
 requestAnimationFrame(animate)
}
$('#next').onclick=()=>show(index+1)
$('#prev').onclick=()=>show(index-1)
addEventListener('keydown',e=>{
 if(e.key==='ArrowRight')show(index+1)
 if(e.key==='ArrowLeft')show(index-1)
})
let origin=null,swiped=0
main.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null;swiped=0},{passive:true})
main.addEventListener('touchend',e=>{
 if(!origin)return
 const dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY
 origin=null
 if(Math.abs(dx)>39&&Math.abs(dx)>1.3*Math.abs(dy)){swiped=Date.now();show(index-Math.sign(dx))}
},{passive:true})
main.addEventListener('click',e=>{if(Date.now()-swiped<400)e.stopPropagation()},true)
park.onclick=e=>{if(!e.target.closest('button'))repeatWord()}
show(0)
requestAnimationFrame(animate)
repeatWord()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
