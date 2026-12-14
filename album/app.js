const $=q=>document.querySelector(q)
const words='je tu il elle on nous vous ils elles'.split(' ')
const person=[1,2,3,3,3,1,2,3,3]
const descriptions=['La femme pose la main sur sa poitrine.','La femme montre l’homme à qui elle parle.','Elle parle à son voisin et montre un autre homme.','Elle parle à son voisin et montre une autre femme.','Elle inclut ses deux amis dans son geste.','Les trois amis se serrent les uns contre les autres.','Elle s’adresse aux trois personnes qui la regardent.','Elle parle à son voisin et montre deux hommes.','Elle parle à son voisin et montre deux femmes.']
const stage=$('#stage'),main=$('main'),park=$('#park')
const soundIcon='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M3 11H9L16 5Q18 4 18 7V25Q18 28 16 27L9 21H3Q1 21 1 19V13Q1 11 3 11"/><path class="waves" d="M22 11Q26 16 22 21M26 6Q34 16 26 26" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/></svg>'
for(const b of document.querySelectorAll('#rank,#word,#number'))b.insertAdjacentHTML('beforeend',soundIcon)
let index=0, start=0,playing,request=0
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
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("")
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
 start=performance.now()
 paint(start)
 if(read)repeatWord()
}
function paint(now){
 const time=reduce.matches?900:(now-start)%3900
 const speaking=playing===$('#word')&&!voice.paused
 drawScene(index,words[index],time,speaking,reduce.matches)
}
function animate(now){
 paint(now)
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
loadAlbum().then(()=>{
 show(index,false)
 requestAnimationFrame(animate)
 if(!request)repeatWord()
}).catch(()=>{
 park.classList.add('failed')
 park.onclick=()=>location.reload()
})
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js?album-4',{updateViaCache:'none'})
