import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const baseURL = process.env.APP_URL || 'http://localhost:5000';
const browserPath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch({ ...(browserPath && { executablePath: browserPath }), headless: true, args:['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const title = 'Browser test ' + Date.now();
const editedTitle = title + ' edited';
const assertText = async (locator, expected) => {
  await locator.waitFor();
  assert.match(await locator.innerText(), expected);
};
try {
  await page.goto(baseURL);
  await page.getByRole('heading',{name:'Your assignments'}).waitFor();
  await page.getByText('Loading assignments…').waitFor({ state:'hidden' });
  if (process.env.CAPTURE_SCREENSHOTS === '1') {
    await mkdir('docs/screenshots', { recursive:true });
    await page.screenshot({ path:'docs/screenshots/dashboard.png', fullPage:true });
  }
  await page.getByRole('button',{name:'New assignment',exact:true}).click();
  await page.getByRole('button',{name:'Add assignment',exact:true}).click();
  await page.getByText('Enter at least 2 characters.').first().waitFor();
  await page.getByLabel('Assignment title').fill(title);
  await page.getByLabel('Subject').fill('Testing');
  await page.getByLabel('Due date').fill('2028-01-20');
  await page.getByLabel('Priority',{exact:true}).selectOption('High');
  await page.getByLabel('Notes').fill('Browser smoke test');
  if (process.env.CAPTURE_SCREENSHOTS === '1') {
    await page.getByLabel('Assignment title').fill('Data visualization report');
    await page.getByLabel('Subject').fill('Data Visualization');
    await page.getByLabel('Notes').fill('Build charts and write a short analysis.');
    await page.screenshot({ path:'docs/screenshots/create-assignment.png' });
    await page.getByLabel('Assignment title').fill(title);
    await page.getByLabel('Subject').fill('Testing');
    await page.getByLabel('Notes').fill('Browser smoke test');
  }
  await page.getByRole('button',{name:'Add assignment',exact:true}).click();
  const card = page.locator('article').filter({hasText:title});
  await card.waitFor();
  await page.getByRole('button',{name:'Edit '+title,exact:true}).click();
  await page.getByLabel('Assignment title').fill(editedTitle);
  await page.getByRole('button',{name:'Save changes'}).click();
  await page.getByRole('heading',{name:editedTitle}).waitFor();
  await page.getByRole('button',{name:'Mark complete: '+editedTitle,exact:true}).click();
  await page.getByRole('button',{name:'Mark pending: '+editedTitle,exact:true}).waitFor();
  const search = page.getByRole('textbox',{name:'Search assignments'});
  await search.fill(editedTitle);
  assert.equal(await page.locator('article').count(),1);
  await page.getByRole('combobox',{name:'Filter priority'}).selectOption('Low');
  await page.getByRole('heading',{name:'No matching assignments'}).waitFor();
  await page.getByRole('combobox',{name:'Filter priority'}).selectOption('High');
  await page.getByRole('heading',{name:editedTitle}).waitFor();
  await page.getByRole('button',{name:/^Pending \d/}).last().click();
  await assertText(page.getByRole('heading',{name:'No matching assignments'}), /No matching assignments/);
  await page.getByRole('button',{name:/^Completed \d/}).last().click();
  await page.getByRole('heading',{name:editedTitle}).waitFor();
  await page.reload();
  await page.getByRole('heading',{name:editedTitle}).waitFor();
  await page.getByRole('button',{name:'Mark pending: '+editedTitle,exact:true}).click();
  await page.getByRole('button',{name:'Mark complete: '+editedTitle,exact:true}).waitFor();
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button',{name:'Delete '+editedTitle,exact:true}).click();
  await page.getByRole('heading',{name:editedTitle}).waitFor({state:'hidden'});
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.evaluate(()=> document.documentElement.scrollWidth <= window.innerWidth), 'Mobile layout should not overflow horizontally');
  if (process.env.CAPTURE_SCREENSHOTS === '1') {
    await page.screenshot({path:'docs/screenshots/mobile.png',fullPage:true});
  }
  assert.deepEqual(errors, []);
  console.log('PASS: UI validation, create/edit, complete/reopen, filters/search, reload persistence, delete, mobile width, and no uncaught page errors.');
} finally {
  // Remove only records made by this test, even if a browser assertion fails.
  const tasks = await fetch(baseURL+'/api/assignments').then(r=>r.json()).catch(()=>[]);
  if (Array.isArray(tasks)) for (const task of tasks.filter(t=>[title,editedTitle].includes(t.title))) {
    await fetch(baseURL+'/api/assignments/'+task._id,{method:'DELETE'}).catch(()=>{});
  }
  await browser.close();
}
