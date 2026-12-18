import {chromium} from './ex/ex0/node_modules/playwright/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const page=await browser.newPage({viewport:{width:1920,height:1080}});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
const photo=new URL('./ex/ex0/public/ridge.webp',import.meta.url);
async function shot(ex,name) {
  const folder=new URL('./report-screenshots/'+ex+'/',import.meta.url);
  await mkdir(folder,{recursive:true});
  await page.locator('h1').waitFor();
  await page.evaluate(()=>Promise.all(Array.from(document.images,image=>image.decode())));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:decodeURIComponent(new URL(name+'.png',folder).pathname.slice(1)),animations:'disabled'});
}
async function signIn() {
  await page.getByRole('button',{name:'Log in'}).first().click();
  const dialog=page.getByRole('dialog');
  await dialog.getByLabel('Email address').fill('maya@example.com');
  await dialog.getByLabel('Password').fill('password123');
  await dialog.getByRole('button',{name:'Log in'}).click();
  await page.getByRole('heading',{name:'Create post'}).waitFor();
}
async function selectPhoto(label) {
  await page.getByLabel(label,{exact:true}).setInputFiles(decodeURIComponent(photo.pathname.slice(1)));
}
async function publish(caption) {
  await page.getByLabel('Caption').fill(caption);
  await page.getByRole('button',{name:'Publish post'}).click();
}
try {
  await page.goto('http://127.0.0.1:5173/');
  await shot('ex0','main');
  await page.getByRole('button',{name:'Log in'}).click();
  await shot('ex0','login');
  await page.getByRole('dialog').getByRole('button',{name:'Log in'}).click();
  await page.getByRole('alert').waitFor();
  await shot('ex0','validation');
  await page.getByRole('button',{name:'Cancel'}).click();
  await page.getByRole('button',{name:'Register'}).click();
  await shot('ex0','register');
  await page.getByRole('button',{name:'Cancel'}).click();
  await signIn();
  await selectPhoto('Photo');
  await page.getByAltText('Selected photo preview').waitFor();
  await shot('ex0','compose');
  await publish('A clear morning on the ridge.');
  await page.getByText('Post published.').waitFor();
  await shot('ex0','updated-feed');
  await page.setViewportSize({width:390,height:844});
  await page.reload();
  await shot('ex0','mobile');
  await page.setViewportSize({width:1920,height:1080});

  await page.goto('http://127.0.0.1:5174/');
  await signIn();
  await selectPhoto('Photo');
  await page.getByAltText('Selected photo preview').waitFor();
  await shot('ex1','media-preview');
  await publish('Weekend hike through the mist.');
  await page.getByText('Uploading',{exact:true}).waitFor();
  await shot('ex1','uploading');
  await page.getByText('Post published.').waitFor();
  await shot('ex1','posted');
  await page.getByText('Update avatar').click();
  await selectPhoto('Avatar photo');
  await page.getByRole('button',{name:'Upload avatar'}).click();
  await page.getByAltText('Your avatar').waitFor();
  await shot('ex1','avatar');
  await page.getByLabel('Photo',{exact:true}).setInputFiles({name:'large.png',mimeType:'image/png',buffer:Buffer.alloc(5*1024*1024+1)});
  await page.getByText('Image exceeds 5 MB.').waitFor();
  await shot('ex1','oversized');
  await page.getByLabel('Photo',{exact:true}).setInputFiles({name:'bad.txt',mimeType:'text/plain',buffer:Buffer.from('wrong format')});
  await page.getByText('Choose a JPEG, PNG or WebP image.').waitFor();
  await shot('ex1','invalid-format');

  await page.goto(process.env.QA_URL ?? 'http://127.0.0.1:4200/');
  await page.getByText('read_component',{exact:false}).first().waitFor();
  await shot('ex2','tools');
  await page.getByRole('button',{name:'Inspect component'}).click();
  await page.locator('#output').getByText(/"dialog": true/).waitFor();
  await shot('ex2','tool-output');
  await page.getByRole('button',{name:'Run QA'}).click();
  await page.getByText('Complete',{exact:true}).waitFor({timeout:100_000});
  const state=await page.evaluate(async()=>{const {evidence}=await (await fetch('/api/state')).json();return {evidence};});
  await writeFile(new URL('./report-screenshots/ex2/browser-evidence.json',import.meta.url),JSON.stringify(state.evidence,null,2));
  assert.ok(!state.evidence.accessibility?.error,JSON.stringify(state.evidence.accessibility));
  assert.ok(!state.evidence.performance?.error,JSON.stringify(state.evidence.performance));
  await shot('ex2','dashboard');
  await page.locator('#accessibility').evaluate(node=>{node.style.outline='3px solid #22516a';});
  await shot('ex2','accessibility');
  await page.locator('#accessibility').evaluate(node=>{node.style.outline='';});
  await page.locator('#performance').evaluate(node=>{node.style.outline='3px solid #22516a';node.scrollTop=275;});
  await shot('ex2','performance');
  await page.getByRole('button',{name:'Approve patch'}).last().scrollIntoViewIfNeeded();
  await shot('ex2','proposal');
  await page.getByRole('button',{name:'Reject patch'}).last().click();
  await page.getByText('main.tsx · rejected').last().waitFor();
  await shot('ex2','rejection');
  const blocked=await page.request.post(new URL('/api/review',page.url()).href,{data:{id:'untrusted',decision:'approve'}});
  assert.equal(blocked.status(),403);
  await page.getByRole('button',{name:'Run QA'}).click();
  await page.getByRole('button',{name:'Approve patch'}).last().click({timeout:100_000});
  await page.getByText('main.tsx · demo approved').last().waitFor();
  await shot('ex2','approval');
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
