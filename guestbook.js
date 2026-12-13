;(()=>{
const endpoint='https://fengxiaolong886-guestbook.fengxiaolong886.chatgpt.site/messages'
const form=document.querySelector('#guestbook')
const box=form.querySelector('textarea'), send=form.querySelector('[type=submit]')
const notes=form.querySelector('#notes'),feedback=form.querySelector('#feedback'),refresh=form.querySelector('#refreshNotes')
const client=crypto.randomUUID()
const update=()=>{
 form.querySelector('#count').textContent=box.value.length+' / 500'
 box.setCustomValidity(box.value.trim()?'':tr('required'))
}
box.addEventListener('input',update)
update()
if(location.origin!=='https://fengxiaolong886.github.io'){
 const a=document.createElement('a')
 a.href='https://fengxiaolong886.github.io/#guestbook'
 a.textContent=tr('online');addEventListener('portfolio-language',()=>a.textContent=tr('online'))
 form.replaceChildren(a)
 return
}
let revision=0
function say(el,key){el.dataset.key=key;el.textContent=tr(key)}
say(notes,'loading')
addEventListener('portfolio-language',()=>{
 update()
 for(const el of [feedback,notes])if(el.dataset.key)say(el,el.dataset.key)
 for(const el of notes.querySelectorAll('time'))el.textContent=new Date(+el.dataset.date).toLocaleString(locale)
})
function entry(row){
 const el=document.createElement('div'),p=document.createElement('p')
 const time=document.createElement('time');time.dataset.date=row.created;time.textContent=new Date(row.created).toLocaleString(locale);el.append(time)
 p.textContent=row.body
 el.append(p)
 return el
}
async function loadNotes(){
 const current=++revision
 refresh.disabled=true
 try{
  const r=await fetch(endpoint,{cache:'no-store',signal:AbortSignal.timeout(15000)})
  if(!r.ok)throw Error()
  const {messages}=await r.json()
  if(current===revision){delete notes.dataset.key;if(messages.length)notes.replaceChildren(...messages.map(entry));else say(notes,'first')}
 }catch{
  if(current===revision)say(notes,'loadFail')
 }finally{refresh.disabled=false}
}
refresh.onclick=loadNotes
form.onsubmit=async e=>{
 e.preventDefault()
 if(send.disabled||!box.value.trim())return
 send.disabled=true
 box.readOnly=true
 say(feedback,'sending')
 try{
  const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({body:box.value.trim(),client,website:form.elements.website.value}),signal:AbortSignal.timeout(18000)})
  if(r.status===429){say(feedback,'limit');return}
  if(r.status!==201)throw Error()
  const {message}=await r.json()
  if(!message?.id)throw Error()
  ++revision
  if(!notes.children.length)notes.replaceChildren()
  delete notes.dataset.key;notes.prepend(entry(message))
  notes.scrollTop=0
  box.value=''
  update()
  say(feedback,'sent')
 }catch{
  say(feedback,'unsure')
 }finally{send.disabled=false;box.readOnly=false}
}
send.disabled=false
loadNotes()
})()
