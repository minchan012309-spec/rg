import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultBindings, assignBinding, findBinding, readBindings, physicalButtons } from '../web/game/controls.mjs';

test('the controller has two large and three small buttons with distinct red icons', () => {
  assert.deepEqual(physicalButtons.map(button => [button.size, button.name]), [
    ['big','큰 빨강'], ['big','큰 흰색'], ['small','작은 빨강'], ['small','작은 초록'], ['small','작은 파랑'],
  ]);
});

test('registering keys for one player never changes the other player', () => {
  let bindings = defaultBindings;
  ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].forEach((code, lane) => {
    bindings = assignBinding(bindings, 0, lane, code);
  });
  const playerOne = [...bindings[0]];
  assert.deepEqual(bindings[1], defaultBindings[1]);
  ['Digit5', 'Digit4', 'Digit3', 'Digit2', 'Digit1'].forEach((code, lane) => {
    bindings = assignBinding(bindings, 1, lane, code);
    assert.deepEqual(bindings[0], playerOne);
  });
  assert.deepEqual(bindings[1], ['Digit5', 'Digit4', 'Digit3', 'Digit2', 'Digit1']);
  assert.deepEqual(findBinding(bindings, 'Digit1', 0), [0, 0]);
  assert.deepEqual(findBinding(bindings, 'Digit1', 1), [1, 4]);
  assert.deepEqual(readBindings(JSON.stringify(bindings)), bindings);
});

test('reassigning a key within one player swaps that player\'s two buttons', () => {
  const bindings = assignBinding(defaultBindings, 0, 0, 'KeyT');
  assert.deepEqual(bindings, [['KeyT', 'KeyW', 'KeyE', 'KeyR', 'KeyQ'], defaultBindings[1]]);
  assert.equal(defaultBindings[0][0], 'KeyQ');
});

test('a free keyboard key maps to the chosen physical button', () => {
  const bindings = assignBinding(defaultBindings, 1, 2, 'Digit7');
  assert.deepEqual(findBinding(bindings, 'Digit7', 0), [1, 2]);
  assert.equal(findBinding(bindings, 'KeyD', 1), null);
  assert.throws(() => assignBinding(bindings, 1, 2, 'Escape'));
});

test('saved bindings with a key repeated inside one player fall back to the defaults', () => {
  const broken = [['KeyQ', 'KeyQ', 'KeyE', 'KeyR', 'KeyT'], defaultBindings[1]];
  assert.equal(readBindings(JSON.stringify(broken)), defaultBindings);
});
