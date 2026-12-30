const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cases, checkResult } = require('./login.cjs');
const inventory = {path:'/inventory.html', products:true, login:false, message:null};
const rejected = {path:'/', products:false, login:true};
test('Accept a complete inventory state and reject a partial redirect', () => {
  checkResult(null, inventory);
  assert.throws(() => checkResult(null, {...inventory, products:false}));
  assert.throws(() => checkResult(null, {...inventory, path:'/'}));
});
for(const [,user,,expected] of cases.slice(1)) {
  test('Require exact rejection and closed inventory for ' + user, () => {
    const result = {...rejected, message:expected};
    checkResult(expected, result);
    for (const message of [null, 'Error', expected + ' extra']) {
      assert.throws(() => checkResult(expected, {...result, message}));
    }
    assert.throws(() => checkResult(expected, {...result, products:true}));
    assert.throws(() => checkResult(expected, inventory));
  });
}
