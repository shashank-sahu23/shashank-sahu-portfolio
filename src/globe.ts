// A follow-the-sun globe on a plain 2D canvas. The day and night sides show where the sun is right now.
// The canvas is decorative: every market and its local time is also in the page as ordinary buttons.
export interface Place { lat: number; lng: number }
interface Options {
  canvas: HTMLCanvasElement;
  home: Place;
  markets: readonly Place[];
  homeTag: HTMLElement;
  marketTag: HTMLElement;
  onPick(index: number): void;
}
type Vec = readonly [number, number, number];

const RAD = Math.PI / 180;
const POINTS = 11000; // Keep in step with design/globe/land.mjs, which writes LAND.
const LAND = 'AAAAAAAJACEhIAWMhJAVEBICAkLAAJk6AAMgaMAMHJEjM3MEZozMtZh9FvfyZlvee6t/f+Vt7/2dv73+9v732tr9fzt/f+Wt/P2Vt/v2Vt7+31v5eytj9++tvJ2VkfJ3VkbOyUm5Oyk7Z+a0zJ2RlzN3UnbOyOmZOSE/Z+bU3JyQ23NzYn7Oze25OSm35+b0/Jyam3Nzcm5Ozem5OT035+bknJyam3Nzak5Oze25OTU35+b0nJyak3Nzam5Ozem4OTUn5+bU3JyakXFzek5OzKg5OTEnY2T0nJ6aUXEyYk7Nzag5OTWjYmTEnJ6YU3FyYkbNickZMTGnYsTEjJoQE3FyQk7NiYk5NSGnYsTEjJqSk3NySk7MiKkZMSGjZ8TUjJwQUTNySkbPiKkZPSGjZsSUjJ4QUzNqQkZNiCkZNSWn5sSUjJoQU3J6SkZNiSk5NSWnptSUnJISU3JqSk5JiSk5BSWmpJSUnJISU3JKSkbNKSk5BSWmpJSUnIJSUnJKSkRFKSk5BaWmoJSUmIJSUnBKSk1BKSk4JaWkoJQUjJJSUlBKSgVJKSkwNaWkgJQUGpJSUkRKSk0FqSkwJKSkgpQUCoJSUmBISg0BqSkwJKWkgJQUCgJSU2BISE0BKSk0BKSmgJAUCgJSU1AISE0BISkkBKSmgBAUAgJCU0gISAkBoSgkBKSmgBCUAgJCUVgISAkBoSgkBISAkBCUAgJCUUgISEEBISgkBISEoBCQAgpCUVgICAkFISAkFISEolCQEgJCQFkoCAkFoaAkFISAolAQkgpCQEkoCAEFIaAkFISAolCQkgoCQEkoKgEFIaAkFAWAglBQgAoCQEkqKgAFAaAgFASAglBUgAoCQEEqKAAFgagAFASAglBUgAoCUQEqKAAFgagAFQWgAlBUAAoCUQEqKABFoKgAFQWiIlBQAAoCUREqKgAFoKAIFRSiAlBUBAoIUQEqKAZFpKAIFRCCIlBQBAoIQREqKAYF5KAIFBCCAlJQDAqIQQEoIAYFpKAIFRCCAlBQjApIQREoIEYFpKAIFBCCAlBQCApIQQEoIAYFoKAAFBCCAlBACApIQQEoIAQFoKAAFBCCAlBACIpAQQEoIAQFoKAAFIGCAlBACIpAQREoIgUFoIAAFIWCAlBACApAQREoAgUFoIgAFIWCIlBUCopAEREoCgUFoIgAFIEiIlAUAopAEQEoCgVEoIgAFIEiIlAUAopAEREoAkVEoCgAFYEiInAUiohAEREqAkVEoCgAFYEiIlQEiohAURAqAkVEoCgUFYEiIFQEioBAURAqAkVAoAgUEYEiIFQEioBAETAiAkVAqAgUAYEiIFQEioBAETAiAkVAqAgUAYEiYEQEioBAESACAkVAiAgUAYEiYAQEioAAESACAgVACAgUAYECQAQECoAQESgCAgSACAgUAAECQAAECIAAACAAAgSAAAgQAAEAQAAECAABACAAAgCAAAgQAAIAQCAAAAABACAAAACAQAAAAAIAQAAAAAABAAAAAACAAAAAAAIAAAAEAAABAAAAAACAAAAAAAIAAAAAAAABAAAABAIAAAAAAAIAAAAIAAAAAAAABAAAAAAAAAIAAAAIAAAAAAAABAAAABAAAAAAAAAIAAAAAAAABAAAABAAAAAAAAAIAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';
const RADIUS = .425; // Share of the canvas width. The margin leaves room for the arcs.
const SHADE = 128;

