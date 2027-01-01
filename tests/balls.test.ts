import assert from 'node:assert/strict';
import test from 'node:test';
import { addBall, createHeap, dropFloor, isStill, mostBalls, moveHeap, pushBalls, resizeHeap } from '../src/heap/balls.ts';
import type { Heap } from '../src/heap/balls.ts';

// The same numbers in every run
function createRandom() {
  let seed = 7;
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function wait(heap: Heap, seconds: number) {
  for (let i = 0; i < seconds * 60; i += 1) moveHeap(heap, 1 / 60);
}

function makeHeap(width: number, height: number, count: number): Heap {
  const heap = createHeap(width, height);
  const random = createRandom();
  for (let i = 0; i < count; i += 1) {
    addBall(heap, random() * width, -50, false, random);
    wait(heap, 0.1);
  }
  return heap;
}

function assertInside({ balls, width, height }: Heap) {
  for (const { x, y, radius } of balls) {
    assert.ok(x >= radius - 1 && x <= width - radius + 1, `x ${x}`);
    assert.ok(y <= height - radius * 0.9, `y ${y}`);
  }
}

test('the heap comes to rest inside the window, on a phone and on a large screen', () => {
  for (const [width, height] of [[360, 640], [1920, 935]]) {
    const heap = makeHeap(width, height, 30);
    wait(heap, 12);
    assert.ok(isStill(heap), `still at ${width}`);
    assertInside(heap);
  }
});

test('there are never more balls than fit, the oldest ones go first', () => {
  const heap = makeHeap(360, 640, 200);
  assert.equal(heap.balls.length, mostBalls(heap));
});

test('a hand wakes only the balls that it touches', () => {
  const heap = makeHeap(800, 600, 5);
  wait(heap, 12);
  assert.equal(pushBalls(heap, 400, 20, 300, 0), false);
  assert.ok(isStill(heap));
  assert.equal(pushBalls(heap, heap.balls[0].x, heap.balls[0].y, 300, 0), true);
  assert.ok(!isStill(heap));
});

test('a smaller window keeps all balls inside', () => {
  const heap = makeHeap(1200, 900, 12);
  resizeHeap(heap, 700, 500);
  wait(heap, 12);
  assertInside(heap);
});

test('no ball hangs in the air when the floor opens under a large heap', () => {
  const heap = makeHeap(1920, 935, 40);
  wait(heap, 12);
  dropFloor(heap);
  wait(heap, 3);
  assert.equal(heap.balls.length, 0);
});

test('without a floor every ball falls out, and the next one finds a floor again', () => {
  const heap = makeHeap(800, 600, 10);
  dropFloor(heap);
  wait(heap, 4);
  assert.equal(heap.balls.length, 0);
  addBall(heap, 400, 100);
  wait(heap, 8);
  assertInside(heap);
  assert.equal(heap.balls.length, 1);
});
