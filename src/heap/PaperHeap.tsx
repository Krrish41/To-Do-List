import { useEffect, useImperativeHandle, useRef } from 'react';
import type { Ref } from 'react';
import { addBall, createHeap, dropFloor, isStill, mostBalls, moveHeap, pushBalls, resizeHeap } from './balls';
import { createDrawing } from './paper';

export interface Crumpled {
  x: number;
  y: number;
  isYellow: boolean;
}

export interface HeapHandle {
  /** Lets a ball fall from the place where a strip was crumpled. */
  drop: (crumpled: Crumpled) => void;
  /** Takes the last ball away again. */
  takeBack: () => void;
  /** Lets all balls fall out of the window. */
  sweep: () => void;
}

/** So long it takes until a strip has become a ball. */
export const CRUMPLE_MS = 230;

interface PaperHeapProps {
  ref: Ref<HeapHandle>;
  /** The tasks that were finished before this visit: whether each one was yellow. */
  finished: boolean[];
}

const readLook = () => {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string) => styles.getPropertyValue(name).trim();
  return { paper: read('--ball'), yellow: read('--ball-yellow'), ink: read('--ink') };
};

function PaperHeap({ ref, finished }: PaperHeapProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const actions = useRef<HeapHandle>(null);
  const atStart = useRef(finished);

  useImperativeHandle(ref, () => ({
    drop: (crumpled) => actions.current?.drop(crumpled),
    takeBack: () => actions.current?.takeBack(),
    sweep: () => actions.current?.sweep(),
  }));

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const drawing = createDrawing(element);
    const heap = createHeap(element.clientWidth, element.clientHeight);
    const timers = new Set<number>();
    let look = readLook();
    let frame = 0;
    let before = 0;

    const draw = (time: number) => {
      frame = 0;
      moveHeap(heap, before ? (time - before) / 1000 : 1 / 60);
      before = time;
      drawing.draw(heap.balls, look);
      if (isStill(heap)) before = 0;
      else frame = requestAnimationFrame(draw);
    };
    // Draws only as long as something moves.
    const wake = () => {
      if (calm.matches) {
        for (let i = 0; i < 400 && !isStill(heap); i += 1) moveHeap(heap, 0.05);
        drawing.draw(heap.balls, look);
      } else if (!frame) {
        frame = requestAnimationFrame(draw);
      }
    };
    const later = (action: () => void, wait: number) => {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        action();
        wake();
      }, calm.matches ? 0 : wait);
      timers.add(timer);
    };

    actions.current = {
      drop: (crumpled) =>
        later(() => {
          const ball = addBall(heap, crumpled.x, crumpled.y, crumpled.isYellow);
          // Beside the list there is free space, so it is thrown there.
          if (crumpled.x > heap.width * 0.3) ball.speedX = -heap.width * (0.28 + Math.random() * 0.25);
        }, CRUMPLE_MS),
      takeBack: () => {
        heap.balls.pop();
        heap.stillFor = 0;
        wake();
      },
      sweep: () => {
        timers.forEach((timer) => clearTimeout(timer));
        timers.clear();
        dropFloor(heap);
        wake();
      },
    };

    const resize = () => {
      resizeHeap(heap, element.clientWidth, element.clientHeight);
      drawing.resize(heap.width, heap.height);
      wake();
    };
    const push = (event: PointerEvent) => {
      if (calm.matches) return;
      if (pushBalls(heap, event.clientX, event.clientY, event.movementX * 60, event.movementY * 60)) wake();
    };
    const themes = new MutationObserver(() => {
      look = readLook();
      wake();
    });

    drawing.resize(heap.width, heap.height);
    const isWide = heap.width > 900;
    atStart.current.slice(-mostBalls(heap)).forEach((isYellow, i) => {
      const x = heap.width * (isWide ? 0.1 + Math.random() * 0.24 : Math.random());
      if (calm.matches) addBall(heap, x, -60 * (i + 1), isYellow);
      else later(() => addBall(heap, x, -60, isYellow), 300 + i * 90);
    });
    wake();
    addEventListener('resize', resize);
    addEventListener('pointermove', push, { passive: true });
    themes.observe(document.documentElement, { attributeFilter: ['class'] });
    return () => {
      actions.current = null;
      cancelAnimationFrame(frame);
      timers.forEach((timer) => clearTimeout(timer));
      removeEventListener('resize', resize);
      removeEventListener('pointermove', push);
      themes.disconnect();
    };
  }, []);

  return <canvas ref={canvas} className="heap" aria-hidden="true" />;
}

export default PaperHeap;
