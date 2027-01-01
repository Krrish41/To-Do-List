// The heap of paper balls: they fall, roll, push each other and come to rest. Nothing is drawn here.

const GRAVITY = 2600;
const STEP = 1 / 120;
const FASTEST = 2200;

export interface Ball {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  radius: number;
  /** How it is turned in space: x, y, z, w of a quaternion. */
  turned: [number, number, number, number];
  spin: [number, number, number];
  seed: number;
  isYellow: boolean;
}

export interface Heap {
  width: number;
  height: number;
  balls: Ball[];
  /** Without a floor everything falls out of the window. */
  hasFloor: boolean;
  /** Steps without any movement. */
  stillFor: number;
  /** Time that was too short for a whole step. */
  rest: number;
}

export function createHeap(width: number, height: number): Heap {
  return { width, height, balls: [], hasFloor: true, stillFor: 0, rest: 0 };
}

export const radiusFor = (width: number) => Math.min(40, Math.max(20, 12 + width * 0.022));

/** So many that the heap never covers more than about a sixth of the window. */
export function mostBalls({ width, height }: Heap): number {
  return Math.floor((width * height * 0.13) / (Math.PI * radiusFor(width) ** 2));
}

export function addBall(heap: Heap, x: number, y: number, isYellow = false, random = Math.random): Ball {
  const between = (least: number, most: number) => least + random() * (most - least);
  const radius = radiusFor(heap.width) * between(0.82, 1.1);
  const ball: Ball = {
    x: Math.min(heap.width - radius, Math.max(radius, x)),
    y: Math.min(heap.height - radius, y),
    speedX: between(-260, 260),
    speedY: between(-420, -120),
    radius,
    turned: unit([between(-1, 1), between(-1, 1), between(-1, 1), between(-1, 1)]),
    spin: [between(-9, 9), between(-9, 9), 0],
    seed: random() * 100,
    isYellow,
  };
  heap.balls.push(ball);
  while (heap.balls.length > mostBalls(heap)) heap.balls.shift();
  heap.stillFor = 0;
  return ball;
}

export function resizeHeap(heap: Heap, width: number, height: number) {
  const factor = radiusFor(width) / radiusFor(heap.width);
  for (const ball of heap.balls) {
    ball.radius *= factor;
    ball.x *= width / heap.width;
    ball.y += height - heap.height;
  }
  Object.assign(heap, { width, height, stillFor: 0 });
  while (heap.balls.length > mostBalls(heap)) heap.balls.shift();
}

/** A hand or a pointer that moves through the heap. Returns whether it touched a ball. */
export function pushBalls(heap: Heap, x: number, y: number, speedX: number, speedY: number): boolean {
  let touched = false;
  for (const ball of heap.balls) {
    const distance = Math.hypot(ball.x - x, ball.y - y);
    if (distance > ball.radius * 1.5) continue;
    touched = true;
    ball.speedX = limit(ball.speedX + speedX * 0.5 + (ball.x - x) * 3);
    ball.speedY = limit(ball.speedY + speedY * 0.5 - 160);
    ball.spin = [speedY * 0.01, speedX * 0.01, 0];
  }
  if (touched) heap.stillFor = 0;
  return touched;
}

export const isStill = (heap: Heap) => heap.stillFor > 30;

export function moveHeap(heap: Heap, seconds: number) {
  heap.rest = Math.min(heap.rest + seconds, 0.05);
  while (heap.rest >= STEP) {
    heap.rest -= STEP;
    step(heap);
  }
}

