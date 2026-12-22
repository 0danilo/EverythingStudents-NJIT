const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const url = process.env.PRODUCTION_URL
async function run(){
  const browser = await chromium.launch({channel:'chrome'})
  try {
    for (const width of [375,1366]){
      const p = await browser.newPage({viewport:{width,height:width===375?812:850}})
      p.setDefaultTimeout(9000)
      const errors=[]
      p.on('pageerror', e=>errors.push(e.message))
      await p.goto(url)
      const field=name=>p.locator('[name="'+name+'"]')
      const fits=async label=>{
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
          [...document.querySelectorAll('dialog[open],article,.box')].every(el=>el.scrollWidth<=el.clientWidth+1)),label+' overflow')
        console.log(width,label,'fits')
      }
      await p.waitForSelector('dialog[open]')
      await fits('Profile')
      await field('major').fill('<')
      await p.click('dialog .primary')
      await p.waitForSelector('#error:not(:empty)')
      await field('major').fill('Computer Science')
      const year=Number(await field('start').inputValue())
      for(const y of ['',String(year+1)]){
        await field('start').fill(y)
        assert.equal(await field('start').evaluate(el=>el.checkValidity()),false)
      }
      await field('start').fill(String(year-1))
      await field('term').selectOption('Spring')
      await field('housing').selectOption('Dorm resident')
      await p.click('dialog .primary')
      await p.reload()
      await p.waitForSelector('.quick a[href="#Dorm"]')
      assert.match(await p.innerText('.hero'),/Year 2/)
      await p.click('#theme')
      await p.reload()
      await p.waitForSelector('html.dark')
      await p.click('#theme')
      await p.waitForSelector('html:not(.dark)')
      for(const route of ['Home','Food','Study','Classes','Dorm','Calculators','Chat','Saved','Gas']){
        await p.click('nav a[href="#'+route+'"]')
        await p.waitForSelector('nav .active[href="#'+route+'"]')
        if(route!=='Calculators') await p.waitForSelector('#results > *')
        await fits(route)
        if(route==='Home'||route==='Calculators') await p.screenshot({path:route+'-'+width+'.png'})
        if(['Home','Saved','Calculators'].includes(route)) continue
        await p.click('#add')
        await fits(route+' dialog')
        const local=await p.locator('dialog .primary').innerText()==='Save on device'
        if(!local){await p.click('#close');continue}
        const add=async(name,price,stars)=>{
          if(route!=='Chat'){
            await field('title').fill(name)
            await field('rating').selectOption(String(stars))
            if(price){
              for(const invalid of (route==='Gas'?['0','21']:['','-1'])){
                await field('price').fill(invalid)
                assert.equal(await field('price').evaluate(el=>el.checkValidity()),false)
              }
              await field('price').fill(price)
            }else assert.equal(await field('price').isVisible(),false)
          }
          await field('note').fill('   ')
          await p.click('dialog .primary')
          await p.waitForSelector('#error:not(:empty)')
          await field('note').fill('Browser check '+name)
          const response=p.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/posts'))
          await p.click('dialog .primary')
          assert.equal((await response).status(),200)
          await p.getByText('Browser check '+name,{exact:true}).waitFor()
        }
        await add(route,{Food:'7.50',Dorm:'10',Gas:'3.19'}[route],3)
        if(route==='Gas'){
          await p.click('#add')
          await add('Station B','3.29',4)
          await p.selectOption('#sort','Lowest price')
          assert.equal(await p.locator('article h3').first().innerText(),'Gas')
          await p.selectOption('#sort','Top rated')
          assert.equal(await p.locator('article h3').first().innerText(),'Station B')
        }
        if(route==='Chat'){
          await p.click('#profile')
          await field('major').fill('Biology')
          await p.click('dialog .primary')
          await p.waitForSelector('#results > p')
          assert.equal(await p.locator('article').count(),0)
        }
      }
      assert.deepEqual(errors,[])
      await p.close()
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