const toVec = (lat: number, lng: number): Vec =>
  [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD)];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const turn = (deg: number) => ((deg + 540) % 360 + 360) % 360 - 180; // Into the range -180 to 180

// Where the sun is directly overhead. Accurate to well under a degree.
function overheadSun(now: number): Vec {
  const n = now / 864e5 - 10957.5;
  const g = (357.528 + .9856003 * n) * RAD;
  const long = (280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD;
  const tilt = 23.439 * RAD;
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(long), Math.cos(long)) / RAD;
  return toVec(Math.asin(Math.sin(tilt) * Math.sin(long)) / RAD, turn(ascension - (280.46062 + 360.98564737 * n)));
}

function landPoints() {
  const bits = atob(LAND);
  const points: Vec[] = [];
  for (let i = 0; i < POINTS; i++) {
    if (bits.charCodeAt(i >> 3) & (1 << (i & 7))) {
      points.push(toVec(Math.asin(1 - 2 * (i + .5) / POINTS) / RAD, i * 137.50776405 % 360 - 180));
    }
  }
  return points;
}

// The route between two places, lifted off the surface in the middle.
function route(from: Vec, to: Vec) {
  const angle = Math.acos(clamp(dot(from, to), -1, 1));
  const lift = .05 + .13 * angle / Math.PI;
  return Array.from({ length: 73 }, (_, i): Vec => {
    const t = i / 72, a = Math.sin((1 - t) * angle) / Math.sin(angle), b = Math.sin(t * angle) / Math.sin(angle);
    const height = 1 + lift * Math.sin(Math.PI * t);
    return [0, 1, 2].map(k => (from[k] * a + to[k] * b) * height) as unknown as Vec;
  });
}

// Centre the view between the two places so both ends of the route are in sight.
function viewOf(home: Vec, market: Vec) {
  const mid = [0, 1, 2].map(k => home[k] * .9 + market[k]);
  return {
    lat: clamp(Math.atan2(mid[2], Math.hypot(mid[0], mid[1])) / RAD, -14, 36),
    lng: Math.atan2(mid[1], mid[0]) / RAD,
  };
}

