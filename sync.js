const owner='fengxiaolong886', key='public-projects-v1'
const btn=$('#sync'),notice=$('#status')
const curated=new Map(projects.map((p,i)=>[p[0],{p,i}]))
function category(text){
 if(/射频|无线|频谱|5g|\b(nr|rf|rru|radio|ofdm)\b/i.test(text))return cats[1]
 if(/学习|智能|神经网络|\b(ai|llm|learning|ml|gpt)\b/i.test(text))return cats[2]
 if(/交互|可视化|游戏|应用|3d|\b(app|game|visualization)\b/i.test(text))return cats[3]
 return cats[4]
}
function build(rows){
 const items=new Map()
 for(const {name,description,language,topics,has_pages,stargazers_count} of rows){
  if(!/^[a-z0-9_.-]+$/i.test(name)||['.','..',owner+'.github.io'].includes(name.toLowerCase()))continue
  const old=curated.get(name)?.p
  const demo=has_pages ? old?.[4]||'https://'+owner+'.github.io/'+name+'/' : ''
  const text=[name,description,...(topics||[])].join(' ').replace(/_/g,' ')
  items.set(name,[name,old?.[1]||name,old?.[2]||category(text),
   old?.[3]||description||[language,...(topics||[]).slice(0,3)].filter(Boolean).join(' · ')||'',demo,stargazers_count??old?.[5]])
 }
 const rank=p=>curated.get(p[0])?.i??-1
 return [...items.values()].sort((a,b)=>rank(a)-rank(b))
}
let cached=false
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(saved){catalog=build(saved);cached=true}
}catch{}
render()
let syncStatus=()=>tr('syncing')
function showSync(){notice.textContent=syncStatus()}
addEventListener('portfolio-language',showSync)
async function sync(){
 if(btn.disabled)return
 btn.disabled=true
 syncStatus=()=>tr('syncing');showSync()
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),18000)
 try{
  const rows=[]
  for(let page=1;;page++){
   const res=await fetch('https://api.github.com/users/'+owner+'/repos?type=owner&sort=created&per_page=100&page='+page,
    {credentials:'omit',cache:'no-store',signal:controller.signal})
   if(!res.ok)throw new Error([403,429].includes(res.status)?'访问受限':'同步失败')
   const batch=await res.json()
   if(!Array.isArray(batch))throw new Error()
   for(const r of batch){
    if(r.private!==false||r.visibility!=='public'||r.owner?.login!==owner)continue
    const {name,description,language,topics,has_pages,stargazers_count}=r
    rows.push({name,description,language,topics,has_pages,stargazers_count})
   }
   if(batch.length<100)break
  }
  const next=build(rows)
  const before=new Set(catalog.map(p=>p[0]))
  const added=next.filter(p=>!before.has(p[0])).length
  if(JSON.stringify(next)!==JSON.stringify(catalog)){catalog=next;render()}
  try{localStorage.setItem(key,JSON.stringify(rows))}catch{}
  cached=true
  const time=new Date().toTimeString().slice(0,8)
  syncStatus=()=>(added?tr('added').replace('{n}',added):tr('done'))+' · '+time;showSync()
 }catch(e){
  syncStatus=()=>tr(e.message==='访问受限'?'denied':'failed')+' · '+tr(cached?'cached':'default');showSync()
 }finally{
  clearTimeout(timeout)
  btn.disabled=false
 }
}
btn.onclick=sync
sync()
