const express = require('express')
const { Pool } = require('pg')
const path = require('node:path')
const app = express()
const db = process.env.DATABASE_URL ? new Pool({connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 5000}) : null
let ready
async function connect() {
  if (!ready) ready = db.query('CREATE TABLE IF NOT EXISTS campus_posts (id BIGSERIAL PRIMARY KEY, entry JSONB NOT NULL, posted TIMESTAMPTZ DEFAULT now())').catch(e => { ready = null; throw e })
  await ready
}
const categories = ['Food','Study','Classes','Gas','Dorm','Chat']
const valid = (s,n) => typeof s === 'string' && s.trim().length > 0 && s.length <= n && !/[\x00-\x1f<>]/.test(s)
function validate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const {category,title,note,price,rating,year} = body
  if (Object.keys(body).length !== 6 || !categories.includes(category) || !valid(title,60) || !valid(note,240)) return null
  if (category === 'Chat') {
    if (rating !== null || !Number.isInteger(year) || year < 1 || year > 20) return null
  } else if (year !== null || !Number.isInteger(rating) || rating < 1 || rating > 5) return null
  if (['Food','Dorm','Gas'].includes(category)) {
    if (!Number.isFinite(price) || price < 0 || price > 9999 || (category === 'Gas' && (price <= 0 || price > 20)) || Math.abs(price*100 - Math.round(price*100)) > 0.00001) return null
  } else if (price !== null) return null
  return {category,title:title.trim(),note:note.trim(),price,rating,year}
}
app.disable('x-powered-by')
app.use('/api', (req,res,next) => {res.set('Cache-Control','no-store');next()})
app.use(express.json({limit:'4kb'}))
app.use(express.static(path.join(__dirname,'public')))
app.get('/api/posts', async (req,res) => {
  const {category} = req.query
  if (Object.keys(req.query).some(k=>k!=='category') || (category !== undefined && !categories.includes(category))) return res.status(400).json({error:'Choose a valid category.'})
  if (!db) return res.json({shared:false,posts:[]})
  await connect()
  const result = await db.query("SELECT id,entry,posted FROM campus_posts WHERE ($1::text IS NULL OR entry->>'category'=$1) ORDER BY id DESC LIMIT 300",[category || null])
  res.json({shared:true,posts:result.rows.map(r=>({...r.entry,id:r.id,posted:r.posted}))})
})
app.post('/api/posts', async (req,res) => {
  const entry = validate(req.body)
  if (!entry) return res.status(400).json({error:'Check your text, category, rating and price. Avoid blank fields or angle brackets.'})
  if (!db) return res.json({shared:false,post:{...entry,id:require('node:crypto').randomUUID(),posted:new Date()}})
  await connect()
  const result = await db.query('INSERT INTO campus_posts(entry) VALUES ($1) RETURNING id,posted',[entry])
  res.status(201).json({shared:true,post:{...entry,...result.rows[0]}})
})
app.use((err,req,res,next) => {
  if (err.status === 413) return res.status(413).json({error:'This submission is too large.'})
  if (err.status === 400) return res.status(400).json({error:'Invalid JSON.'})
  res.status(503).json({error:'Campus feed unavailable. Try again later.'})
})
if (require.main === module) app.listen(process.env.PORT || 3000,()=>console.log('EverythingStudents is running'))
module.exports = app
