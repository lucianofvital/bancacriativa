
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const base='http://127.0.0.1:4173/';
const browser=await chromium.launch({headless:true});
const screenshots=path.resolve('test-results');fs.mkdirSync(screenshots,{recursive:true});
const localErrors=[],broken=new Set();
for(const name of fs.readdirSync('.').filter(x=>x.endsWith('.html'))){
 const html=fs.readFileSync(name,'utf8');
 for(const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/g)){
  const raw=match[1];
  if(/^(?:https?:|\/\/|mailto:|tel:|data:|blob:|#|javascript:)/i.test(raw))continue;
  const rel=raw.split(/[?#]/)[0].replace(/^\/bancacriativa\//,'');if(!rel||rel==='./')continue;
  if(!fs.existsSync(path.resolve(rel)))broken.add(name+' → '+rel);
 }
}
if(broken.size)console.log('Referências locais para revisão:',[...broken]);
assert.equal(broken.size,0,'Há links ou ativos locais inexistentes');
const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
const page=await ctx.newPage();
page.on('pageerror',e=>localErrors.push(e.message));
page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)localErrors.push('HTTP '+r.status()+' '+r.url())});
await page.route('https://images.pexels.com/**',r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#F34B26"/></svg>'}));
async function go(file){await page.goto(base+file);await page.waitForSelector('.bc-footer');await page.waitForSelector('.bc-portal,.bc-lab');}
await go('index.html');
assert.equal(await page.locator('.bc-brand-lockup img').first().getAttribute('src'),'assets/banca-logo.svg');
assert.equal(await page.locator('.bc-consent').isVisible(),true);
assert.equal(await page.locator('.bc-photo img[src]').count(),0);
await page.locator('.bc-consent [data-choice=essential]').click();
assert.equal(await page.locator('.bc-consent').isVisible(),false);
await page.locator('footer [data-cookie-settings]').click();
await page.locator('.bc-cookie-dialog [name=media]').check();
await page.locator('.bc-cookie-dialog [data-save]').click();
await page.waitForSelector('.bc-photo img[src]');
await page.locator('footer [data-cookie-settings]').click();
await page.locator('.bc-cookie-dialog [data-reject]').click();
assert.equal(await page.locator('.bc-photo img[src]').count(),0);
await page.keyboard.press('Control+k');
await page.locator('#command-search').fill('calendário');
await page.waitForSelector('.command-results a[href="calendario.html"]');
await page.keyboard.press('Escape');
await page.screenshot({path:'test-results/home-desktop.png',fullPage:true});
await go('ferramentas.html');
await page.locator('#busca').fill('calend');
assert.equal(await page.locator('article[data-tool]:not([hidden])').count(),1);
await page.locator('article[data-tool]:not([hidden]) .favorite').click();
assert.equal(await page.locator('article[data-tool]:not([hidden]) .favorite').getAttribute('aria-pressed'),'true');
await page.locator('#busca').fill('zzzz_sem_resultado');
await page.waitForSelector('.bc-catalog-empty:not([hidden])');
await page.locator('.bc-catalog-empty button').click();
assert.ok(await page.locator('article[data-tool]:not([hidden])').count()>1);
await go('portfolio.html');
await page.locator('[data-portfolio-filter] [data-filter=design]').click();
assert.equal(await page.locator('[data-project=web]:not([hidden])').count(),0);
assert.ok(await page.locator('[data-project=design]:not([hidden])').count()>0);
await go('preco.html');
await page.locator('#f button[type=submit],#f button:not([type])').first().click();
assert.match(await page.locator('#r').innerText(),/Preço unitário|preço unitário/i);
await go('calendario.html');
await page.waitForSelector('.bc-cal-group');
assert.equal(await page.locator('.bc-cal-group').count(),3);
await page.locator('[name=format]').selectOption('custom');
assert.equal(await page.locator('[name=width]').isVisible(),true);
await page.locator('[name=format]').selectOption('a4');
assert.equal(await page.locator('[name=width]').isVisible(),false);
for(const w of [320,360,390,430,768,1024,1440]){
 await page.setViewportSize({width:w,height:850});
 for(const f of ['index.html','ferramentas.html','portfolio.html','privacidade.html','calendario.html']){
  await go(f);const over=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);assert.equal(over,false,f+' tem overflow em '+w);
 }
}
await page.setViewportSize({width:390,height:844});await go('index.html');await page.screenshot({path:'test-results/home-mobile.png',fullPage:true});
assert.equal(localErrors.length,0,localErrors.join('\n'));
await browser.close();console.log('PASSOU: links locais, privacidade, busca, favoritos, filtros, preço, configuração do calendário e larguras responsivas.');
