const example=[
 'Как снять Reels, когда дома шумно?',
 'Не жди тишины, чтобы включить камеру. Сначала сними то, что хочешь показать.',
 'Запиши три кадра по 3–5 секунд. Например, как открываешь блокнот, пишешь тему и ставишь телефон на штатив.',
 'Соедини кадры в редакторе и выключи исходный звук. Когда станет тихо, запиши голос поверх видео.',
 'Тишины так и нет? Добавь по одной фразе на кадр. «Выбираю тему» → «Пишу три тезиса» → «Ставлю телефон».',
 'Попробуй сегодня снять один процесс без слов. Какие три момента помогут зрителю понять, что ты делаешь?'
]
const fields=['who','topic','caption'].map(id=>$('#'+id))
for (const el of fields){
 const box=document.createElement('div')
 box.className='paper value';el.after(box)
 el.addEventListener('input',()=>box.textContent=el.value)
 box.textContent=el.value
}
function promptText(){
 const [who,topic]=fields.map(x=>x.value.trim())
 const out=$('#prompt')
 out.textContent='Подготовь текст карусели для Instagram.\nДля кого — '
 const mark=t=>{const el=document.createElement('mark');el.textContent=t;out.append(el)}
 mark(who||'[кто читает]');out.append('.\nМоя заметка — ');mark(topic||'[тема и советы]')
 out.append('\nДай ровно шесть строк с номерами от 1. до 6. На каждой строке только текст одной картинки, без названия слайда и разметки.\n1. Вопрос для обложки до 9 слов.\n2. Знакомая ситуация.\n3. Первый шаг.\n4. Второй шаг.\n5. Конкретный пример.\n6. Предложи действие на сегодня.\nДо 22 слов на слайд. Пиши простыми словами. Не придумывай мой опыт и цифры. Седьмую строку начни со слова «Подпись:» и добавь 1–2 предложения с вопросом читателю. Без вступления и пояснений.')
 $('#idea .copy').disabled=!who||!topic
}
fields.slice(0,2).forEach(x=>x.oninput=promptText);promptText()
const cards=example.map((t,i)=>{
 const box=document.createElement('div'),num='0'+(i+1)
 box.innerHTML='<canvas width="1080" height="1350" aria-label="Слайд '+num+'"></canvas><label for="s'+i+'">Текст '+num+'</label><textarea rows="4" id="s'+i+'"></textarea><small></small><button>Скачать '+num+' · PNG</button>'
 $('#slides').append(box)
 const input=box.querySelector('textarea'),canvas=box.querySelector('canvas'),btn=box.querySelector('button')
 input.value=t;input.oninput=()=>{draw(i);$('#mode').textContent='Текст можно менять под каждым слайдом.'}
 btn.onclick=async()=>save(await png(canvas),'slide-'+num+'.png')
 return {input,canvas,btn,warning:box.querySelector('small')}
})
const styles=['Минимализм','Журнал','Плакат']
const palettes=[
 ['Океан','#102E52','#ECF6FF','#82CCFF'],
 ['Шалфей','#153F38','#F1F8EF','#A8DFB4'],
 ['Ирис','#34215B','#F6F2FF','#C9B3FF'],
 ['Графит','#202227','#F5F6F8','#C9CFD9'],
 ['Лайм','#192711','#F7F9EE','#D1FA54']
]
let layout=0, palette=0
function options(id,items,choose){
 const group=$(id)
 items.forEach((value,i)=>{
  const b=document.createElement('button')
  b.type='button'
  if(id==='#layouts'){
   const sample=document.createElement('canvas')
   sample.width=216;sample.height=270;sample.setAttribute('aria-hidden','true')
   b.append(sample,value)
  }else{
   const strip=document.createElement('span')
   for(const color of value.slice(1)){
    const chip=document.createElement('i');chip.style.background=color;strip.append(chip)
   }
   b.append(strip,value[0])
  }
  b.setAttribute('aria-pressed',String(i===0))
  b.onclick=()=>{
   for(const item of group.children)item.setAttribute('aria-pressed',String(item===b))
   choose(i);refresh()
  }
  group.append(b)
 })
}
function render(canvas,text,i,style){
 const c=canvas.getContext('2d')
 c.save();c.scale(canvas.width/1080,canvas.height/1350)
 const [,ink,paper,accent]=palettes[palette]
 const dark=style===0?i===5:i===0||i===5
 const bg=dark?ink:(i===2||style===2&&i===4?accent:paper)
 const fg=dark?paper:ink,detail=dark?accent:ink
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function type(str,x,y,font,color,align='left'){
  c.textAlign=align;c.font=font;c.fillStyle=color;c.fillText(str,x,y)
 }
 function disc(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 const n='0'+(i+1)
 rect(0,0,1080,1350,bg)
 if(style===0){
  for(const x of [88,992])for(const y of [100,1250]){
   rect(x-12,y,26,2,fg);rect(x,y-12,2,26,fg)
  }
  type(n+'   /   06',540,115,'36px Arial',fg,'center')
  for(let k=0;k<6;k++)disc(440+k*40,1247,k===i?12:5,fg)
 }else if(style===1){
  type(n,72,232,'italic 230px Georgia, serif',detail)
  type('из 06',992,225,'48px Georgia, serif',fg,'right')
  rect(86,278,908,3,fg);rect(86,1190,908,2,fg)
  for(let j=0;j<6;j++)rect(86+j*154,1217,138,j===i?18:3,detail)
 }else{
  const face=dark?accent:ink
  rect(80,87,212,90,face)
  type(n+' / 06',186,147,'bold 41px Arial',dark?ink:paper,'center')
  c.save();c.translate(888,160);c.rotate(i*.28)
  for(let j=0;j<8;j++){rect(-116,-13,232,26,face);c.rotate(Math.PI/8)}
  c.restore()
  for(let j=0;j<3;j++){
   c.beginPath();c.lineWidth=28;c.strokeStyle=face
   c.moveTo(-40,1200+j*52)
   for(let x=-40;x<1100;x+=180)c.quadraticCurveTo(x+90,1200+j*52+(x%360===140?86:-86),x+180,1200+j*52)
   c.stroke()
  }
 }
 const maxWidth=style===0?866:906
 const height=[910,810,802][style]
 const middle=[675,732,710][style]
 const font=['Arial, sans-serif','Georgia, serif','Arial, sans-serif'][style]
 const weight=style===2?'bold ':style===1&&(i===0||i===5)?'italic ':''
 const lineRatio=[1.22,1.14,1.09][style]
 const words=text.split(/\s+/)
 for(let size=(i===0?110:86);size>=20;size-=2){
  c.font=weight+size+'px '+font
  let lines=[],line=''
  for(const word of words){
   const next=line?line+' '+word:word
   if(c.measureText(next).width<=maxWidth){line=next;continue}
   if(line)lines.push(line)
   line=''
   for(const ch of word){
    if(c.measureText(line+ch).width>maxWidth){lines.push(line);line=''}
    line+=ch
   }
  }
  if(line)lines.push(line)
  const step=size*lineRatio
  if(step*lines.length>height)continue
  if(lines.length>1&&lines.at(-1).length<5&&size>60&&size>(i===0?100:78))continue
  c.textAlign=style===0?'center':'left';c.fillStyle=fg
  lines.forEach((v,j)=>c.fillText(v,style===0?540:86,middle+(j-(lines.length-1)/2)*step+size*.3))
  break
 }
 c.restore()
}
function draw(i){
 const {input,canvas,btn,warning}=cards[i],text=input.value.trim()
 btn.disabled=!text||text.length>300
 warning.textContent=btn.disabled?(text?'Сократи текст до 300 знаков. ':'Добавь текст слайда. '):''
 $('#zip').disabled=cards.some(x=>x.btn.disabled)
 render(canvas,btn.disabled?'…':text,i,layout)
 if(i===0)document.querySelectorAll('#layouts canvas').forEach((el,k)=>render(el,btn.disabled?'…':text,0,k))
 const thumb=$('#overview').children[i]
 thumb.getContext('2d').drawImage(canvas,0,0,thumb.width,thumb.height)
}
function refresh(){
 cards.forEach((_,i)=>draw(i))
 $('#selection').textContent=styles[layout]+' · '+palettes[palette][0]
}
options('#layouts',styles,i=>layout=i)
options('#palettes',palettes,i=>palette=i)
for(const card of cards){
 const t=document.createElement('canvas');t.width=224;t.height=280
 $('#overview').append(t)
}
refresh()
$('#apply').onclick=()=>{
 const raw=$('#answer').value.replace(/\*\*/g,'').trim()
 const parts=raw.replace(/^7[.):]\s*(?=подпись)/im,'').split(/^\s*подпись(?: к (?:посту|публикации))?\s*[:—-]\s*/im)
 const values=parts[0].trim().split(/\n+/).map(s=>s.trim().replace(/^(?:слайд\s*)?\d+[.):—-]\s*/i,'')).filter(Boolean)
 if(values.length!==6||values.some(t=>t.length>300)){
  $('#error').textContent='Нужно шесть строк до 300 знаков каждая. Убери вступление и начни подпись с «Подпись:». Или замени пример вручную под картинками в шаге 4.'
  return
 }
 $('#error').textContent=''
 values.forEach((t,i)=>{cards[i].input.value=t;draw(i)})
 fields[2].value=parts.slice(1).join(' ').trim();fields[2].dispatchEvent(new Event('input'))
 $('#mode').textContent='Твои картинки готовы. Проверь формулировки и при необходимости поправь их под картинками.'+(fields[2].value?'':' Подпись добавь вручную после шестого слайда.')
 $('#result').scrollIntoView()
}
$('#copyCaption').onclick=()=>copyText(fields[2])
fields[2].addEventListener('input',()=>$('#copyCaption').disabled=!fields[2].value.trim())
const png=canvas=>new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
function save(blob,name){
 const link=document.createElement('a');link.download=name;link.href=URL.createObjectURL(blob)
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
// Uncompressed ZIP, UTF-8 filenames, little-endian records.
const u16=n=>new Uint8Array([n,n>>>8]),u32=n=>new Uint8Array([n,n>>>8,n>>>16,n>>>24])
const table=Array.from({length:256},(_,x)=>{for(let i=0;i<8;i++)x=x&1?(x>>>1)^0xedb88320:x>>>1;return x})
$('#zip').onclick=async()=>{
 const files=[],dir=[]
 let offset=0
 const pictures=await Promise.all(cards.map(x=>png(x.canvas)))
 for(const [i,pic] of pictures.entries()){
  const data=new Uint8Array(await pic.arrayBuffer()),name=new TextEncoder().encode('slide-0'+(i+1)+'.png')
  let crc=-1
  for(const x of data)crc=(crc>>>8)^table[(crc^x)&255]
  const meta=[u16(20),u16(2048),u16(0),u16(0),u16(33),u32(~crc),u32(data.length),u32(data.length),u16(name.length),u16(0)]
  const entry=new Blob([u32(0x04034b50),...meta,name,data])
  files.push(entry);dir.push(new Blob([u32(0x02014b50),u16(20),...meta,new Uint8Array(10),u32(offset),name]))
  offset+=entry.size
 }
 const index=new Blob(dir)
 save(new Blob([...files,index,u32(0x06054b50),u32(0),u16(6),u16(6),u32(index.size),u32(offset),u16(0)],{type:'application/zip'}),'carousel.zip')
}
const sampleCaption=fields[2].defaultValue
$('#demo').onclick=()=>{
 if($('#answer').value.trim()&&!confirm('Заменить текст в поле ответа готовым примером?'))return
 $('#answer').value=example.map((t,i)=>(i+1)+'. '+t).join('\n')+'\nПодпись: '+sampleCaption
 $('#error').textContent='Пример вставлен. Теперь нажми «Собрать слайды».'
}
