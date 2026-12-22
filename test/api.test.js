const {test,before,after} = require('node:test')
const assert = require('node:assert/strict')
delete process.env.DATABASE_URL
const app = require('../server')
let server, base
before(async()=>{
  await new Promise(resolve=>{server=app.listen(0,'127.0.0.1',resolve)})
  base='http://127.0.0.1:'+server.address().port
})
after(()=>server.close())
const tip={category:'Food',title:'Lunch',price:6.75,note:'Try the combo.',year:null,rating:4}
const post=body=>fetch(base+'/api/posts',{method:'POST',headers:{'Content-Type':'application/json'},body:typeof body==='string'?body:JSON.stringify(body)})
test('Home page',async()=>assert.match(await (await fetch(base)).text(),/EverythingStudents/))
test('List by category',async()=>assert.deepEqual(await (await fetch(base+'/api/posts?category=Study')).json(),{shared:false,posts:[]}))
test('Unknown category',async()=>assert.equal((await fetch(base+'/api/posts?category=Unknown')).status,400))
test('Return validated tip',async()=>assert.equal((await (await post(tip)).json()).post.price,6.75))
test('Accept chat',async()=>assert.equal((await post({...tip,category:'Chat',year:1,rating:null,price:null})).status,200))
for(const [key,value] of [['title',' '],['note','x'.repeat(241)],['note','<script>'],['price',-1],['price','6'],['price',3.456],['rating',6],['rating',1.5],['category','Other'],['year',1],['unexpected',1]]){
  test('Reject '+key+' '+String(value).slice(0,8),async()=>assert.equal((await post({...tip,[key]:value})).status,400))
}
test('Malformed JSON',async()=>assert.equal((await post('{')).status,400))
test('Empty body',async()=>assert.equal((await post('')).status,400))
test('Oversize request',async()=>assert.equal((await post({...tip,note:'x'.repeat(5000)})).status,413))
