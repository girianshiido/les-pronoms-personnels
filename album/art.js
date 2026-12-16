// Planche de poses dessinées, coordonnées exprimées en pixels de l'illustration source.
const sheets={}
let brush,previous=''
async function loadAlbum(){
 await Promise.all(['hero','cast','point','hug'].map(async name=>{
  const img=new Image()
  img.src='album/'+name+'.webp'
  await img.decode()
  sheets[name]=img
 }))
 await document.fonts.load('900 55px Nunito')
 brush=stage.getContext('2d')
 brush.scale(2,2)
 brush.imageSmoothingQuality='high'
}

// Chaque pose repose sur la même ligne de taille. Le repère horizontal
// du cou évite que la tête se déplace lorsque le bras se déplie.
const poses={
 hero:[[0,0,270,500],[512,0,782,500],[1024,0,1294,500],
       [0,512,272,1011],[512,512,782,1011],[1024,512,1294,1011]],
 point:[[0,0,192,500],[512,0,672,500],[1024,0,1184,500],
        [0,512,192,1012],[512,512,672,1012],[1024,512,1184,1012]]
}
function speaker(sheet,body,face,x,h){
 const [left,top,cx]=poses[sheet][body]
 const [,fy,fc]=poses[sheet][face]
 const z=h/490
 // La jonction passe dans le cou, sous le menton et au-dessus du col.
 const split=234
 brush.save()
 brush.translate(x,480-h)
 brush.scale(z,z)
 brush.drawImage(sheets[sheet],left,top+split,512,500-split,left-cx,split,512,500-split)
 // Les doigts levés dépassent la ligne du cou. Seule la bande centrale
 // change avec les lèvres. Les deux côtés restent liés au geste du bras.
 const radius=144
 const leftWidth=cx-left-radius
 const rightWidth=left+512-cx-radius
 brush.drawImage(sheets[sheet],left,top,leftWidth,split,left-cx,0,leftWidth,split)
 brush.drawImage(sheets[sheet],fc-radius,fy,2*radius,split,-radius,0,2*radius,split)
 brush.drawImage(sheets[sheet],cx+radius,top,rightWidth,split,radius,0,rightWidth,split)
 brush.restore()
}
function listener(id,x,height){
 const size=height*512/492
 brush.drawImage(sheets.cast,id%3*512,id<3?0:512,512,504,x-size/2,480-height,size,size*504/512)
}
function balloon(word,x,y,tail,scale){
 const ctx=brush
 const w=word.length*15+39
 ctx.save()
 ctx.translate(x,y)
 ctx.scale(scale,scale)
 ctx.fillStyle=index<5?'#d8f6bd':'#c6eaff'
 ctx.lineWidth=4
 ctx.strokeStyle='#fffef6'
 ctx.shadowColor='#37325142'
 ctx.shadowBlur=8
 ctx.shadowOffsetY=6
 ctx.beginPath()
 ctx.moveTo(0,-38)
 ctx.lineTo(-w+38,-38)
 ctx.arc(-w+38,0,38,-Math.PI/2,-Math.PI*1.5,true)
 if(tail==='all'){
  ctx.lineTo(-68,38);ctx.lineTo(-113,63);ctx.lineTo(-36,38)
  ctx.lineTo(-12,38);ctx.lineTo(0,61);ctx.lineTo(12,38)
  ctx.lineTo(36,38);ctx.lineTo(113,63);ctx.lineTo(68,38)
 }else{
  ctx.lineTo(-w+39,38)
  ctx.quadraticCurveTo(-w+28,56,tail,63)
  ctx.quadraticCurveTo(-w+24,69,-w+66,38)
 }
 ctx.lineTo(w-38,38)
 ctx.arc(w-38,0,38,Math.PI/2,-Math.PI/2,true)
 ctx.closePath()
 ctx.fill()
 ctx.shadowColor='transparent'
 ctx.stroke()
 ctx.fillStyle=index<5?'#194d33':'#154c79'
 ctx.textAlign='center'
 ctx.font='900 55px Nunito'
 ctx.fillText(word,0,17)
 ctx.restore()
}
function drawScene(i,word,time,speaking,still){
 if(!brush)return
 const step=time<100||time>3330?0:time<235||time>3140?1:2
 const talking=speaking&&!still
 const lips=talking?(time%320<130?1:2):0
 const blink=!still&&time>1660&&time<1840
 const hug=step===2&&time>780&&time<2850?3:step
 const pulse=still?1:Math.round(20*Math.min(1,time/240,(3900-time)/490))/20
 const key=[i,word,step,lips,blink,hug,pulse].join(':')
 if(previous===key)return
 previous=key
 brush.clearRect(0,0,800,480)
 let bx,by,tail=-81
 if(i===0){
  speaker('hero',step,blink?3:lips,370,396)
  bx=541;by=178
 }else if(i===4){
  listener(0,132,321)
  listener(3,676,307)
  speaker('hero',[0,4,5][step],blink?3:lips,400,358)
  bx=533;by=132;tail=-57
 }else if(i===5){
  const size=490
  brush.drawImage(sheets.hug,hug%2*768,hug<2?0:512,768,500,400-size/2,480-size*490/768,size,size*500/768)
  bx=400;by=108;tail='all'
 }else if(i===1||i===6){
  const group=i===6
  if(group){
   listener(2,588,274)
   listener(1,721,264)
   listener(3,448,254)
  }else listener(1,610,356)
  speaker('point',step,lips,group?104:205,group?344:373)
  bx=group?311:388;by=group?191:175;tail=group?-120:-98
 }else{
  const male=i===2||i===7,plural=i>=7
  listener(0,88,327)
  listener(male?2:3,plural?601:661,plural?231:280)
  if(plural)listener(male?5:4,726,217)
  speaker('point',3+step,3+lips,260,340)
  bx=431;by=183;tail=-97
 }
 balloon(word,bx,by,tail,.84+.16*pulse)
}
