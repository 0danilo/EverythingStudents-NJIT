// Run only against the published class app. Never create public test posts.
const assert = require('node:assert/strict')
const test = require('node:test')
const origin = process.env.PRODUCTION_URL
if (!origin) throw Error('Set PRODUCTION_URL to the site root.')
const api = origin + '/api/posts'
const sample = {category:'Study',title:'Test room',rating:5,note:'Test only',year:null,price:null}
async function check(path, status, body) {
  const res = await fetch(api+path,body===undefined ? {} : {
    method:'POST',headers:{'Content-Type':'application/json'},
    body: typeof body==='string'?body:JSON.stringify(body)
  })
  assert.equal(res.status,status)
  const json = await res.json()
  if(status>=400) assert.ok(json.error)
  return json
}
test('Production home',async()=>{
  const response = await fetch(origin)
  assert.equal(response.status,200)
  assert.match(await response.text(),/EverythingStudents/)
})
for(const category of ['','Study','Food','Dorm','Gas','Classes','Chat']){
  test('List '+(category||'all'),async()=>{
    const data=await check(category?'?category='+category:'',200)
    assert.equal(typeof data.shared,'boolean')
    assert.ok(Array.isArray(data.posts))
    if(category) assert.ok(data.posts.every(p=>p.category===category))
  })
}
test('Invalid category',()=>check('?category=Bad',400))
test('Invalid JSON',()=>check('',400,'{'))
test('Oversized note',()=>check('',413,{...sample,note:'x'.repeat(5000)}))
for(const rating of [0,6,2.5]) test('Invalid rating '+rating,()=>check('',400,{...sample,rating}))
test('Blank note',()=>check('',400,{...sample,note:'  '}))
test('Invalid price',()=>check('',400,{...sample,category:'Gas',price:-1}))
test('Browser-only round trip',async t=>{
  const {shared}=await check('',200)
  if(shared !== false) return t.skip('Do not post fixtures into shared feeds')
  const {post}=await check('',200,sample)
  assert.ok(post.id)
  assert.equal(post.title,sample.title)
})
