// Animated ASCII thumbnails for /projects/.
// Each scene is a small canvas drawing. Every character cell is then matched against the real
// shapes of the glyphs, not only their brightness, so edges stay sharp at thumbnail size.

const W = 240, H = 160;            // scene units
const SX = 3, SY = 4;              // samples per character cell
const FONT = '700 100px "Courier New",Courier,monospace';
const GLYPHS = ' .,:;\'"`-_~=+*/\\|()<>[]{}!?ilrvxocsezuntLTJYVXCOU0Q%#&@WMN$';
const INK = '#202520';
const FPS = 14;

const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => (v = clamp(v), v * v * (3 - 2 * v));
const span = (p, from, to) => clamp((p - from) / (to - from));
const mix = (a, b, k) => a + (b - a) * k;
const grey = v => `rgb(${v},${v},${v})`;

/* ---------- Drawing helpers ---------- */

function shade(c, x0, y0, x1, y1, from, to) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, grey(from)); g.addColorStop(1, grey(to));
  return g;
}
function box(c, x, y, w, h, r = 0) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function disc(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); }
function bar(c, x, y, w, h, tone = 0) { c.fillStyle = grey(tone); c.fillRect(x, y, w, h); }
function letter(c, glyph, x, y, size, tone = 0) {
  c.font = `700 ${size}px Arial,Helvetica,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = grey(tone); c.fillText(glyph, x, y);
}
function bust(c, x, base, half, tone = 0) {
  c.fillStyle = grey(tone); disc(c, x, base - half * 1.62, half * .58); c.fill();
  c.beginPath(); c.moveTo(x - half, base); c.bezierCurveTo(x - half, base - half * 1.15, x + half, base - half * 1.15, x + half, base); c.fill();
}

/* ---------- Scenes. p runs 0 to 1, still is the frame shown without motion ---------- */

export const scenes = {
  // Two agents, one GPU: both streams go in, both come out.
  inference: { seconds: 6, still: .3, draw(c, p) {
    const flow = p * 6;
    for (let i = -1; i < 9; i++) {
      const x = (i + flow % 1) * 32;
      disc(c, x, 57, 9); c.fillStyle = '#000'; c.fill();                 // regulation agent
      box(c, x + 7, 95, 19, 17, 2); c.lineWidth = 5; c.strokeStyle = '#000'; c.stroke();  // finance agent
    }
    c.fillStyle = '#fff'; c.fillRect(62, 0, 116, H);
    for (let i = 0; i < 5; i++) { bar(c, 81 + i * 17, 6, 8, 20, 40); bar(c, 81 + i * 17, 134, 8, 20, 40); }
    box(c, 68, 25, 104, 110, 7); c.fillStyle = shade(c, 68, 25, 172, 135, 95, 0); c.fill();
    box(c, 81, 39, 78, 82, 3); c.fillStyle = '#fff'; c.fill();
    // Core cells light up in turn as packets arrive.
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
      const wave = .5 + .5 * Math.cos((flow - (x + y) / 5) * Math.PI * 2);
      bar(c, 88 + x * 23, 46 + y * 24, 18, 19, Math.round(200 * (1 - wave)));
    }
  } },

  // Pieces of one creator, scattered over three networks, become one profile.
  creator: { seconds: 8, still: .6, draw(c, p) {
    const k = ease(span(p, .1, .36)) * (1 - ease(span(p, .88, .99)));
    const drift = Math.sin(p * Math.PI * 4) * 3 * (1 - k);
    const piece = (x, y, angle, w, h, paint) => {
      c.save(); c.translate(x * (1 - k) + 120, y * (1 - k) + 80 + drift); c.rotate(angle * (1 - k)); paint();
      if (k < .98) { box(c, w[0], h[0], w[1], h[1], 4); c.lineWidth = 4; c.strokeStyle = grey(Math.round(40 + k * 215)); c.stroke(); }
      c.restore();
    };
    if (k > .6) {
      const q = span(k, .6, 1);
      box(c, 14, 10, 212, 140, 10); c.lineWidth = 7; c.strokeStyle = grey(Math.round(255 * (1 - q))); c.stroke();
    }
    piece(-34, -12, -.16, [-94, 88], [-58, 118], () => {
      disc(c, -50, -24, 21); c.fillStyle = shade(c, -70, -45, -30, 0, 120, 0); c.fill();
      c.beginPath(); c.ellipse(-50, 48, 36, 40, 0, Math.PI, 0); c.fillStyle = shade(c, -86, 10, -14, 50, 120, 0); c.fill();
    });
    piece(30, -34, .14, [4, 88], [-50, 44], () => { bar(c, 10, -44, 76, 11, 10); bar(c, 10, -24, 48, 8, 120); });
    piece(22, 40, -.1, [4, 88], [-2, 54], () => {
      [.5, .75, .6, .9].forEach((v, i) => {
        const tall = 44 * (v + .12 * Math.sin(p * Math.PI * 12 + i * 1.9));   // live numbers keep changing
        bar(c, 11 + i * 19, 47 - tall, 12, tall, i === 3 ? 0 : 90);
      });
    });
  } },

  // Can scores predict a good hire? A candidate appears in the ball, then becomes a question.
  assessment: { seconds: 8, still: .3, draw(c, p) {
    const cx = 120, cy = 68, r = 62;
    const seen = ease(span(p, .08, .24)) * (1 - ease(span(p, .48, .58))), ask = ease(span(p, .58, .68)) * (1 - ease(span(p, .92, 1)));
    c.save(); disc(c, cx, cy, r - 3); c.clip();
    for (let i = 0; i < 5; i++) {                       // Mist
      c.beginPath();
      for (let x = 50; x <= 190; x += 4) c.lineTo(x, 30 + i * 22 + 7 * Math.sin(x / 15 + p * Math.PI * 2 * (i % 2 ? 2 : -2) + i * 2));
      c.lineWidth = 4; c.strokeStyle = grey(Math.round(mix(110, 225, Math.max(seen, ask)))); c.stroke();
    }
    if (seen) { c.save(); c.translate(0, 26 * (1 - seen)); bust(c, cx, 122, 40, Math.round(255 * (1 - seen))); c.restore(); }
    if (ask) letter(c, '?', cx, 72, 60 + 34 * ask, Math.round(255 * (1 - ask)));
    c.restore();
    const g = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, grey(150)); g.addColorStop(1, grey(0));
    disc(c, cx, cy, r); c.lineWidth = 6; c.strokeStyle = g; c.stroke();
    c.beginPath(); c.arc(cx, cy, r - 12, 3.5, 4.3); c.lineWidth = 5; c.strokeStyle = grey(90); c.stroke();
    c.beginPath(); c.moveTo(82, 129); c.lineTo(158, 129); c.lineTo(178, 157); c.lineTo(62, 157); c.closePath(); c.fillStyle = '#000'; c.fill();
    bar(c, 76, 139, 88, 4, 255);
    [[24, 34, 0], [212, 28, .35], [34, 104, .6], [208, 98, .8]].forEach(([x, y, o]) => {     // Sparks
      const k = Math.max(0, Math.sin((p * 3 + o) * Math.PI * 2)) * 10;
      if (k > 1) { bar(c, x - k, y - 1.7, k * 2, 3.4, 60); bar(c, x - 1.7, y - k, 3.4, k * 2, 60); }
    });
  } },

  // The same detail, written once, runs through every document behind it.
  investigation: { seconds: 7, still: .75, draw(c, p) {
    const n = 7, w = 82, h = 104, typed = ease(span(p, .06, .24)), clear = ease(span(p, .92, 1));
    for (let i = n - 1; i >= 0; i--) {
      const x = 3 + i * 25, y = 53 - i * 8.3 - 3 * Math.sin(Math.PI * span(p, .24 + i * .06, .36 + i * .06));
      box(c, x, y, w, h, 2); c.fillStyle = '#fff'; c.fill();
      c.lineWidth = 3.6; c.strokeStyle = grey(i ? 70 : 0); c.stroke();
      const right = x + w - 6;
      [[14, .5], [27, .78], [68, .8], [81, .6], [92, .74]].forEach(([dy, len], j) => {
        if (i) bar(c, right - 9 - (j % 3) * 2, y + dy, 9 + (j % 3) * 2, 3.6, 140);
        else bar(c, x + 10, y + dy, (w - 20) * len, 4, 90);
      });
      const k = (i ? span(p, .24 + i * .06, .3 + i * .06) : typed) * (1 - clear);
      if (k) bar(c, i ? x + w - 23 : x + 9, y + 40, (i ? 23 : w - 9) * k, 17, 0);
      if (!i && typed < 1 && typed > 0) bar(c, x + 11 + (w - 14) * k, y + 37, 4, 23, 0);
    }
  } },

  // Four strikes. Three return the same score, the fourth returns nothing readable.
  judges: { seconds: 9, still: .1, draw(c, p) {
    const turn = Math.floor(p * 4) % 4, q = p * 4 % 1;
    const lift = q < .16 ? 1 - (q / .16) ** 3 : ease(span(q, .5, .95));
    const hit = span(q, .16, .32);
    bar(c, 8, 138, 96, 13, 0); bar(c, 18, 129, 76, 6, 90);
    c.save(); c.translate(136, 122); c.rotate(lift * .62);
    c.beginPath(); c.moveTo(0, -3); c.lineTo(-84, -17); c.lineWidth = 9; c.strokeStyle = grey(50); c.stroke();
    c.translate(-84, -20); c.rotate(.12);
    box(c, -19, -27, 38, 54, 3); c.fillStyle = shade(c, -19, 0, 19, 0, 130, 0); c.fill();
    box(c, -24, -32, 48, 11, 3); c.fillStyle = '#000'; c.fill();
    box(c, -24, 21, 48, 11, 3); c.fill();
    c.restore();
    if (q > .16 && hit < 1) for (const [x, a] of [[4, -2.5], [106, -.62]]) {
      c.beginPath(); c.moveTo(x + Math.cos(a) * (3 + hit * 8), 126 + Math.sin(a) * (3 + hit * 8));
      c.lineTo(x + Math.cos(a) * (12 + hit * 14), 126 + Math.sin(a) * (12 + hit * 14)); c.lineWidth = 4; c.strokeStyle = grey(60); c.stroke();
    }
    // Score sheet: refreshed on every strike.
    const show = q < .16 ? 0 : ease(span(q, .16, .26)) * (1 - ease(span(q, .92, 1)));
    box(c, 154, 14, 80, 104, 4); c.lineWidth = 5; c.strokeStyle = '#000'; c.stroke();
    if (show) {
      c.save(); c.beginPath(); c.rect(158, 18, 72, 96 * show); c.clip();
      letter(c, turn === 3 ? '?' : '7', 194, 71, 92);
      c.restore();
    }
    for (let i = 0; i < 4; i++) {
      const done = i < turn || (i === turn && show > 0);
      if (done && i < 3) bar(c, 156 + i * 20, 130, 15, 16, 0);
      else { box(c, 157.5 + i * 20, 131.5, 13, 13); c.lineWidth = 3; c.strokeStyle = grey(done ? 0 : 150); c.stroke(); }
    }
  } },

  // A fifth of the iris is missing: the share of glaucoma images the model missed.
  vision: { seconds: 8, still: .3, draw(c, p) {
    const blink = Math.max(...[.12, .62].map(at => 1 - Math.abs(clamp((p - at) / .07) * 2 - 1))) ;
    const open = 1 - ease(blink) * .97;
    const look = 17 * (ease(span(p, .16, .24)) - 2 * ease(span(p, .4, .48)) + ease(span(p, .84, .94)));
    const lens = () => {
      c.beginPath(); c.moveTo(4, 84);
      c.bezierCurveTo(62, 84 - 100 * open, 178, 84 - 100 * open, 236, 84);
      c.bezierCurveTo(178, 84 + 88 * open, 62, 84 + 88 * open, 4, 84);
    };
    c.save(); lens(); c.clip();
    c.translate(120 + look, 82);
    const gap = Math.PI * 2 * .1967, spin = p * Math.PI * 2 - .9, rays = 40;
    disc(c, 0, 0, 51); c.lineWidth = 5; c.strokeStyle = grey(40);
    c.beginPath(); c.arc(0, 0, 51, spin + gap, spin + Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 50, spin + gap, spin + Math.PI * 2); c.closePath(); c.fillStyle = grey(205); c.fill();
    for (let i = 0; i < rays; i++) {
      const a = spin + gap + (Math.PI * 2 - gap) * (i + .5) / rays;
      c.beginPath(); c.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
      c.lineTo(Math.cos(a) * (41 + 7 * (i % 2)), Math.sin(a) * (41 + 7 * (i % 2))); c.lineWidth = 3; c.strokeStyle = grey(20); c.stroke();
    }
    disc(c, 0, 0, 27); c.fillStyle = '#fff'; c.fill();
    disc(c, 0, 0, 23); c.fillStyle = '#000'; c.fill();
    disc(c, 9, -9, 6.5); c.fillStyle = '#fff'; c.fill();
    c.restore();
    lens(); c.lineWidth = 6.5; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.stroke();
  } },

  // Reading everyday words line by line until the lens finds the legal one.
  legal: { seconds: 8, still: .7, draw(c, p) {
    const words = zoom => {
      for (let r = 0; r < 9; r++) {
        let x = 4 + (r % 3) * 3;
        for (let i = 0; x < 232; i++) {
          const len = 12 + ((r * 7 + i * 13) % 5) * 7;
          const target = r === 4 && x < 158 && x + len > 116;
          if (!target) bar(c, x, 8 + r * 17.6, Math.min(len, 236 - x), 5.5, zoom ? 95 : 165);
          x += len + 8;
        }
      }
      letter(c, '§', 137, 81, 30);
    };
    const stops = [[0, 52, 52], [.18, 180, 48], [.36, 60, 106], [.52, 137, 80], [.78, 137, 80], [1, 52, 52]];
    const i = Math.max(1, stops.findIndex(s => s[0] >= p));
    const [a, b] = [stops[i - 1], stops[i]], k = ease(span(p, a[0], b[0]));
    // The hand never holds the lens quite still, and the found sign swells.
    const aimX = mix(a[1], b[1], k), aimY = mix(a[2], b[2], k), r = 47;
    const x = aimX + 5 * Math.sin(p * Math.PI * 8), y = aimY + 4 * Math.cos(p * Math.PI * 6);
    const zoom = 2.4 + .5 * Math.sin(Math.PI * span(p, .5, .8)) ** 2;
    words(false);
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + r * .74, y + r * .74); c.lineTo(x + r * 1.5, y + r * 1.5); c.lineWidth = 23; c.strokeStyle = '#fff'; c.stroke();
    c.beginPath(); c.moveTo(x + r * .74, y + r * .74); c.lineTo(x + r * 1.5, y + r * 1.5); c.lineWidth = 13; c.strokeStyle = '#000'; c.stroke();
    disc(c, x, y, r + 8); c.fillStyle = '#fff'; c.fill();
    c.save(); disc(c, x, y, r - 4); c.clip();
    c.translate(x, y); c.scale(zoom, zoom); c.translate(-aimX, -aimY); words(true); c.restore();
    disc(c, x, y, r); c.lineWidth = 8; c.strokeStyle = shade(c, x - r, y - r, x + r, y + r, 90, 0); c.stroke();
  } },
};

/* ---------- Characters ---------- */

let shapes;
function measure() {
  // Read each glyph's ink from the font the visitor actually has.
  const cell = document.createElement('canvas'), w = cell.width = SX * 20, h = cell.height = SY * 24;
  const c = cell.getContext('2d', { willReadFrequently: true });
  c.font = FONT.replace('100px', h / .95 + 'px'); c.textAlign = 'center'; c.textBaseline = 'middle';
  const raw = [...GLYPHS].map(glyph => {
    c.clearRect(0, 0, w, h); c.fillText(glyph, w / 2, h / 2);
    const data = c.getImageData(0, 0, w, h).data, ink = new Float32Array(SX * SY);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) ink[Math.floor(y / 24) * SX + Math.floor(x / 20)] += data[(y * w + x) * 4 + 3];
    return ink.map(v => v / (255 * 480));
  });
  const top = Math.max(...raw.map(ink => ink.reduce((a, b) => a + b) / ink.length));
  return raw.map(ink => ink.map(v => Math.min(1, v / (top * 1.12))));
}
const known = new Map();
function match(samples, at, stride) {
  let key = 0;
  const cell = [];
  for (let y = 0; y < SY; y++) for (let x = 0; x < SX; x++) {
    const v = Math.round((255 - samples[at + (y * stride + x) * 4]) / 255 * 7);
    cell.push(v / 7); key = key * 8 + v;
  }
  if (!key) return 0;
  if (known.has(key)) return known.get(key);
  let best = 0, least = Infinity;
  shapes.forEach((ink, i) => {
    let d = 0;
    for (let j = 0; j < cell.length; j++) d += (cell[j] - ink[j]) ** 2;
    if (d < least) { least = d; best = i; }
  });
  known.set(key, best);
  return best;
}

/** Draws one frame of a scene, p from 0 to 1, across the whole canvas. */
export function render(canvas, name, p) {
  shapes ||= measure();
  const cols = Math.max(52, Math.min(76, Math.round(canvas.width / canvas.dpr / 4)));
  const rows = Math.round(cols * canvas.height / canvas.width / 1.5);
  const stride = cols * SX;
  let stage = canvas.stage;
  if (!stage || stage.canvas.width !== stride) {
    const art = document.createElement('canvas'); art.width = stride; art.height = rows * SY;
    stage = canvas.stage = art.getContext('2d', { willReadFrequently: true });
  }
  stage.setTransform(1, 0, 0, 1, 0, 0);
  stage.fillStyle = '#fff'; stage.fillRect(0, 0, stride, rows * SY);
  stage.setTransform(stride / W, 0, 0, rows * SY / H, 0, 0);
  stage.save(); scenes[name].draw(stage, p); stage.restore();
  const samples = stage.getImageData(0, 0, stride, rows * SY).data;

  const c = canvas.getContext('2d'), cw = canvas.width / cols, ch = canvas.height / rows;
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.font = FONT.replace('100px', ch * 1.05 + 'px'); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const glyph = match(samples, (y * SY * stride + x * SX) * 4, stride);
    if (glyph) c.fillText(GLYPHS[glyph], (x + .5) * cw, (y + .5) * ch);
  }
}

/* ---------- Playback: only what is on screen, and still for reduced motion ---------- */

function start() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const players = [...document.querySelectorAll('canvas[data-ascii]')].map((canvas, i) => ({ canvas, name: canvas.dataset.ascii, offset: i * .13, visible: false }));
  let request = 0, last = 0;
  const paint = (player, time) => {
    const { seconds, still } = scenes[player.name];
    render(player.canvas, player.name, reduced.matches ? still : (time / 1000 / seconds + still + player.offset) % 1);
  };
  const tick = time => {
    request = 0;
    if (time - last >= 1000 / FPS) { last = time; players.forEach(player => player.visible && paint(player, time)); }
    schedule();
  };
  const schedule = () => { if (!request && !reduced.matches && players.some(player => player.visible)) request = requestAnimationFrame(tick); };
  const resize = new ResizeObserver(entries => entries.forEach(({ target, contentRect }) => {
    if (!contentRect.width) return;
    target.dpr = Math.min(devicePixelRatio || 1, 2);
    target.width = Math.round(contentRect.width * target.dpr); target.height = Math.round(contentRect.height * target.dpr);
    paint(players.find(player => player.canvas === target), performance.now());
  }));
  const watch = new IntersectionObserver(entries => {
    entries.forEach(entry => { players.find(player => player.canvas === entry.target).visible = entry.isIntersecting; });
    schedule();
  });
  players.forEach(({ canvas }) => { resize.observe(canvas); watch.observe(canvas); });
  reduced.addEventListener('change', () => { players.forEach(player => paint(player, performance.now())); schedule(); });
}
start();