function step(heap: Heap) {
  const { balls, width, height } = heap;
  const before = balls.map((ball) => {
    ball.speedY = limit(ball.speedY + GRAVITY * STEP);
    const was = { x: ball.x, y: ball.y, wasX: ball.speedX, fall: ball.speedY, touches: false };
    ball.x += ball.speedX * STEP;
    ball.y += ball.speedY * STEP;
    return was;
  });

  for (let round = 0; round < 6; round += 1) {
    for (let i = 0; i < balls.length; i += 1) {
      for (let j = i + 1; j < balls.length; j += 1) {
        const a = balls[i];
        const b = balls[j];
        const x = b.x - a.x;
        const y = b.y - a.y;
        const near = (a.radius + b.radius) * 0.94; // paper gives way a little
        const distance = Math.hypot(x, y) || 0.01;
        if (distance >= near) continue;
        const half = (near - distance) / 2 / distance;
        a.x -= x * half;
        a.y -= y * half;
        b.x += x * half;
        b.y += y * half;
        before[i].touches = before[j].touches = true;
      }
    }
    balls.forEach((ball, i) => {
      ball.x = Math.min(width - ball.radius, Math.max(ball.radius, ball.x));
      const floor = height - ball.radius * 0.94;
      if (!heap.hasFloor || ball.y < floor) return;
      ball.y = floor;
      before[i].touches = true;
    });
  }

  const lying = findLying(heap);
  let moves = false;
  balls.forEach((ball, i) => {
    const { x, y, wasX, fall, touches } = before[i];
    // Balls that were pushed out of each other must not fly apart.
    const most = touches ? Math.max(120, Math.hypot(wasX, fall)) : FASTEST;
    ball.speedX = limit((ball.x - x) / STEP, most);
    ball.speedY = limit((ball.y - y) / STEP, most);
    if (touches) {
      ball.speedX *= 0.9; // paper doesn't roll far
      if (fall > 260 && ball.speedY < fall * 0.4) ball.speedY = -fall * 0.24;
      if (lying.has(ball) && Math.hypot(ball.speedX, ball.speedY) < 34) {
        // Takes back the last bit of movement, so that a resting heap doesn't tremble.
        ball.x = x + (ball.x - x) * 0.2;
        ball.y = y + (ball.y - y) * 0.2;
        ball.speedX = ball.speedY = 0;
      }
      ball.spin = [ball.spin[0] * 0.9, ball.spin[1] * 0.9, -ball.speedX / ball.radius];
    }
    turn(ball);
    if (ball.speedX || ball.speedY || !touches) moves = true;
  });
  heap.stillFor = moves ? 0 : heap.stillFor + 1;

  if (heap.hasFloor) return;
  heap.balls = balls.filter((ball) => ball.y < height + ball.radius * 2);
  if (!heap.balls.length) heap.hasFloor = true;
}

/** The balls that lie on the floor, or on another ball that does. */
function findLying({ balls, height, hasFloor }: Heap): Set<Ball> {
  const lying = new Set<Ball>();
  if (!hasFloor) return lying;
  for (const ball of [...balls].sort((a, b) => b.y - a.y)) {
    const isOn = (other: Ball) =>
      other.y > ball.y && Math.hypot(other.x - ball.x, other.y - ball.y) < (other.radius + ball.radius) * 0.96;
    if (ball.y > height - ball.radius || [...lying].some(isOn)) lying.add(ball);
  }
  return lying;
}

/** Opens the floor under the heap. */
export function dropFloor(heap: Heap) {
  heap.hasFloor = !heap.balls.length;
  heap.stillFor = 0;
}

function turn(ball: Ball) {
  const [x, y, z, w] = ball.turned;
  const [a, b, c] = ball.spin.map((speed) => (speed * STEP) / 2);
  ball.turned = unit([x + a * w + b * z - c * y, y + b * w + c * x - a * z, z + c * w + a * y - b * x, w - a * x - b * y - c * z]);
}

function unit(q: [number, number, number, number]): [number, number, number, number] {
  const length = Math.hypot(...q) || 1;
  return [q[0] / length, q[1] / length, q[2] / length, q[3] / length];
}

const limit = (speed: number, most = FASTEST) => Math.min(most, Math.max(-most, speed));
