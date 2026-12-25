// Run from the repository root with Playwright installed separately.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {createServer} = require('node:http');
const {readFileSync} = require('node:fs');
const {extname} = require('node:path');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'};
const server=createServer((req,res)=>{
  const file=req.url.slice('/cinder/'.length)||'index.html';
  if (!req.url.startsWith('/cinder/')|| !/^[\w-]+\.(html|js|css|svg)$/.test(file)) return res.writeHead(404).end();
  res.setHeader('Content-Type',types[extname(file)]);
  res.end(readFileSync('docs/'+file));
});
(async()=>{
  const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
  try {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const root='http://127.0.0.1:'+server.address().port+'/cinder/';
    const faults=[];
    for (const width of [1366,390,320]) {
      const page=await browser.newPage({viewport:{width,height:width===320?640:844},hasTouch:width<600});
      page.setDefaultTimeout(4500);
      page.on('pageerror',err=>faults.push(String(err)));
      await page.route('**/*',route=>{
        const url=route.request().url();
        if(url.startsWith(root)) return route.continue();
        if(!url.startsWith('https://m.media-amazon.com/images/')) faults.push(url);
        return route.abort();
      });
      const click=s=>page.locator(s).first().click();
      const title=()=>page.locator('main h1').first().innerText();
      const data=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('cinder.browser.v1')));
      const nav=async to=>{
        await click('nav a[href="#'+to+'"]');
        await page.waitForSelector('nav a[href="#'+to+'"][aria-current]');
      };
      const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth===window.innerWidth);
      await page.goto(root);
      assert.equal(await title(),'Tenet');
      assert.ok(await fits());
      assert.ok(await page.locator('.sheet0 .print img').evaluate(e=>e.naturalWidth>0));
      await click('.bookmark');await nav('watchlist');
      assert.equal(await page.locator('.tile b').innerText(),'Tenet');
      await nav('discover');await click('.grade.Good');
      assert.equal(await title(),'Palm Springs');
      assert.equal((await data()).list.length,0);
      await click('[aria-label="Undo last change"]');
      assert.equal(await title(),'Tenet');
      assert.equal((await data()).list.length,1);
      await click('.grade.Good');await click('.grade.Okay');await click('.grade.Bad');
      await page.reload();assert.equal(await title(),'The Invisible Man');
      await click('[data-action="skip"]');
      assert.equal(Object.keys((await data()).ratings).length,3);
      await nav('foryou');assert.equal(await page.locator('.tile').count(),21);
      assert.equal(await page.locator('.tile[data-id="tt6723592"]').count(),0);
      await nav('ratings');assert.equal(await page.locator('.tile').count(),3);
      assert.ok(await page.locator('meter').count()>2);
      await click('[data-action="gradeFilter"][data-rating="Okay"]');
      await click('.tile');
      await click('dialog .grade.Good');
      assert.equal((await data()).ratings.tt9484998,'Good');
      await click('#search');await page.locator('#query').fill('zz-no-such-film');assert.equal(await page.locator('.result').count(),0);
      await page.locator('#query').fill('christopher nolan');await click('.result');
      await click('dialog [data-rating="remove"]');
      assert.ok(!(await data()).ratings.tt6723592);
      await nav('discover');await click('.filter');await click('[data-genre="Sport"]');
      await click('[data-action="apply"]');await click('[data-action="skip"]');await click('[data-action="revisit"]');
      await click('.filter');await click('[data-action="resetDraft"]');await click('[data-action="apply"]');
      const was=await title();await click('.shuffle');assert.notEqual(was,await title());
      await click('a[href="#browse"]');await page.waitForSelector('#genre');
      const n=await page.evaluate(()=>window.CinderFilms.length);
      assert.equal(await page.locator('.tile').count(),n);
      await page.selectOption('#genre',{label:'Comedy'});
      assert.ok(await page.locator('.tile').count()<n);
      await click('.tile');assert.ok(await page.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
      await page.keyboard.press('Escape');await page.reload();
      assert.equal(await page.locator('.tile').count(),n);assert.ok(await fits());
      await page.evaluate(()=>localStorage.setItem('cinder.browser.v1',JSON.stringify({ratings:Object.fromEntries(window.CinderFilms.map(f=>[f.imdbID,'Good']))})));
      await page.goto(root+'#discover');await page.reload();await page.waitForSelector('.empty');
      assert.equal(await page.locator('.grade').count(),0);
      console.log('PASS',width,'px',n,'movies, navigation, grade, undo, skip, watchlist, filters, search, reload, recommendations, completion');
      await page.close();
    }
    const guest=await browser.newPage();
    guest.on('pageerror',e=>faults.push(e.message));
    await guest.route('https://**',r=>r.abort());
    await guest.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('Private mode');}});});
    await guest.goto(root);await guest.click('.grade.Good');
    assert.ok(await guest.isVisible('#warning'));
    assert.equal(await guest.locator('h1').innerText(),'Palm Springs');
    assert.deepEqual(faults,[]);
    console.log('PASS blocked storage, blocked posters, no unexpected connections or uncaught exceptions');
  } finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
