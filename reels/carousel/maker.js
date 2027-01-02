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
function draw(i){
 const {input,canvas,btn,warning}=cards[i],c=canvas.getContext('2d')
 const text=input.value.trim(),dark=i===0||i===5
 btn.disabled=!text||text.length>300
 warning.textContent=btn.disabled?(text?'Сократи текст до 300 знаков. ':'Добавь текст слайда. '):''
 $('#zip').disabled=cards.some(x=>x.btn.disabled)
 const wine='#721b32',paper='#fffcf8',peach='#f8ccbd'
 c.fillStyle=dark?wine:[paper,'#f7eee8',paper,peach][i-1];c.fillRect(0,0,1080,1350)
 c.fillStyle=dark?peach:wine;c.font='italic 64px Georgia';c.fillText('0'+(i+1),82,137)
 c.font='32px Arial';c.fillText('/ 06',176,134);c.fillRect(84,181,912,2)
 let lines=[]
 for(let size=i===0?102:76;size>=28;size-=2){
  c.font=(i===0?'italic ':'')+size+'px Georgia, serif'
  lines=[];let line=''
  for(let word of (btn.disabled?'…':text).split(/\s+/)){
   if(c.measureText(line+' '+word).width>892&&line){lines.push(line);line=''}
   if(c.measureText(word).width>892){
    let frag=''
    for(const ch of word){if(c.measureText(frag+ch).width>892){lines.push(frag);frag=''}frag+=ch}
    word=frag
   }
   line+=(line?' ':'')+word
  }
  lines.push(line)
  if(lines.length*size*1.22<=910){
   c.fillStyle=dark?paper:wine
   lines.forEach((v,j)=>c.fillText(v,86,675+(j-(lines.length-1)/2)*size*1.22+size*.28))
   break
  }
 }
 c.fillStyle=dark?peach:wine;c.fillRect(84,1175,912,2)
 if(i<5){c.fillRect(853,1250,140,4);c.strokeStyle=c.fillStyle;c.lineWidth=4;c.beginPath();c.moveTo(958,1220);c.lineTo(995,1252);c.lineTo(958,1284);c.stroke()}
}
cards.forEach((_,i)=>draw(i))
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
