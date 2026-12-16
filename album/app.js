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
 if(mode!=='lesson'&&button!==correctButton)return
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
 const speaking=playing && (playing===$('#word')||playing===correctButton)&&!voice.paused
 drawScene(index,mode==='question'?'?':words[index],time,speaking,reduce.matches)
}
function animate(now){
 if(mode!=='results')paint(now)
 requestAnimationFrame(animate)
}
$('#next').onclick=()=>show(index+1)
$('#prev').onclick=()=>show(index-1)
addEventListener('keydown',e=>{
 if(mode!=='lesson')return
 if(e.key==='ArrowRight')show(index+1)
 if(e.key==='ArrowLeft')show(index-1)
})
let origin=null,swiped=0
main.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null;swiped=0},{passive:true})
main.addEventListener('touchend',e=>{
 if(mode!=='lesson'||!origin)return
 const dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY
 origin=null
 if(Math.abs(dx)>39&&Math.abs(dx)>1.3*Math.abs(dy)){swiped=Date.now();show(index-Math.sign(dx))}
},{passive:true})
main.addEventListener('click',e=>{if(Date.now()-swiped<400)e.stopPropagation()},true)
park.onclick=e=>{if(mode==='lesson'&&!e.target.closest('button'))repeatWord()}
let mode='lesson',lessonIndex=0,deck=[],historyQuiz=[],correctButton=null
const choices=$('#answers'),statusLine=$('#status')
function shuffle(arr){
 const copy=arr.slice()
 for(let n=copy.length-1;n>0;n--){
  const j=Math.floor(Math.random()*(n+1))
  ;[copy[n],copy[j]]=[copy[j],copy[n]]
 }
 return copy
}
function layout(quiz,results=false){
 main.classList.toggle('quiz',quiz)
 $('section').hidden=$('footer').hidden=results
 $('#results').hidden=!results
 $('nav').hidden=$('#play').hidden=$('#dots').hidden=quiz
 choices.hidden=statusLine.hidden=!quiz
 $('#rank').disabled=$('#number').disabled=quiz
 origin=null
}
function play(){
 if(mode==='lesson')lessonIndex=index
 layout(true)
 historyQuiz=[]
 deck=shuffle(words.map((_,i)=>i)).slice(0,8)
 if(deck[0]===index)[deck[0],deck[1]]=[deck[1],deck[0]]
 ask()
}
function ask(){
 stop()
 correctButton=null
 mode='question'
 const target=deck[historyQuiz.length]
 show(target,false)
 statusLine.className=''
 statusLine.textContent='Question '+(historyQuiz.length+1)+' / 8 · Quel pronom ?'
 // Inclure un voisin grammatical oblige à observer le geste ou le nombre.
 const others=words.map((_,i)=>i).filter(i=>i!==target)
 const near=shuffle(others.filter(i=>person[i]===person[target]))[0]
 const third=shuffle(others.filter(i=>i!==near))[0]
 choices.replaceChildren()
 for(const id of shuffle([target,near,third])){
  const button=document.createElement('button')
  button.textContent=words[id]
  if(id===target)correctButton=button
  button.onclick=()=>answer(id,button)
  choices.append(button)
 }
}
function answer(id,button){
 if(mode!=='question'||!choices.contains(button))return
 mode='feedback'
 const good=id===index
 historyQuiz.push({target:index,id})
 for(const option of choices.children)option.disabled=true
 correctButton.classList.add('right')
 if(!good)button.classList.add('wrong')
 statusLine.className=good?'':'error'
 statusLine.textContent=good?'Bravo !':'Erreur · La bonne réponse est « '+words[index]+' ».'
 paint(performance.now())
 if(good)say(clips[index],button)
 setTimeout(()=>historyQuiz.length===deck.length?finish():ask(),good?1000:3000)
}
function finish(){
 stop()
 mode='results'
 layout(true,true)
 const total=historyQuiz.filter(r=>r.id===r.target).length
 $('#score').textContent=total+' / 8'
 $('#review').innerHTML=historyQuiz.map(({id,target})=>id===target?
  '<div>✓ '+words[target]+'</div>':
  '<div class="miss"><s>'+words[id]+'</s> → '+words[target]+'</div>').join('')
 $('h1').focus({preventScroll:true})
}
$('#play').onclick=$('#again').onclick=play
$('#back').onclick=()=>{
 mode='lesson'
 correctButton=null
 layout(false)
 show(lessonIndex,false)
}
show(0)
loadAlbum().then(()=>{
 $('#play').disabled=false
 show(index,false)
 requestAnimationFrame(animate)
 if(!request)repeatWord()
}).catch(()=>{
 park.classList.add('failed')
 park.onclick=()=>location.reload()
})
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  let checked=Date.now()
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden && Date.now()-checked>60000){
    checked=Date.now()
    reg.update().catch(()=>{})
   }
  })
 }).catch(()=>{})
}
