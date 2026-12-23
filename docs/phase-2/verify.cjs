const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const path=require('node:path');
const capture = (page, file) => page.screenshot({path:path.join(__dirname, file)});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.FIRSTPICK_BROWSER,headless:true});
 try {
 console.log('BROWSER',browser.version());
 const ctx=await browser.newContext({viewport:{width:1440,height:900}});
 const page=await ctx.newPage();
 page.setDefaultTimeout(4500);
 const loc=s=>page.locator(s), ids=async()=>loc('.meta span:first-child').allTextContents().then(m=>m.map(v=>Number(v.match(/#(\d+)/)[1]))),
 click=s=>loc(s).click(), count=()=>loc('.card').count(), src=()=>loc('#source').innerText();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const local=process.env.FIRSTPICK_URL || 'http://127.0.0.1:8000/';
 async function test(name,fn){try{await fn();console.log('PASS',name)}catch(e){process.exitCode=1;console.log('FAIL',name,e.stack)}}
 const level=i=>loc('#difficulty button').nth(i).click();
 const axe=async label=>{
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const results=await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
  console.log('ACCESS',label,results.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary]));assert.equal(results.violations.length,0);
 };
 const api='https://api.github.com/repos/**'; const requests=[]; page.on('request',r=>{if(r.url().startsWith('https://api.github.com'))requests.push(r.url())});
 const search=async value=>{
  await loc('#repo').fill(value);
  const response=page.waitForResponse(r=>r.url().startsWith('https://api.github.com'),{timeout:17000});
  await click('#submit'); const r=await response; await page.waitForFunction(()=>!document.getElementById('submit').disabled);return r;
 };
 await page.goto(local);
 await test('dated sample and zero startup GitHub calls',async()=>{assert.equal(await count(),10);assert.match(await src(),/Sample/);assert.equal(requests.length,0)});
 await test('difficulty levels and assignment-aware empty recovery',async()=>{
  for(const [i,n] of [[1,1],[2,2],[3,4],[0,10]]){await level(i);assert.equal(await count(),n)}
  await level(1);assert.deepEqual(await ids(),[914]);await click('#available');assert.equal(await count(),0);await click('.blank button');assert.deepEqual(await ids(),[914]);assert.equal(await loc('#difficulty button').nth(1).getAttribute('aria-pressed'),'true');
 });
 await test('combined hard, SWoC and unassigned filters, plus starter switch',async()=>{
  await level(3);await click('#available');await click('#swoc');assert.deepEqual(await ids(),[923,921]);
  await click('#starter');assert.equal(await count(),0);await click('#reset');assert.equal(await count(),10);
 });
 await test('four sort orders',async()=>{
  for(const [v,expected] of [['old',909],['new',926],['popular',922],['quiet',926]]){
    await loc('#order').selectOption(v);assert.equal((await ids())[0],expected);
  }
  await loc('#order').selectOption('new');
 });
 await test('keyboard preview, GitHub destination, Escape and focus return',async()=>{
  await loc('.itemTitle').first().focus();await page.keyboard.press('Enter');assert.equal(await loc('dialog').isVisible(),true);
  assert.equal(await loc('dialog a').first().getAttribute('href'),'https://github.com/praveenscience/One-File-Tools/issues/926');
  assert.match(await loc('#info').innerText(),/No assignee recorded/);assert.match(await loc('dialog').ariaSnapshot(),/dialog "Bug: CSS Specificity Calculator/);
  await axe('preview');await page.keyboard.press('Escape');assert.equal(await loc('dialog').isVisible(),false);
  assert.equal(await loc('.itemTitle').first().evaluate(el=>el===document.activeElement),true);
 });
 await test('theme repaint and persisted bookmarks and theme after reload',async()=>{
  const sky=()=>loc('#land').evaluate(c=>c.toDataURL()); const first=await sky();await click('#theme');assert.notEqual(await sky(),first);
  await loc('.drop').first().click();await page.reload();assert.equal(await loc('html').getAttribute('class'),'dark');await click('#saved');
  assert.deepEqual(await ids(),[926]);await loc('.drop').first().click();assert.match(await loc('.blank').innerText(),/shortlist is empty/);
  await click('.blank button');assert.equal(await count(),10);await axe('dark');await click('#theme');
 });
 await test('desktop and mobile layout, filter reachability, help visibility',async()=>{
  for(const w of [1440,1024,768,760,390,375,320]){
   await page.setViewportSize({width:w,height:w>760?900:844});
   const geometry=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,help:getComputedStyle(document.querySelector('#help')).display,helpSize:document.querySelector('#help').getBoundingClientRect().height,cardTop:document.querySelector('.card').getBoundingClientRect().top}));
   console.log('LAYOUT',w,geometry);assert.ok(geometry.scroll<=w);assert.equal(await loc('#help').isVisible(),true);await level(1);assert.deepEqual(await ids(),[914]);await click('#reset');
   if(w<=390){await click('#help');assert.equal(await loc('dialog').isVisible(),true);await page.keyboard.press('Escape');}
  }
  await axe('320px light');await page.setViewportSize({width:1440,height:900});await axe('desktop light');
 });
 await test('invalid paths make zero requests',async()=>{
  const n=requests.length;for(const bad of ['github.com','https://gitlab.com/foo/bar','https://github.com/owner/repo/issues/926','owner/..','owner/repo/extra']){
    await loc('#repo').fill(bad);await click('#submit');assert.match(await loc('#message').innerText(),/owner\/repo/);
  }assert.equal(requests.length,n)
 });
 for(const [name,input] of [['onefile','https://github.com/praveenscience/One-File-Tools'],['pagination','octocat/Hello-World'],['empty','octocat/linguist'],['missing','praveenscience/firstpick-missing-example-7f09']]){
  await test('live '+name,async()=>{
   const r=await search(input);if(name==='missing'){assert.equal(r.status(),404);assert.match(await loc('#message').innerText(),/not found/);return}
   assert.equal(r.status(),200);const rows=await r.json();const issues=rows.filter(i=>!i.pull_request);assert.equal(await count(),issues.length);
   console.log('LIVE',name,{entries:rows.length,issues:issues.length,assigned:issues.filter(i=>i.assignees.length).length});
   if(name==='onefile'){assert.ok((await ids()).includes(926));await click('#available');assert.equal(await count(),issues.filter(i=>!i.assignees.length).length);await click('#reset');}
   if(name==='empty'){assert.equal(issues.length,0);assert.match(await loc('.blank').innerText(),/No open issues/);}
   if(name==='pagination'){const p2=page.waitForResponse(q=>q.url().includes('page=2&'));await click('#more');const more=await (await p2).json();await page.waitForFunction(()=>!document.querySelector('#more').disabled);
    const expected=new Set([...issues,...more.filter(i=>!i.pull_request)].map(i=>i.number));
    assert.deepEqual(new Set(await ids()),expected);assert.equal(await count(),expected.size);console.log('LIVE page2',more.length,'combined',expected.size);
   }
  })
 }
 await test('restore offline snapshot from help',async()=>{await click('#help');await click('#info button');assert.match(await src(),/Sample/);assert.equal(await count(),10);});
 await test('query and multiple labels make zero requests',async()=>{
  const n=requests.length;
  const open=async()=>{if (await loc('#repoLabels').getAttribute('open') === null) await click('#repoLabels summary')};
  const label=name=>loc('#labelList').getByLabel(name,{exact:true});
  await open();await label('bug').check();
  for(const query of ['specificity','#926','926','legacy single-colon']){
   await loc('#query').fill(query);assert.deepEqual(await ids(),[926]);
   if(query==='specificity'){
    await page.mouse.click(5,100);
    await loc('#toast').waitFor({state:'hidden'});
    await page.evaluate(()=>scrollTo(0,0));
    await capture(page, 'desktop.png');
   }
  }
  await open();await label('SWoC27').check();assert.equal(await count(),0);
  assert.equal(await loc('#selectedLabels').innerText(),'2');await label('SWoC27').uncheck();
  assert.deepEqual(await ids(),[926]);await page.keyboard.press('Escape');
  await loc('#query').fill('#926');await loc('#toast').waitFor({state:'hidden'});
  await page.setViewportSize({width:390,height:932});await page.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)});
  await capture(page, 'mobile.png');
  await page.setViewportSize({width:1440,height:900});
  await loc('.itemTitle').first().click();await capture(page, 'issue-preview.png');
  await page.setViewportSize({width:390,height:844});
  await ctx.grantPermissions(['clipboard-read','clipboard-write']);
  await click('.requestDraft summary');await axe('mobile draft');await loc('#assignmentDraft').fill('I can test selectors and regression cases.');
  await loc('.requestDraft button').click();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'I can test selectors and regression cases.');
  assert.match(await loc('.copyStatus').innerText(),/copied/);
  await page.evaluate(()=>Object.defineProperty(navigator.clipboard,'writeText',{
   configurable:true,value:async()=>{throw new DOMException('Test clipboard denial','NotAllowedError')}
  }));
  await loc('.requestDraft button').click();
  assert.match(await loc('.copyStatus').innerText(),/Text selected/);
  assert.equal(await loc('#assignmentDraft').evaluate(el=>el.selectionEnd-el.selectionStart===el.value.length),true);
  await page.keyboard.press('Escape');await page.setViewportSize({width:1440,height:900});await click('#reset');
  assert.equal(requests.length,n);
 });
 await test('recent repositories persist and prefill without requests',async()=>{
  await page.reload();const n=requests.length;
  const options=await loc('#recentRepo option').allTextContents();
  assert.deepEqual(options,['Recent repositories','octocat/linguist','octocat/Hello-World','praveenscience/One-File-Tools']);
  await loc('#recentRepo').selectOption('octocat/Hello-World');
  assert.equal(await loc('#repo').inputValue(),'octocat/Hello-World');
  assert.equal(requests.length,n);
 });
 for(const status of [403,429,410,500,0]){
  await test('controlled GitHub failure '+status,async()=>{
   await page.route(api,r=>status?r.fulfill({status,body:'{}',headers:{}}):r.abort('internetdisconnected'));
   try{await click('#source button');await loc('#message').waitFor({state:'visible'});console.log('ERROR',status,await loc('#message').innerText());assert.equal(await count(),10);assert.equal(await loc('#submit').isEnabled(),true);}finally{await page.unroute(api)}
  });
 }
 await test('controlled empty API response',async()=>{await page.route(api,r=>r.fulfill({json:[]}));await search('octocat/Hello-World');assert.equal(await count(),0);assert.match(await loc('.blank').innerText(),/No open issues/);await page.unroute(api)});
 await test('controlled starter label positive match and case folding',async()=>{
  const row={body:'intro '.repeat(100)+'descriptionmarker',updated_at:'2020-02-04T20:00:00Z',title:'Audit fixture',number:1,user:{login:'fixture'},created_at:'2020-01-01T00:00:00Z',comments:0,labels:[{name:'Good First Issue'},{name:'Base Camp'}],assignees:[]};
  await page.route(api,r=>r.fulfill({json:[row]}));await search('audit/fixture');await level(1);await click('#starter');assert.deepEqual(await ids(),[1]);
  await loc('#query').fill('descriptionmarker');assert.deepEqual(await ids(),[1]);
  await search('audit/fixture');assert.deepEqual(await ids(),[1]);assert.equal(await loc('#starter').isChecked(),true);
  await search('audit/second');assert.deepEqual(await ids(),[1]);assert.equal(await loc('#query').inputValue(),'descriptionmarker');
  await loc('.itemTitle').first().click();assert.match(await loc('.issueFacts').innerText(),/Feb 4, 2020/);
  await page.keyboard.press('Escape');await page.unroute(api);
 });
 await test('no uncaught exceptions on normal paths',async()=>assert.deepEqual(errors,[]));
 await test('legacy and corrupted records, two-tab saves and keyboard removal',async()=>{
  await page.evaluate(()=>{
   const sample=window.eval('snapshot');
   localStorage.setItem('fp-saved-v1',JSON.stringify({legacy:{...sample[7],repo:'praveenscience/One-File-Tools'},damaged:{}}));
   localStorage.setItem('fp-bookmark:bad','broken json');
  });
  await page.reload();const other=await ctx.newPage();await other.goto(local);
  await loc('.drop').first().click();await other.locator('.drop').nth(1).click();
  await click('#saved');await page.waitForFunction(()=>document.querySelectorAll('.card').length===3);
  assert.deepEqual(await ids(),[926,925,914]);
  await other.reload();await other.locator('#saved').click();
  assert.equal(await other.locator('.card').count(),3);
  await loc('.drop').first().focus();await page.keyboard.press('Space');
  assert.equal(await loc('.drop').first().evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press('Space');await page.keyboard.press('Space');
  assert.equal(await loc('.blank button').evaluate(el=>el===document.activeElement),true);
  await page.reload();await click('#saved');assert.equal(await count(),0);
  await click('#explore');await other.close();
 });
 await test('loading feedback, duplicate request suppression, timeout and cancellation',async()=>{
  const n=requests.length;
  await page.route(api,()=>{});
  try {
   await click('#refresh');assert.equal(await loc('#loading').isVisible(),true);
   assert.equal(await loc('#cards').getAttribute('aria-busy'),'true');
   await loc('#refresh').evaluate(el=>el.click());
   assert.equal(requests.length,n+1);
   await loc('#message').waitFor({timeout:17500});assert.match(await loc('#message').innerText(),/timed out/);
   assert.equal(await loc('#loading').isHidden(),true);
   await click('#refresh');await click('#saved');
   assert.equal(await loc('#submit').isEnabled(),true);assert.equal(await loc('#message').isHidden(),true);
   await click('#explore');
  } finally {await page.unroute(api)}
 });
 for(const [status,headers] of [
  [403,{'x-ratelimit-remaining':'0','x-ratelimit-reset':String(Math.ceil(Date.now()/1000)+240)}],
  [429,{'retry-after':'60'}],
  [429,{'retry-after':new Date(Date.now()+120000).toUTCString()}]
 ]){
  await test('rate limit timing and no extra request '+JSON.stringify(headers),async()=>{
   await page.reload();
   await page.route(api,r=>r.fulfill({status,json:{},headers:{...headers,'access-control-allow-origin':'*','access-control-expose-headers':'retry-after, x-ratelimit-remaining, x-ratelimit-reset'}}));
   try{
    const n=requests.length;await click('#refresh');await loc('#message').waitFor({state:'visible'});
    console.log('TIMING',await loc('#message').innerText());
    assert.match(await loc('#message').innerText(),/rate limit reached. Try again in about (?:\d+) (?:minutes?|seconds?)/);
    await click('#refresh');assert.equal(requests.length,n+1);
    assert.equal(await count(),10);
   }finally{await page.unroute(api)}
  });
 }
 await test('no uncaught exceptions after edge cases',async()=>assert.deepEqual(errors,[]));
 } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
