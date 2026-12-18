import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stopWhen,maxSteps} from './agent.mjs';
test('AI SDK step condition stops at the twentieth step',()=>{
  assert.equal(maxSteps,20);
  assert.equal(stopWhen({steps:Array(19)}),false);
  assert.equal(stopWhen({steps:Array(20)}),true);
});
