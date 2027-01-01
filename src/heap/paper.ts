// Draws the paper balls: with WebGL as round, creased paper, or flat on a normal canvas.

import type { Ball } from './balls';

export interface Look {
  paper: string;
  yellow: string;
  ink: string;
}

export interface Drawing {
  resize: (width: number, height: number) => void;
  draw: (balls: Ball[], look: Look) => void;
}

const VERTEX = `#version 300 es
layout(location = 0) in vec4 aBall;   // x, y, radius, seed
layout(location = 1) in vec4 aTurned;
layout(location = 2) in float aYellow;
uniform vec2 uSize;
uniform float uRatio;
uniform float uShadow;
out vec4 vTurned;
out float vSeed;
out float vYellow;
void main() {
  vec2 at = aBall.xy + uShadow * vec2(0.10, 0.30) * aBall.z;
  gl_Position = vec4(at.x / uSize.x * 2.0 - 1.0, 1.0 - at.y / uSize.y * 2.0, 0.0, 1.0);
  gl_PointSize = aBall.z * 2.2 * uRatio * (1.0 + uShadow * 0.25);
  vTurned = aTurned;
  vSeed = aBall.w;
  vYellow = aYellow;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
const int SIDES = 34;
in vec4 vTurned;
in float vSeed;
in float vYellow;
uniform float uShadow;
uniform vec3 uPaper;
uniform vec3 uYellow;
uniform vec3 uInk;
out vec4 color;

vec3 turn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec3 hash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}
// The flat pieces between the creases: how each one leans, and how near the next crease is
vec4 pieces(vec3 p) {
  vec3 cell = floor(p), inside = fract(p), nearest = vec3(0);
  float first = 9.0, second = 9.0;
  for (int i = 0; i < 27; i++) {
    vec3 step_ = vec3(i % 3, (i / 3) % 3, i / 9) - 1.0;
    float far = length(step_ + hash(cell + step_ + 50.0) - inside);
    if (far < first) { second = first; first = far; nearest = cell + step_; }
    else if (far < second) second = far;
  }
  return vec4(hash(nearest + 80.0) * 2.0 - 1.0, second - first);
}

void main() {
  vec2 p = (gl_PointCoord * 2.0 - 1.0) * vec2(1.1, -1.1);
  float r = length(p);
  if (uShadow > 0.5) {
    color = vec4(0, 0, 0, 0.22 * smoothstep(1.05, 0.35, r));
    color.rgb = uInk * 0.35 * color.a;
    return;
  }
  vec4 back = vec4(-vTurned.xyz, vTurned.w);
  vec3 from = turn(back, vec3(p, 0)), ray = turn(back, vec3(0, 0, -1));
  vec3 shift = vec3(vSeed, vSeed * 1.7, vSeed * 0.6);

  // A lump with flat sides: where the ray goes in and comes out again
  float into = -9.0, before = -9.0, out_ = 9.0;
  vec3 side = vec3(0);
  for (int i = 0; i < SIDES; i++) {
    float height = 1.0 - (float(i) + 0.5) * 2.0 / float(SIDES), around = float(i) * 2.39996;
    vec3 random = hash(shift + float(i) * 7.3);
    vec3 n = vec3(cos(around) * sqrt(1.0 - height * height), height, sin(around) * sqrt(1.0 - height * height));
    n = normalize(n + (random - 0.5) * 0.7);
    float slope = dot(n, ray), at = (0.80 + 0.16 * random.y - dot(n, from)) / slope;
    if (slope > 0.0) out_ = min(out_, at);
    else if (at > into) { before = into; into = at; side = n; }
    else before = max(before, at);
  }
  if (out_ < into) discard;
  vec3 on = from + ray * into;
  // Three layers of creases, each finer than the one before and bent by it
  vec4 folds = pieces(on * vec3(3.4, 1.7, 2.4) + shift);
  vec4 small = pieces(on.zxy * vec3(6.5, 3.2, 4.6) + folds.xyz * 0.45 + shift);
  // Loose corners of the sheet make the outline uneven.
  float cover = smoothstep(0.0, 0.10, out_ - into - 0.38 * max(0.0, folds.y) - 0.1 * max(0.0, small.y));
  if (cover <= 0.0) discard;
  vec4 fine = pieces(on.yzx * vec3(12.0, 6.0, 8.5) + small.xyz * 0.35 + shift);
  vec3 normal = turn(vTurned, normalize(side * 0.55 + on * 0.45 + folds.xyz * 0.75 + small.xyz * 0.4 + fine.xyz * 0.14));
  float light = dot(normal, normalize(vec3(-0.5, 0.7, 0.5)));
  // Paper lets light through, so its dark sides stay bright.
  float shade = 0.66 + 0.37 * smoothstep(-0.7, 0.8, light);
  // A sharp bright ridge with a soft dark fold beside it
  shade += 0.07 * smoothstep(0.045, 0.0, folds.w) + 0.06 * smoothstep(0.05, 0.0, small.w);
  shade -= 0.09 * smoothstep(0.24, 0.05, folds.w) * (0.5 + 0.5 * small.x) + 0.05 * smoothstep(0.2, 0.04, small.w);
  // Thin at the edge, so the light shines through
  shade += 0.10 * smoothstep(0.7, 0.05, out_ - into);
  shade *= 0.84 + 0.16 * smoothstep(-0.95, 0.1, p.y);

  // What is left of the line that crossed the task out
  float line = abs(dot(on, normalize(hash(shift) - 0.5)) - 0.15 + 0.06 * folds.x);
  vec3 paper = mix(uPaper, uYellow, vYellow);
  paper = mix(paper, uInk, 0.8 * smoothstep(0.045, 0.030, line));
  color = vec4(paper * shade, 1) * cover;
}`;

