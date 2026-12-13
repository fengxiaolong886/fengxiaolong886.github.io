;(()=>{
const endpoint='https://fengxiaolong886-guestbook.fengxiaolong886.chatgpt.site/messages'
const form=document.querySelector('#guestbook')
const box=form.querySelector('textarea'), send=form.querySelector('[type=submit]')
const notes=form.querySelector('#notes'),feedback=form.querySelector('#feedback'),refresh=form.querySelector('#refreshNotes')
const client=crypto.randomUUID()
const update=()=>{
 form.querySelector('#count').textContent=box.value.length+' / 500'
 box.setCustomValidity(box.value.trim()?'':'请先写下留言内容')
}
box.addEventListener('input',update)
update()
if(location.origin!=='https://fengxiaolong886.github.io'){
 const a=document.createElement('a')
 a.href='https://fengxiaolong886.github.io/#guestbook'
 a.textContent='打开线上主页留言'
 form.replaceChildren(a)
 return
}
let revision=0
function entry(row){
 const el=document.createElement('div'),p=document.createElement('p')
 el.append(new Date(row.created).toLocaleString('zh-CN'))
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
  if(current===revision)notes.replaceChildren(...(messages.length?messages.map(entry):['还没有留言，欢迎写下第一条。']))
 }catch{
  if(current===revision)notes.textContent='留言加载失败，请点击“刷新留言”重试。'
 }finally{refresh.disabled=false}
}
refresh.onclick=loadNotes
form.onsubmit=async e=>{
 e.preventDefault()
 if(send.disabled||!box.value.trim())return
 send.disabled=true
 box.readOnly=true
 feedback.textContent='正在提交…'
 try{
  const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({body:box.value.trim(),client,website:form.elements.website.value}),signal:AbortSignal.timeout(18000)})
  if(r.status===429){feedback.textContent='请勿重复留言，稍后再试。';return}
  if(r.status!==201)throw Error()
  const {message}=await r.json()
  if(!message?.id)throw Error()
  ++revision
  if(!notes.children.length)notes.replaceChildren()
  notes.prepend(entry(message))
  notes.scrollTop=0
  box.value=''
  update()
  feedback.textContent='留言已发布'
 }catch{
  feedback.textContent='未能确认提交结果，请刷新留言后再试。'
 }finally{send.disabled=false;box.readOnly=false}
}
send.disabled=false
loadNotes()
})()
