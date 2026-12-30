// Optional evidence collection. Each case starts with a fresh browser context.
const { chromium } = require('playwright');
const { signIn, verify } = require('./login.cjs');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const folder = 'captures/' + new Date().toISOString().replace(/[:.]/g, '-');

async function run(browser, user, viewport, prefix) {
  const page = await browser.newPage({viewport});
  page.setDefaultTimeout(12000);
  const button = name => page.getByRole('button', {name, exact:true});
  const cart = page.getByRole('button', {name:/^Cart,/});
  const text = label => page.getByText(label, {exact:true});
  const capture = async label => {
    await page.screenshot({path:folder + '/' + prefix + '-' + label + '.png', fullPage:true});
  };
  const problem = user === 'problem_user';
  const add = index => button('Add to cart').nth(index).click();
  try {
    await signIn(page, user, 'secret_sauce');
    await verify(page, null);
    await button('Cart, empty').waitFor();
    await text('Sauce Labs Backpack').waitFor();
    await capture('B05-products');
    await text('Sauce Labs Backpack').click();
    await button('Back to products').waitFor();
    await text(problem ? 'Sauce Labs Fleece Jacket' : 'Sauce Labs Backpack').waitFor();
    await capture('B02-detail');
    await button('Back to products').click();
    // Third item in the default A-Z catalog. Guard against a changed order.
    const titles = page.getByRole('button', {name:/^View details for/});
    const names = (await titles.allTextContents()).map(x => x.trim()).filter(Boolean);
    assert.equal(names[2], 'Sauce Labs Bolt T-Shirt');
    await add(2);
    await capture('B03-button');
    await cart.click();
    await button('Checkout').waitFor();
    assert.equal(await text('Sauce Labs Bolt T-Shirt').count(), problem ? 0 : 1);
    await capture('B03-cart');
    if (!problem) await button('Remove').click();
    await button('Continue Shopping').click();
    await add(0);
    await button('Remove').click();
    await capture('B04-button');
    await cart.click();
    await button('Checkout').waitFor();
    assert.equal(await text('Sauce Labs Backpack').count(), problem ? 1 : 0);
    await capture('B04-cart');
    if (!problem) {
      await button('Continue Shopping').click();
      await add(0);
      await cart.click();
    }
    await button('Checkout').click();
    for (const [field,value] of [['First Name','Mira'],['Last Name','Vale'],['Zip/Postal Code','12345']]) {
      await page.getByPlaceholder(field).pressSequentially(value);
    }
    await capture('B01-fields');
    await button('Continue').click();
    await text(problem ? 'Error: Last Name is required' : 'Checkout: Overview').waitFor();
    await capture('B01-result');
    console.log(prefix, 'completed');
  } finally {
    await page.close();
  }
}

(async () => {
  fs.mkdirSync(folder, {recursive:true});
  const browser = await chromium.launch(process.env.USE_CHROME === '1' ? {channel:'chrome'} : {});
  try {
    fs.writeFileSync(folder + '/environment.txt', 'Chromium ' + browser.version() + ' on ' + process.platform +
      ' ' + require('node:os').release() + '\nDesktop 1280x800 and narrow desktop 390x844. No phone.\n');
    for (const [label,viewport] of [['desktop',{width:1280,height:800}],['narrow',{width:390,height:844}]]) {
      for (const user of ['standard_user','problem_user']) {
        try { await run(browser,user,viewport,label + '-' + user); }
        catch (error) { console.error(label,user,error); process.exitCode=1; }
      }
    }
    console.log('Review images and environment in', folder);
  } finally { await browser.close(); }
})().catch(error => {console.error(error);process.exitCode=1;});

