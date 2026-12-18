import {test} from 'node:test';
import assert from 'node:assert/strict';
import {login, register, merge} from './src/feed.ts';
test('invalid credentials are rejected', () => {
  assert.equal(login.safeParse({email:'bad', password:'123'}).success,false);
  assert.equal(register.safeParse({email:'a@b.com', password:'password',name:' '}).success,false);
});
test('delta replaces matching ID and preserves other posts', () => {
  const a={_id:'a'}, b={_id:'b'}, updated={_id:'a',caption:'new'};
  assert.deepEqual(merge([a,b],updated),[updated,b]);
});
