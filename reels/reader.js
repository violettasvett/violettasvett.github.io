const $=q=>document.querySelector(q), rows=[...document.querySelectorAll('article[data-cat]')], key='violetta-v21-'+document.body.className
let timer
function notice(msg){clearTimeout(timer);$('[role=status]').textContent=msg;timer=setTimeout(()=>$('[role=status]').textContent='',2500)}
async function copyText(node){
 const text=node.tagName==='TEXTAREA'?node.value:node.innerText
 try{await navigator.clipboard.writeText(text)}catch{
  const area=document.createElement('textarea')
  area.value=text;area.style.cssText='position:fixed;top:0;opacity:0'
  document.body.append(area);area.select()
  let ok=false
  try{ok=document.execCommand('copy')}finally{area.remove()}
  if(!ok){getSelection().selectAllChildren(node);return notice('Текст выделен. Выбери «Копировать».')}
 }
 notice('Скопировано')
}
document.querySelectorAll('.copy').forEach(b=>b.onclick=()=>copyText(b.parentNode.querySelector('.text')))
if(rows.length){
 const sel=$('select'),search=$('input'),fav=$('#fav'),pick=$('#pick')
 const norm=s=>s.toLowerCase().replaceAll('ё','е').trim()
 let only=false,last,stars=new Set()
 try{stars=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
 for(const c of new Set(rows.map(r=>r.dataset.cat)))sel.add(new Option(c,c))
 function paint(r){const b=r.querySelector('.star'),on=stars.has(r.id);b.textContent=on?'★':'☆';b.setAttribute('aria-pressed',on)}
 function update(){
  let count=0
  for(const r of rows){
   r.hidden=!!((only&&!stars.has(r.id))||(sel.value&&sel.value!==r.dataset.cat)||!r.dataset.search.includes(norm(search.value)))
   if(!r.hidden)count++
  }
  fav.setAttribute('aria-pressed',only);pick.disabled=!count
  $('output').textContent=count?'Найдено '+count+' из '+rows.length:only?'Здесь пока пусто. Сними фильтр или добавь ★.':'Нет совпадений. Попробуй другое слово.'
 }
 function resetView(){update();scrollTo(0,$('.tools').offsetParent===document.body?document.querySelector('header').getBoundingClientRect().bottom+scrollY:0)}
 for(const r of rows){
  r.dataset.search=norm(r.textContent);paint(r)
  r.querySelector('.star').onclick=()=>{
   if(stars.has(r.id))stars.delete(r.id);else stars.add(r.id)
   try{localStorage.setItem(key,JSON.stringify([...stars]))}catch{notice('Избранное доступно до закрытия страницы')}
   paint(r);update()
  }
 }
 search.oninput=sel.onchange=resetView
 fav.onclick=()=>{only=!only;resetView()}
 $('#all').onclick=()=>{only=false;search.value=sel.value='';resetView()}
 pick.onclick=()=>{
  const visible=rows.filter(r=>!r.hidden)
  let choices=visible.filter(r=>r!==last)
  last?.classList.remove('chosen');last=choices[Math.floor(Math.random()*choices.length)]||visible[0]
  last.classList.add('chosen');last.scrollIntoView()
 }
 update()
}