const FLOATS = 9;

export function createDrawing(canvas: HTMLCanvasElement): Drawing {
  return createRoundPaper(canvas) ?? createFlatPaper(canvas);
}

function createRoundPaper(canvas: HTMLCanvasElement): Drawing | null {
  // A canvas that had WebGL once can't be drawn on flat, so this asks on another one.
  const trial = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!trial || drawsOnProcessor(trial)) return null;
  trial.getExtension('WEBGL_lose_context')?.loseContext();
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const [place, size, offset] of [[0, 4, 0], [1, 4, 4], [2, 1, 8]]) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, size, gl.FLOAT, false, FLOATS * 4, offset * 4);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const places = { size: uniform('uSize'), ratio: uniform('uRatio'), shadow: uniform('uShadow'), paper: uniform('uPaper'), yellow: uniform('uYellow'), ink: uniform('uInk') };

  return {
    resize(width, height) {
      const ratio = Math.min(1.5, devicePixelRatio);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(places.size, width, height);
      gl.uniform1f(places.ratio, ratio);
    },
    draw(balls, look) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!balls.length) return;
      gl.uniform3fv(places.paper, toNumbers(look.paper));
      gl.uniform3fv(places.yellow, toNumbers(look.yellow));
      gl.uniform3fv(places.ink, toNumbers(look.ink));
      const data = balls.flatMap(({ x, y, radius, seed, turned, isYellow }) => [x, y, radius, seed, ...turned, isYellow ? 1 : 0]);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
      for (const shadow of [1, 0]) {
        gl.uniform1f(places.shadow, shadow);
        gl.drawArrays(gl.POINTS, 0, balls.length);
      }
    },
  };
}

// Some browsers draw WebGL on the processor if there is no graphics card.
function drawsOnProcessor(gl: WebGL2RenderingContext): boolean {
  const names = gl.getExtension('WEBGL_debug_renderer_info');
  const name = gl.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  return /swiftshader|llvmpipe|softpipe|basic render|software/i.test(name);
}

function createFlatPaper(canvas: HTMLCanvasElement): Drawing {
  const pen = canvas.getContext('2d');
  return {
    resize(width, height) {
      const ratio = Math.min(1.5, devicePixelRatio);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      pen?.setTransform(ratio, 0, 0, ratio, 0, 0);
    },
    draw(balls, look) {
      if (!pen) return;
      pen.clearRect(0, 0, canvas.width, canvas.height);
      for (const { x, y, radius, seed, turned, isYellow } of balls) {
        const angle = Math.atan2(turned[2], turned[3]) * 2;
        const corner = (i: number, share: number) => {
          const at = angle + (i / 9) * Math.PI * 2;
          const far = radius * share * (0.92 + 0.08 * Math.sin(seed + i * 2.3));
          return [x + Math.cos(at) * far, y + Math.sin(at) * far] as const;
        };
        pen.beginPath();
        for (let i = 0; i < 9; i += 1) pen.lineTo(...corner(i, 1));
        pen.closePath();
        pen.fillStyle = isYellow ? look.yellow : look.paper;
        pen.fill();
        pen.strokeStyle = look.ink;
        pen.globalAlpha = 0.35;
        pen.stroke();
        pen.beginPath();
        for (const [from, to] of [[0, 4], [2, 6], [5, 8], [1, 7]]) {
          pen.moveTo(...corner(from, 0.95));
          pen.lineTo(...corner(to, 0.35));
        }
        pen.stroke();
        pen.globalAlpha = 1;
      }
    },
  };
}

function toNumbers(hex: string): [number, number, number] {
  const at = (from: number) => parseInt(hex.slice(from, from + 2), 16) / 255;
  return [at(1), at(3), at(5)];
}
