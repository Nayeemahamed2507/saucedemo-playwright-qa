const { test } = require('node:test');
const { chromium } = require('playwright');
const { cases, signIn, verify } = require('./login.cjs');
const fs = require('node:fs');

for (const [title, user, password, expected] of cases) {
  test(title, {timeout: 60000}, async () => {
    const browser = await chromium.launch(process.env.USE_CHROME === '1' ? {channel:'chrome'} : {});
    try {
      const page = await browser.newPage();
      page.setDefaultTimeout(15000);
      try {
        await signIn(page, user, password);
        await verify(page, expected);
      } catch (error) {
        fs.mkdirSync('failures', {recursive: true});
        await page.screenshot({path: 'failures/' + title + '.png', timeout: 3000}).catch(() => {});
        throw error;
      }
    } finally {
      await browser.close();
    }
  });
}

