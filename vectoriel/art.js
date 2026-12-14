// Les personnages sont dessinés par rapport au point situé entre leurs chaussures.
const group=(transform,body,attrs='')=>'<g transform="'+transform+'" '+attrs+'>'+body+'</g>'
const at=(x,y,s,body,attrs='')=>group('translate('+x+' '+y+') scale('+s+')',body,attrs)
const oval=(x,y,w,h,c,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" '+extra+'/>'
const disc=(x,y,r,c)=>oval(x,y,r,r,c)
const path=(d,c,stroke='none',w=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const line=(d,c,w)=>path(d,'none',c,w)
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const ink='#30263a',paper='#fffdf2'
function scenery(){
 const cloud=path('M0 0Q-10-25 23-25C33-69 98-59 100-23Q132-28 132 0Z','#ffffffb5')
 const tree=path('M-16 0L-10-156H10L21 0','#9e7961')+line('M0-73L-38-114M0-107L45-155','#9e7961',11)+
 path('M-6-127C-116-91-125-200-85-217C-121-272-67-328-26-311C9-365 97-312 74-261C145-227 91-153 53-164Q36-116-6-127','#86c891')+
 path('M-85-217C-121-272-67-328-26-311C9-365 97-312 74-261Q43-288 27-254Q-13-280-29-238Q-68-259-85-217','#b5dd8e')+
 repeat(9,i=>group('translate('+(i*47%134-68)+' '+(-175-i*37%112)+') rotate('+(i%2?40:-40)+')',oval(0,0,5,11,'#519f77')))
 const flower=line('M0 0V-21M0-5L-9-11','#599a6f',3)+repeat(5,i=>group('translate(0 -20) rotate('+72*i+')',oval(0,-6,4,6,paper)))+disc(0,-20,4,'#ffb03f')
 return at(103,117,.85,cloud)+at(567,95,.56,cloud)+disc(698,86,52,'#fff6bb88')+disc(698,86,40,'#ffdf84')+
 at(670,140,.8,cloud)+line('M154 54q10-2 15 8q5-13 18-13M195 74q8-2 12 5q5-10 14-9','#6495aa',4)+
 path('M-160 330Q70 172 350 310Q680 173 960 296V490H-160','#b5dfbc')+
 at(43,343,1.05,tree)+at(779,337,.91,tree)+
 path('M-160 302Q-84 254-37 288Q23 247 70 306Q128 266 167 327Q257 304 350 352Q510 345 589 321Q616 273 695 291Q751 244 825 279L960 244V480H-160','#77bb8c')+
 path('M-160 343Q126 305 411 332Q729 314 960 329V490H-160','#badd96')+
 path('M-160 395Q211 365 389 384T960 361V490H-160','#d2e89f')+
 oval(403,420,336,47,'#e4efa9')+
 repeat(28,i=>at(i*131%799,350+i*81%128,.4+i%4*.19,line('M-5-3l-5-7M1-4l2-10M6-2l5-5','#89be76',4)))+
 repeat(10,i=>at([17,44,74,114,152,660,698,734,763,789][i],405+i*43%78,.6+i%4*.16,flower))
}
// Teint, cheveux, haut, pantalon et coiffure.
const cast=[
 ['#ffbd91','#733731','#ffb632','#354875','bun'],
 ['#ae6245','#30253a','#3c9994','#343452','curl'],
 ['#f5ac79','#432b37','#5c88cc','#313e59','beard'],
 ['#8c4c39','#2a2033','#d95964','#51365c','puff'],
 ['#ffd0a1','#b25a33','#9263b5','#3b3e62','bob'],
 ['#ffc090','#553646','#df7147','#394c68','short']
]
function face(id,look,speaker){
 const [skin,hair,,,style]=cast[id], woman=[0,3,4].includes(id)
 let back=oval(0,-6,46,49,hair)
 if(style==='bun') back+=disc(-18,-53,25,hair)+line('M-35-55q0-12 14-14M-23-59q5-8 12-7','#a4543a',4)+line('M-37-41q11-10 26-9','#ed8060',7)
 if(style==='bob')back+=path('M-45-8Q-45 30-55 39Q-31 50 0 43Q40 48 52 36Q43 30 45-9',hair)
 if(style==='puff')back+=repeat(10,i=>group('rotate('+i*36+')',disc(0,-46,19,hair)))
 let fringe=path('M-41 2Q-44-44-12-47Q36-58 42-5Q19-8 10-29Q-3-7-41-6',hair)
 if(style==='curl')fringe+=repeat(6,i=>disc(i*13-33,-35+Math.cos(i)*5,15,hair))
 if(!woman&&style!=='curl')fringe+=path('M-30-33Q-50-47-39-55Q-29-47-20-54Q21-75 40-30',hair)
 if(style==='bun'||style==='bob')fringe+=line('M-32-22Q-27-33-10-38M-22-21Q-13-25-8-30','#ffffff30',4)
 return back+[-1,1].map(s=>disc(s*40,6,9,skin)+disc(s*41,7,4,'#a13e343f')+(woman?disc(s*43,15,4,'#ffe273'):'')).join('')+
 at(look*4,0,1,path('M-40-7Q-40-46 0-46Q40-46 40-5L39 13C38 53-33 57-39 16Z',skin)+
 (style==='beard'?path('M-39-5L-31 16Q0 31 30 15L40-6L39 11C40 59-39 59-39 12Z',hair):'')+
 at(look*7,0,1,[-1,1].map(s=>oval(s*23,15,8,4,'#e9565259')+
 line('M'+(s*17-6)+' -6q5-4 12-1',hair,3)).join('')+
 '<g class="eyes">'+[-1,1].map(s=>oval(s*16+look*3,4,3.8,5.6,ink)+disc(s*16+look*3+1,2,1.25,'white')).join('')+'</g>'+
 line('M0 6l2 5-4 1','#90383070',2.6)+
 (speaker?'<g id="mouth">'+path('M-10 20Q0 24 10 20C10 37-10 37-10 20',ink)+path('M-6 30Q0 24 6 30Q0 36-6 30','#ed797b')+'</g>':line('M-8 21Q0 29 8 21',style==='beard'?paper:ink,3))))+fringe
}
function body(id,look,speaker){
 const [skin,hair,shirt,pants]=cast[id]
 return [-1,1].map(s=>group('scale('+s+' 1)',
 path('M-4-119H33L38-19H11L-3-95',pants)+line('M11-24H37','#ffffff55',6)+
 path('M11-17H36Q60-13 54-3H10Z',paper)+line('M11-3H54',ink,4)+line('M34-15l-4 4',shirt,3))).join('')+
 path('M-35-112Q-38-151-35-177Q-35-197-12-199H12Q36-196 35-175L37-112Q2-106-35-112',shirt)+
 path('M-35-172L-22-124Q7-116 36-121L37-111Q2-105-35-111','#36204222')+
 (id===0?line('M-33-146Q0-140 34-146M-33-136Q0-130 34-136',paper,5):id===2?path('M-12-199L0-170L12-199',paper):path('M8-160h18v13l-9 4-9-4Z','#ffffff47'))+
 line('M-16-196Q0-169 16-196','#ffffffaa',6)+line('M0-213V-198',skin,23)+
 '<g class="head">'+at(0,-235,1,face(id,look,speaker))+'</g>'
}
function arm(id,pose){
 const [skin,,shirt]=cast[id]
 const hand=pose==='point'?path('M-3-7Q5-15 12-11L29-11Q36-8 29-4H16Q22 11 8 11L-3 8Z',skin):
 pose==='self'||pose==='open'?path('M-4-9L5-17Q10-20 9-12L22-11Q26-10 24-7H29Q33-5 29-2H31Q34 1 30 3L26 4Q29 7 24 9L7 12L-4 9Z',skin)+line('M16-6H24M18-1H27M17 4H24','#8a362947',1.6):
 oval(5,0,13,10,skin)
 return '<g data-pose="'+pose+'">'+line('',skin,19)+line('',shirt,27)+line('','#ffffff77',4)+'<g>'+hand+'</g></g>'
}
let actors=[]
function actor(id,x,y,scale,look=0,left='rest',right='rest',slide=0){
 const speaker=id===0
 actors.push({x,y,scale,slide})
 const side=(s,p)=>group('scale('+s+' 1)',arm(id,p))
 return at(x,y,scale,oval(0,0,68,9,'#516e4536')+
 (left==='hug'?side(-1,left):'')+(right==='hug'?side(1,right):'')+
 body(id,look,speaker)+(left!=='hug'?side(-1,left):'')+(right!=='hug'?side(1,right):''),'class="actor"')
}
function scene(i,word){
 actors=[]
 let drawing='',bx=0,by=0
 if(i===0){drawing=actor(0,400,448,1.12,0,'self');bx=531;by=137}
 if(i===1){drawing=actor(0,258,443,1.05,1,'rest','point')+actor(1,541,442,1.09,-1);bx=382;by=148}
 if([2,3,7,8].includes(i)){
  const many=i>6,male=i===2||i===7
  drawing=actor(male?2:3,many?558:608,370,.78,1)+
   (many?actor(male?5:4,681,375,.74,-1):'')+
   actor(1,118,448,.96,1)+actor(0,301,449,1,-1,'rest','point')
  bx=415;by=many?112:145
 }
 if(i===4||i===5){
  const hug=i===5
  drawing=actor(1,220,440,.97,1,'rest',hug?'hug':'rest',hug?74:0)+
   actor(3,580,440,.92,-1,hug?'hug':'rest','rest',hug?-74:0)+
   actor(0,400,451,.95,0,hug?'hug':'open',hug?'hug':'open')
  bx=hug?400:510;by=hug?110:119
 }
 if(i===6){
  drawing=actor(2,540,383,.94,-1)+actor(1,672,432,.91,-1)+actor(3,440,449,.88,-1)+actor(0,166,445,1,1,'rest','point')
  bx=306;by=136
 }
 const w=word.length*15+37
 const tail=i===5?'M-20 20L0 48L20 24 M-24 21L-112 52L-65 19 M28 20L115 52L68 16':'M-30 20Q-45 44-81 48Q-59 31-64 8Z'
 const bubble=path(tail,'var(--light)')+'<rect x="'+(-w)+'" y="-36" width="'+(w*2)+'" height="72" rx="36" fill="var(--light)"/>'
 return drawing+at(bx,by,1,'<g id="balloon" style="filter:drop-shadow(0px 4px 0px #243d5726)">'+bubble+'<text y="17" font-size="52" text-anchor="middle" fill="var(--ink)">'+word+'</text></g>')
}
// Coude, poignet et orientation de la main au sommet du geste.
const poses={rest:[49,-141,49,-98,88],point:[77,-166,128,-180,0],self:[57,-137,14,-160,224],open:[69,-145,112,-164,-20],hug:[74,-183,116,-182,14]}
function moveArm(el,t){
 const p=el.dataset.pose
 if(p==='rest')t=0
 const [x,y,a,b,r]=poses[p].map((v,i)=>poses.rest[i]+(v-poses.rest[i])*t)
 const [fore,sleeve,cuff,hand]=el.children
 fore.setAttribute('d','M'+x+' '+y+'L'+a+' '+b)
 sleeve.setAttribute('d','M30 -180L'+x+' '+y)
 const dx=(y+180)*.19,dy=(30-x)*.19
 cuff.setAttribute('d','M'+(x+dx)+' '+(y+dy)+'l'+(-2*dx)+' '+(-2*dy))
 hand.setAttribute('transform','translate('+a+' '+b+') rotate('+r+')')
}
