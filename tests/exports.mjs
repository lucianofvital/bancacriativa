import {chromium} from 'playwright';
import {PDFDocument} from 'pdf-lib';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base='http://127.0.0.1:'+(process.env.BANCA_PORT||4173)+'/';
const browser=await chromium.launch({headless:true});
const ctx=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:1000},reducedMotion:'reduce'});
await ctx.addInitScript(()=>localStorage.setItem('banca-privacy-v2',JSON.stringify({version:2,essential:true})));
const page=await ctx.newPage(),failures=[],out='test-results/exports';
await fs.mkdir(out,{recursive:true});
page.setDefaultTimeout(18000);
async function go(file,selector){await page.goto(base+file,{waitUntil:'load',timeout:45000});await page.waitForSelector(selector);await page.waitForSelector('.bc-portal,.bc-lab');}
async function download(selector,name){const [d]=await Promise.all([page.waitForEvent('download',{timeout:45000}),page.locator(selector).click()]);const file=out+'/'+name;await d.saveAs(file);assert.equal(await d.failure(),null);const bytes=await fs.readFile(file);assert.ok(bytes.length>100,'Arquivo vazio ou muito pequeno');return bytes}
async function pdf(selector,name,pages){const bytes=await download(selector,name);const doc=await PDFDocument.load(bytes);assert.equal(doc.getPageCount(),pages);return doc}
async function check(name,fn){try{await fn();console.log('PASS '+name)}catch(e){console.error('FAIL '+name+': '+e.message);failures.push(name+': '+e.message);await page.screenshot({path:out+'/fail-'+name.replace(/[^a-z0-9]/gi,'-')+'.png',fullPage:true}).catch(()=>{})}}
await check('calendario-anual-mensal-json',async()=>{
 await go('calendario.html','#download');await page.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('PDF gerado'));
 let doc=await pdf('#download','calendario-anual.pdf',1);assert.ok(Math.abs(doc.getPage(0).getWidth()-595.28)<1);
 await page.locator('[data-calendar-preset=planner]').click();await page.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('PDF gerado'));
 await pdf('#download','calendario-mensal.pdf',12);
 const json=JSON.parse((await download('#project','calendario-projeto.json')).toString());assert.equal(json.version,1);assert.equal(json.data.model,'monthly');
 await page.locator('#restore').setInputFiles({name:'projeto.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...json,data:{...json.data,title:'Teste restaurado'}}))});
 await page.waitForFunction(()=>document.querySelector('[name=title]')?.value==='Teste restaurado');
});
await check('qr-png-svg-leitura',async()=>{
 await go('lab-qrstudio.html','#qr-png');await page.locator('#qr-test').click();
 await page.waitForFunction(()=>document.querySelector('#qr-status')?.textContent.includes('Leitura digital confirmada'));
 const png=await download('#qr-png','qr.png');assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.match((await download('#qr-svg','qr.svg')).toString(),/<svg[\s>]/);
 await page.locator('#qri-1').fill('https://example.com/teste');await page.waitForFunction(()=>document.querySelector('#qr-status')?.textContent.includes('QR gerado'));
 await page.locator('#qr-test').click();await page.waitForFunction(()=>document.querySelector('#qr-status')?.textContent.includes('Leitura digital confirmada'));
});
await check('imagem-conversao',async()=>{
 await go('lab-imagem.html','#img-input');await page.locator('#img-input').setInputFiles('assets/stock/design.webp');await page.waitForFunction(()=>!document.querySelector('#img-download')?.disabled);
 await page.locator('#img-format').selectOption('image/png');await page.locator('#img-resize').fill('300');await page.locator('#img-apply').click();await page.waitForFunction(()=>!document.querySelector('#img-download')?.disabled);
 const bytes=await download('#img-download','imagem.png');assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(Math.max(bytes.readUInt32BE(16),bytes.readUInt32BE(20)),300);
});
await check('colorir-pdf',async()=>{await go('colorir.html','[data-kind=mandala]');await pdf('[data-kind=mandala]','colorir.pdf',4)});
await check('certificado-png-pdf',async()=>{
 await go('lab-certifica.html','#cert-download-pdf');await page.locator('#cert-name').fill('Pessoa de teste');await page.locator('#cert-course').fill('Oficina de design');await page.evaluate(()=>document.fonts.ready);
 const png=await download('#cert-download-png','certificado.png');assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 await pdf('#cert-download-pdf','certificado.pdf',1);
});
await check('pdf-juntar',async()=>{
 await go('lab-pdf.html','#btn-goto-lab');await page.locator('#btn-goto-lab').click();
 const one=await PDFDocument.create();one.addPage([200,300]);const two=await PDFDocument.create();two.addPage([300,400]);two.addPage([300,400]);
 await page.locator('#lab-input-pdf').setInputFiles([{name:'um.pdf',mimeType:'application/pdf',buffer:Buffer.from(await one.save())},{name:'dois.pdf',mimeType:'application/pdf',buffer:Buffer.from(await two.save())}]);
 await page.waitForFunction(()=>document.querySelector('#lab-btn-export')?.textContent.includes('3 págs'));
 await pdf('#lab-btn-export','unidos.pdf',3);
 await page.locator('#lab-act-selectall').click();await pdf('#lab-btn-export-sel','selecionados.pdf',3);
});
await check('zine-projeto',async()=>{
 await go('lab-margemzine.html','#zine-export-json');await page.locator('#zine-title').fill('Zine de teste');
 const bytes=await download('#zine-export-json','projeto.zine');const data=JSON.parse(bytes.toString());assert.ok(JSON.stringify(data).includes('Zine de teste'));assert.ok(data.pages.length>0);
 await pdf('#zine-export-pdf-seq','zine-sequencial.pdf',data.pages.length);if(data.pages.length===8)await pdf('#zine-export-pdf-folha','zine-dobravel.pdf',1);
});
await browser.close();if(failures.length)throw Error(failures.join('\n'));console.log('Todos os arquivos de teste foram exportados e verificados.');