export function createGlobe({ canvas, home, markets, homeTag, marketTag, onPick }: Options) {
  const context = canvas.getContext('2d');
  if (!context) return null;
  const ctx = context;
  const land = landPoints();
  const homeVec = toVec(home.lat, home.lng);
  const pins = markets.map(m => toVec(m.lat, m.lng));
  const routes = pins.map(pin => route(homeVec, pin));
  const views = pins.map(pin => viewOf(homeVec, pin));
  const shade = document.createElement('canvas');
  shade.width = shade.height = SHADE;
  const shadeCtx = shade.getContext('2d')!;
  const pixels = shadeCtx.createImageData(SHADE, SHADE);

  let size = 0, ratio = 1;
  let sun = overheadSun(Date.now()), sunTime = Date.now();
  let selected = 0, open: boolean[] = [];
  let view = { ...views[0] };
  let flight: { from: typeof view; to: typeof view; start: number } | null = null;
  let spin = 0, held: { x: number; y: number; moved: number } | null = null;
  let playing = false, visible = false, frame = 0, last = 0, clock = 0;
  let right: Vec, up: Vec, front: Vec;

  const place = (v: Vec): Vec => [dot(v, right), dot(v, up), dot(v, front)];
  const px = (n: number) => size * (.5 + RADIUS * n);
  const py = (n: number) => size * (.5 - RADIUS * n);

  function paintSphere() {
    const [sx, sy, sz] = place(sun);
    const data = pixels.data;
    for (let row = 0, at = 0; row < SHADE; row++) {
      const y = 1.03 - 2.06 * (row + .5) / SHADE;
      for (let col = 0; col < SHADE; col++, at += 4) {
        const x = 2.06 * (col + .5) / SHADE - 1.03;
        const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
        const light = x * sx + y * sy + z * sz;
        const k = clamp((light + .13) / .3, 0, 1), day = k * k * (3 - 2 * k), rim = (1 - z) ** 1.6;
        const dusk = .8 * Math.exp(-(((light - .01) / .1) ** 2));
        const r = (25 - 9 * rim) * (1 - day) + (252 - 62 * rim) * day;
        const g = (37 - 11 * rim) * (1 - day) + (252 - 43 * rim) * day;
        const b = (84 - 20 * rim) * (1 - day) + (254 - 6 * rim) * day;
        data[at] = r + (255 - r) * dusk;
        data[at + 1] = g + (132 - g) * dusk;
        data[at + 2] = b + (78 - b) * dusk;
        data[at + 3] = 255;
      }
    }
    shadeCtx.putImageData(pixels, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * RADIUS, 0, 7);
    ctx.clip();
    ctx.imageSmoothingQuality = 'high';
    const span = size * RADIUS * 2.06;
    ctx.drawImage(shade, (size - span) / 2, (size - span) / 2, span, span);
    ctx.restore();
  }

  function paintLand() {
    const base = size * .00305;
    const groups = Array.from({ length: 6 }, () => new Path2D());
    for (const point of land) {
      const z = dot(point, front);
      if (z < .03) continue;
      const x = px(dot(point, right)), y = py(dot(point, up)), r = base * (.55 + .5 * z);
      const path = groups[(dot(point, sun) > -.02 ? 0 : 3) + (z > .62 ? 2 : z > .28 ? 1 : 0)];
      path.moveTo(x + r, y);
      path.arc(x, y, r, 0, 7);
    }
    const alpha = [.34, .62, .92];
    groups.forEach((path, i) => {
      ctx.globalAlpha = alpha[i % 3];
      ctx.fillStyle = i < 3 ? '#6179ad' : '#ffc6a3';
      ctx.fill(path);
    });
    ctx.globalAlpha = 1;
  }

  function trace(points: readonly Vec[], from = 0, to = points.length - 1) {
    ctx.beginPath();
    let pen = false;
    for (let i = Math.max(0, from); i <= Math.min(points.length - 1, to); i++) {
      const [x, y, z] = place(points[i]);
      const inSight = z > 0 || x * x + y * y > 1;
      if (inSight) pen ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y));
      pen = inSight;
    }
    ctx.stroke();
  }

  function paintRoutes() {
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = 'rgb(249 87 22 / 34%)';
    routes.forEach((points, i) => { if (i !== selected) trace(points); });
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgb(249 87 22 / 17%)';
    trace(routes[selected]);
    ctx.lineWidth = 2.3;
    ctx.strokeStyle = '#f95716';
    trace(routes[selected]);
    if (!playing) return;
    // A signal travels along the route and back.
    const phase = clock / 1700 % 2, head = Math.round((phase < 1 ? phase : 2 - phase) * 72), back = phase < 1 ? -9 : 9;
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = '#ffe1d2';
    trace(routes[selected], Math.min(head, head + back), Math.max(head, head + back));
  }

  function ring(x: number, y: number, r: number, fill: string, line: string, width: number) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = width;
    ctx.strokeStyle = line;
    ctx.stroke();
  }

  function paintPins() {
    pins.forEach((pin, i) => {
      const [x, y, z] = place(pin);
      if (z < .02) return;
      const cx = px(x), cy = py(y), chosen = i === selected;
      if (open[i] && playing) {
        const wave = (clock / 2200 + i * .21) % 1;
        ctx.beginPath();
        ctx.arc(cx, cy, 5 + wave * 15, 0, 7);
        ctx.fillStyle = `rgb(18 168 115 / ${.38 * (1 - wave)})`;
        ctx.fill();
      }
      ring(cx, cy, chosen ? 6 : 4.2, open[i] ? '#12a873' : '#fff', open[i] ? '#fff' : '#66718c', chosen ? 2.6 : 1.8);
    });
    const [x, y, z] = place(homeVec);
    if (z > .02) ring(px(x), py(y), 6.5, '#f95716', '#fff', 2.8);
  }

  function setTag(tag: HTMLElement, v: Vec) {
    const [x, y, z] = place(v);
    tag.style.transform = `translate(${px(x).toFixed(1)}px,${py(y).toFixed(1)}px)`;
    tag.style.opacity = z > .1 ? '1' : '0';
  }

  function draw() {
    if (!size) return;
    const cosLat = Math.cos(view.lat * RAD), sinLat = Math.sin(view.lat * RAD);
    const cosLng = Math.cos(view.lng * RAD), sinLng = Math.sin(view.lng * RAD);
    right = [-sinLng, cosLng, 0];
    up = [-sinLat * cosLng, -sinLat * sinLng, cosLat];
    front = [cosLat * cosLng, cosLat * sinLng, sinLat];
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, size, size);
    paintSphere();
    paintLand();
    paintRoutes();
    paintPins();
    setTag(homeTag, homeVec);
    setTag(marketTag, pins[selected]);
  }

  function tick(time: number) {
    const step = Math.min(50, time - (last || time));
    last = time;
    clock += step;
    if (Date.now() - sunTime > 30000) sun = overheadSun(sunTime = Date.now());
    if (flight) {
      const t = clamp((performance.now() - flight.start) / 1500, 0, 1);
      const ease = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      view = {
        lat: flight.from.lat + (flight.to.lat - flight.from.lat) * ease,
        lng: flight.from.lng + turn(flight.to.lng - flight.from.lng) * ease,
      };
      if (t === 1) flight = null;
    } else if (!held) {
      view.lng += spin * step;
      spin *= .94 ** (step / 16);
      if (Math.abs(spin) < .0005) spin = 0;
    }
    draw();
    frame = 0;
    queue();
  }
  function queue() {
    if (!frame && visible && (playing || flight || held || spin)) frame = requestAnimationFrame(tick);
    else if (!frame) last = 0;
  }

  new ResizeObserver(() => {
    size = canvas.clientWidth;
    ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = canvas.height = Math.round(size * ratio);
    draw();
  }).observe(canvas);

  canvas.addEventListener('pointerdown', event => {
    if (event.button) return;
    held = { x: event.clientX, y: event.clientY, moved: 0 };
    flight = null;
    spin = 0;
  });
  canvas.addEventListener('pointermove', event => {
    if (!held) return;
    const x = event.clientX - held.x, y = event.clientY - held.y;
    held = { x: event.clientX, y: event.clientY, moved: held.moved + Math.hypot(x, y) };
    if (held.moved > 5 && !canvas.hasPointerCapture(event.pointerId)) canvas.setPointerCapture(event.pointerId);
    const degrees = 57 / (size * RADIUS);
    view = { lat: clamp(view.lat + y * degrees, -50, 60), lng: view.lng - x * degrees };
    spin = -x * degrees / 16;
    if (!frame) queue();
  });
  canvas.addEventListener('pointerup', event => {
    if (held && held.moved < 6) {
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left, y = event.clientY - box.top;
      let nearest = -1, reach = 26;
      pins.forEach((pin, i) => {
        const [a, b, z] = place(pin), distance = Math.hypot(px(a) - x, py(b) - y);
        if (z > 0 && distance < reach) { nearest = i; reach = distance; }
      });
      if (nearest >= 0) onPick(nearest);
    }
    release();
  });
  canvas.addEventListener('pointercancel', () => release());
  function release() {
    held = null;
    if (reduced.matches) spin = 0;
    queue();
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  return {
    select(index: number) {
      selected = index;
      spin = 0;
      if (reduced.matches || !visible) {
        view = { ...views[index] };
        flight = null;
        draw();
      } else {
        flight = { from: { ...view }, to: views[index], start: performance.now() };
        queue();
      }
    },
    setOpen(states: boolean[]) { open = states; if (!frame) draw(); },
    setPlaying(state: boolean) { playing = state; if (!frame) draw(); queue(); },
    setVisible(state: boolean) { visible = state; queue(); },
  };
}
