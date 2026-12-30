const assert = require('node:assert/strict');
const base = 'https://www.saucedemo.com/';
const cases = [
  ['Standard user reaches inventory', 'standard_user', 'secret_sauce', null],
  ['Locked account is refused', 'locked_out_user', 'secret_sauce',
    'Epic sadface: Sorry, this user has been locked out.'],
  ['Wrong password is refused', 'standard_user', 'fictional-wrong',
    'Epic sadface: Username and password do not match any user in this service']
];

async function signIn(page, user, password) {
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.getByPlaceholder('Username').fill(user);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByRole('button', { name: 'Login', exact: true }).click();
}

function checkResult(expected, state) {
  if (expected === null) {
    assert.equal(state.path, '/inventory.html');
    assert.equal(state.products, true);
    assert.equal(state.login, false);
    assert.equal(state.message, null);
  } else {
    assert.equal(state.message, expected);
    assert.equal(state.login, true);
    assert.equal(state.products, false);
    assert.equal(state.path, '/');
  }
}

async function verify(page, expected) {
  const products = page.getByText('Products', {exact: true});
  const login = page.getByRole('button', {name: 'Login', exact: true});
  const alert = page.getByRole('alert');
  await (expected === null ? products : alert).waitFor({state: 'visible'});
  checkResult(expected, {
    path: new URL(page.url()).pathname,
    products: await products.isVisible(),
    login: await login.isVisible(),
    message: await alert.isVisible() ? (await alert.innerText()).trim() : null
  });
}
module.exports = { cases, signIn, checkResult, verify };
