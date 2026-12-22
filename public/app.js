const $ = s => document.querySelector(s)
const escapeHTML = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const get = (k,d) => JSON.parse(localStorage.getItem('es.'+k) || 'null') ?? d
const save = (k,v) => localStorage.setItem('es.'+k,JSON.stringify(v))
const links = ['Home','Food','Study','Classes','Gas','Dorm','Calculators','Chat','Saved']
const names = ['Home','Food spots','Study spots','Classes','Gas prices','Dorm deals','Calculators','Major chat','Saved']
const nameOf = k => names[links.indexOf(k)]
const priced = k => ['Gas','Food','Dorm'].includes(k)
const sample = [
 ['Study','Quiet library floor','Try a seat away from the elevators for a long reading session.',null,5],
 ['Food','Lunch near campus','Look for a slice and drink combo between classes.',7.5,4],
 ['Classes','Intro to programming','Practice short Python problems before each lab.',null,5],
 ['Dorm','Clip-on reading light','Compare small USB lamps for late-night study sessions.',11,4],
 ['Gas','Sample station A','Regular unleaded · demonstration only',3.29,4],
 ['Study','Campus center lounge','A better fit for group work than silent reading.',null,4],
 ['Food','Breakfast cart','Compare a bagel and coffee with a full breakfast.',5,4],
 ['Dorm','Under-bed storage','Measure bed clearance before shopping.',8.99,5],
 ['Gas','Sample station B','Regular unleaded · demonstration only',3.19,3]
].map(([category,title,note,price,rating],i)=>({category,title,note,price,rating,id:'s'+i,sample:true}))
let profile=get('profile',null), saved=get('saved',[]), posts=[], shared=false, route, timer, serial=0
const fileMode = location.protocol==='file:'
const panel=$('#panel')
const now=new Date()
const current=now.getFullYear()
function year(){
  return Math.max(1,current-Number(profile.start)+1-(profile.term==='Fall' && now.getMonth()<7?1:0))
}
function toast(text){
  $('#toast').textContent=text
  clearTimeout(timer)
  timer=setTimeout(()=>$('#toast').textContent='',4200)
}
function theme(dark){
  document.documentElement.classList.toggle('dark',dark)
  save('dark',dark)
}
theme(get('dark',false))
$('#theme').onclick=()=>theme(!get('dark',false))
function options(values,selected){
  return values.map(v=>`<option ${v===selected?'selected':''}>${escapeHTML(v)}</option>`).join('')
}
function modal(title,fields,label,submit){
  panel.innerHTML=`<div class="row"><h2 id="title">${title}</h2><button aria-label="Close" id="close">✕</button></div>
  <form>${fields}<p id="error" role="alert"></p><button class="primary">${label}</button></form>`
  $('#close').onclick=()=>panel.close()
  panel.querySelector('form').onsubmit=async e=>{
    e.preventDefault()
    const button=e.submitter
    button.disabled=true
    try{
      await submit(Object.fromEntries(new FormData(e.target)))
      panel.close()
      render()
    }catch(err){$('#error').textContent=err.message}
    finally{button.disabled=false}
  }
  panel.showModal()
}
function setup(){
  const p=profile || {}
  modal('Your NJIT profile',`<p>Personalize this browser. You can edit your answers anytime.</p>
  <div class="formgrid"><label>Living situation<select name="housing">${options(['Commuter','Dorm resident'],p.housing)}</select></label>
  <label>Have a car?<select name="car">${options(['No','Yes'],p.car)}</select></label></div>
  <label>College<select name="school"><option>NJIT</option></select></label>
  <label>Major<input required name="major" list="majors" maxlength="60" value="${escapeHTML(p.major||'')}" placeholder="Select or type your major"></label>
  <datalist id="majors">${options(['Software and Data Engineering Technology','Computer Science','Mechanical Engineering','Electrical Engineering','Information Technology','Architecture','Business','Biology','Undecided'])}</datalist>
  <div class="formgrid"><label>First year<input name="start" type="number" required min="${current-19}" max="${current}" value="${p.start||current}"></label>
  <label>First semester<select name="term">${options(['Fall','Spring'],p.term)}</select></label></div>`,'Save profile',data=>{
    data.major=data.major.trim()
    if(!data.major || /[<>]/.test(data.major)) throw Error('Enter your major without angle brackets.')
    save('profile',data)
    profile=data
    toast('Profile saved')
  })
}
$('#profile').onclick=setup
async function request(path,body){
  const res=await fetch('/api/posts'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
  const result=await res.json()
  if(!res.ok) throw Error(result.error||'Request failed.')
  return result
}
function compose(){
  const chat=route==='Chat'
  if(chat&&!profile) return setup()
  const cat=links.slice(1,6).includes(route)?route:'Food'
  modal(chat?'Post to your major':'Add a recommendation',`<p>${shared?'Public post. Avoid personal details.':'Only saved in this browser.'}</p>
  ${chat?`<strong>${escapeHTML(profile.major)} · Year ${year()}</strong>`:`<label>Category<select name="category">${options(links.slice(1,6),cat)}</select></label>
  <label id="subject">Name<input required name="title" maxlength="60"></label>
  <div class="formgrid"><label>Rating<select name="rating">${options([5,4,3,2,1])}</select></label>
  <label id="cost"><span>Price ($)</span><input name="price" type="number" step="0.01" required></label></div>`}
  <label>${chat?'Message':'Your tip'}<textarea rows="3" name="note" maxlength="240" required></textarea></label>`,shared?'Post publicly':'Save on device',async data=>{
    const category=chat?'Chat':data.category
    const entry={category,title:chat?profile.major:data.title.trim(),note:data.note.trim(),price:priced(category)?Number(data.price):null,rating:chat?null:Number(data.rating),year:chat?year():null}
    if(fileMode && (!entry.note || !entry.title || /[<>]/.test(entry.note+entry.title))) throw Error('Fill out all fields without angle brackets.')
    const result=fileMode?{shared:false,post:{...entry,posted:new Date().toISOString(),id:crypto.randomUUID()}}:await request('',entry)
    if(!result.shared) save('posts',[result.post,...get('posts',[])].slice(0,300))
    toast(result.shared?'Posted to campus':'Saved in this browser')
    location.hash=category
  })
  if(!chat){
    const select=panel.querySelector('select')
    select.onchange=()=>{
      const k=select.value,price=$('#cost input')
      $('#cost').style.display=priced(k)?'grid':'none'
      price.disabled=!priced(k)
      price.min=k==='Gas'?0.01:0
      price.max=k==='Gas'?20:9999
      $('#cost span').textContent=k==='Gas'?'Regular ($/gal)':'Price ($)'
      $('#subject input').placeholder={Food:'Restaurant and meal',Study:'Building and floor',Gas:'Station and street',Dorm:'Item and store',Classes:'Course code and name'}[k]
    }
    select.onchange()
  }
}
function card(p){
  const chat=p.category==='Chat'
  const active=saved.includes(p.id)
  return `<article><div class="meta"><span class="tag">${chat?'Year '+p.year:nameOf(p.category)}</span>
  ${chat?'':`<button class="star" data-save="${p.id}" aria-label="Save ${escapeHTML(p.title)}" aria-pressed="${active}">${active?'★':'☆'}</button>`}</div>
  <h3>${escapeHTML(p.title)}</h3><p>${escapeHTML(p.note)}</p>
  <div class="meta"><span>${p.sample?'Example':new Date(p.posted).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</span>
  ${chat?'':`<strong>${p.price!==null?'$'+p.price.toFixed(2)+(p.category==='Gas'?'/gal':'')+' · ':''}★ ${p.rating}/5</strong>`}</div></article>`
}
function list(){
  const query=$('#search').value.toLowerCase().trim()
  const chat=route==='Chat'
  let rows=posts.filter(p=>{
    if(chat) return p.category==='Chat' && profile && p.title.toLowerCase()===profile.major.toLowerCase()
    if(p.category==='Chat') return false
    if(route==='Saved') return saved.includes(p.id)
    return route==='Home'||p.category===route
  }).filter(p=>(p.title+' '+p.note+' '+p.category).toLowerCase().includes(query))
  // Keep illustrative prices out of comparisons once real tips arrive.
  if(priced(route) && rows.some(p=>!p.sample)) rows=rows.filter(p=>!p.sample)
  if($('#sort')?.value==='Top rated') rows.sort((a,b)=>b.rating-a.rating)
  if($('#sort')?.value==='Lowest price') rows.sort((a,b)=>a.price-b.price)
  if(route==='Home'&&!query) rows=rows.slice(0,6)
  $('#results').innerHTML=rows.length?rows.map(card).join(''):`<p>${query?'No matches. Try another search.':chat?'Start the conversation for your major.':'Select a star to save a tip here.'}</p>`
}
function dashboard(){
  const shortcuts=[['Study','✎'],['Food','☕'],[profile?.car==='Yes'?'Gas':profile?.housing==='Dorm resident'?'Dorm':'Classes','⌖'],['Calculators','∑']]
  return `<section class="hero"><small>NJIT &nbsp; / &nbsp; Newark, NJ</small><h1>${profile?'Welcome back!':'Campus in one place.'}</h1>
  <p>${profile?escapeHTML(profile.major)+' · Year '+year()+' · '+profile.housing:'Find a quiet desk, grab a cheap lunch, or share a tip with another Highlander.'}</p>
  <button id="add">＋ &nbsp; Add a recommendation</button></section>
  <div class="quick">${shortcuts.map(([k,i])=>`<a href="#${k}"><i>${i}</i>${nameOf(k)}<span>↗</span></a>`).join('')}</div>`
}
const tools = {
 'Final exam grade':[['Current average (%)','Target (%)','Exam weight (%)'],'(target − current × (1 − weight)) ÷ weight, using weight as a fraction.',(a,b,c)=>{if(!c||Math.max(a,b,c)>100) return 'Use 0–100%, with positive weight.';const x=(b-a*(1-c/100))*100/c;return x>100.000001?'Over 100% needed':Math.max(0,x).toFixed(2)+'% needed'}],
 'Binary storage':[['Mebibytes (MiB)'],'Bytes = MiB × 1,048,576',a=>(a*1048576).toLocaleString()+' bytes'],
 'Ohm’s law':[['Current (A)','Resistance (Ω)'],'Voltage = current × resistance',(a,b)=>(a*b).toFixed(3)+' V'],
 'Travel cost':[['Trip miles','Miles per gallon','Price per gallon ($)'],'Trip cost = miles ÷ MPG × price',(a,b,c)=>b?'$'+(a/b*c).toFixed(2):'MPG must be positive.'],
 'Average speed':[['Distance (m)','Time (s)'],'Speed = distance ÷ time',(a,b)=>b?(a/b).toFixed(2)+' m/s':'Time must be positive.']
}
function calculators(){
  const major=profile?.major||''
  const first=/software|data|computer|information/i.test(major)?'Binary storage':/electrical/i.test(major)?'Ohm’s law':/mechanical|physics/i.test(major)?'Average speed':'Final exam grade'
  $('#page').innerHTML=`<h1>Calculators</h1><p>${major?'Suggested for '+escapeHTML(major):'Choose a formula to get started.'}</p><div class="box">
  <label>Calculator<select id="tool">${options([first,...Object.keys(tools).filter(x=>x!==first)])}</select></label>
  <form id="calc" class="row"></form></div>`
  const select=$('#tool'),form=$('#calc')
  select.onchange=()=>{
    const [fields,formula,compute]=tools[select.value]
    form.innerHTML=`<p style="width:100%">${formula}</p>${fields.map((f,i)=>`<label>${f}<input type="number" min="0" max="1000000000" step="any" required name="v${i}"></label>`).join('')}<button class="primary">Calculate</button><output aria-live="polite"></output>`
    form.oninput=()=>form.querySelector('output').value=''
    form.onsubmit=e=>{e.preventDefault();form.querySelector('output').value=compute(...Array.from(new FormData(form).values(),Number))}
  }
  select.onchange()
}
async function render(){
  const id=++serial
  route=links.includes(location.hash.slice(1))?location.hash.slice(1):'Home'
  $('#profile').textContent=profile?'Year '+year()+' · Profile':'Set up profile'
  $('nav').innerHTML=links.map(k=>`<a href="#${k}" ${k===route?'class="active" aria-current="page"':''}>${nameOf(k)}</a>`).join('')
  $('nav .active').scrollIntoView({inline:'nearest',block:'nearest'})
  window.scrollTo(0,0)
  if(route==='Calculators') return calculators()
  const home=route==='Home', chat=route==='Chat'
  $('#page').innerHTML=`${home?dashboard():''}<div class="row"><h2>${home?'Campus feed':nameOf(route)}</h2>
  ${home||route==='Saved'?'':`<button class="primary" id="add" disabled>${chat?'New message':'＋ Add tip'}</button>`}</div>
  <p id="notice">Loading campus posts…</p>
  <div class="tools"><input type="search" id="search" aria-label="Search" maxlength="80" placeholder="Search ${home?'all campus tips':nameOf(route).toLowerCase()}…">
  ${chat?'<button id="refresh">Refresh chat</button>':`<select aria-label="Sort" id="sort">${options(['Newest','Top rated',...(priced(route)?['Lowest price']:[])])}</select>`}</div>
  <div class="grid" id="results"></div>`
  posts=[]
  $('#search').oninput=list
  if($('#sort')) $('#sort').onchange=list
  if($('#refresh')) $('#refresh').onclick=render
  if($('#add')) $('#add').disabled=true
  try {
    const result=fileMode?{shared:false}:await request(home||route==='Saved'?'':'?category='+route)
    if(id!==serial)return
    shared=result.shared
    posts=[...(shared?result.posts:get('posts',[])),...sample]
    $('#mode').textContent=shared?'Shared campus feed':'Browser-only mode'
    $('#notice').textContent=(chat?(profile?profile.major+' · ':'Set up your profile to join a major. '):'Examples are illustrative. Check prices before you go. ')+(shared?'Posts are public.':'Your posts stay on this device.')
    if($('#add')){
      $('#add').disabled=false
      $('#add').onclick=compose
    }
    list()
  } catch(e){
    $('#notice').textContent='Could not load posts. Refresh to retry.'
  }
}
$('#page').onclick=e=>{
  const id=e.target.dataset.save
  if(!id)return
  saved=saved.includes(id)?saved.filter(v=>v!==id):[...saved,id]
  save('saved',saved)
  list()
}
window.onhashchange=render
render()
if(!profile) setup()
