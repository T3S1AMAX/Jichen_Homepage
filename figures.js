/* Original, schematic illustrations. Coordinates are in print space (480 × 300).
   Time t runs from 0 to 1, so every plate is also a reproducible still. */
const ResearchArt = (() => {
  'use strict';
  const ink = '#211f1b', paper = '#fff8e8', red = '#d75128', blue = '#305796';
  const { sin, cos, PI, abs, max, min, sqrt, floor, exp } = Math;
  const turn = 2 * PI;
  const mix = (a, b, t) => a + (b - a) * t;
  const lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  const clamp = n => min(1, max(0, n));
  const smooth = n => (1 - cos(PI * clamp(n))) / 2;
  const series = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));
  const polar = (x, y, r, a) => [x + cos(a) * r, y + sin(a) * r];
  function colorPath(c, fill, stroke, width) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function path(c, pts, stroke = ink, width = 1.5, fill = null) {
    c.beginPath();
    c.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
    if (fill) c.closePath();
    colorPath(c, fill, stroke, width);
  }
  const poly = (c, pts, fill, stroke = ink, w = 1.5) => path(c, pts, stroke, w, fill);
  function oval(c, x, y, rx, ry, fill, stroke, w = 1.5, a = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, turn);
    colorPath(c, fill, stroke, w);
  }
  const dot = (c, x, y, r, fill = ink, stroke, w) => oval(c, x, y, r, r, fill, stroke, w);
  function dashed(c, pts, color = ink, w = 1, d = [2, 5]) {
    c.setLineDash(d); path(c, pts, color, w); c.setLineDash([]);
  }
  function arrow(c, pts, color = ink, w = 2, size = 9) {
    const tip = pts.at(-1), back = pts.at(-2);
    const angle = Math.atan2(back[1] - tip[1], back[0] - tip[0]);
    path(c, pts, color, w);
    poly(c, [tip, polar(...tip, size, angle + .45), polar(...tip, size * .72, angle),
      polar(...tip, size, angle - .45)], color, color, w * .6);
  }
  function stripe(c, quad, count, color = ink, width = 1) {
    for (let i = 1; i < count; i++) {
      path(c, [lerp(quad[0], quad[1], i / count), lerp(quad[3], quad[2], i / count)], color, width);
    }
  }
  function hatchBall(c, x, y, r, fill, color = ink, width = 1.5) {
    c.save();
    c.translate(x, y);
    c.rotate(-.56);
    dot(c, 0, 0, r, fill, color, width);
    c.clip();
    const n = Math.ceil(r / 1.9);
    for (let i = 0; i < n; i++) {
      const a = (i + .2) / n;
      const y0 = (a * 1.5 - .5) * r;
      const span = sqrt(max(0, r * r - y0 * y0));
      c.beginPath();
      c.moveTo(-span, y0);
      c.quadraticCurveTo(0, y0 + span * (1 - a) * 1.22, span, y0);
      colorPath(c, null, color, .65 + 1.25 * a);
    }
    c.restore();
  }
  function guide(c, x, y, r = 4) {
    path(c, [[x - r, y], [x + r, y]], ink, 1);
    path(c, [[x, y - r], [x, y + r]], ink, 1);
  }

  /* Cover plate. A bundle of trajectories winds around a second, tilted
     family of curves. Nonlinear spacing creates the darker engraved edges. */
  function cover(c) {
    const terra = '#cd532f', bone = '#f8f7f2';
    const family = (n, draw, tone) => {
      for (let i = 0; i <= n; i++) {
        const v = .5 - .5 * cos(PI * i / n);
        c.beginPath(); draw(v); colorPath(c, null, tone, .96);
      }
    };
    dashed(c, [[24, 317], [570, 71]], '#837a66', .82, [3, 5]);
    dashed(c, [[172, 43], [423, 365]], '#837a66', .82, [3, 5]);
    c.setLineDash([1.5, 5]);
    oval(c, 308, 203, 263, 95, null, '#6d665a', .95, .27);
    c.setLineDash([]);
    [[172, 43], [423, 365], [24, 317], [570, 71]].forEach(p => guide(c, ...p));
    dot(c, 427, 106, 68, terra);
    family(52, v => {
      c.moveTo(25 + v * 12, 232 + 70 * v);
      c.bezierCurveTo(110, 241 - 350 * v, 217 - 220 * v, 318 - 275 * v, 260, 256 - v * 144);
      c.bezierCurveTo(361 + 114 * v, 129 + v * 26, 229 + 208 * v, 4 + 28 * v, 185 + 210 * v, 56 + 6 * v);
      c.bezierCurveTo(94 + 238 * v, 161 + 30 * v, 329 + 82 * v, 480 - 67 * v, 577, 224 - 101 * v);
    }, ink);
    family(37, v => {
      c.moveTo(70 - 35 * v, 134 - v * 41);
      c.bezierCurveTo(193 + 68 * v, 62 + 3 * v, 190 + 7 * v, 386 - 110 * v, 333 + 132 * v, 349 - 33 * v);
      c.bezierCurveTo(510 + 154 * v, 306 - 61 * v, 533 - 87 * v, 92 - 52 * v, 441 - v * 24, 93 + v * 44);
    }, terra);
    hatchBall(c, 161, 292, 38, bone, ink, 1.6);
    dot(c, 98, 284, 6, ink);
    dot(c, 511, 98, 6.5, ink);
    dot(c, 396, 361, 9.7, terra);
    dot(c, 63, 180, 8.5, bone, ink, 1.6);
    dot(c, 345, 35, 4.5, ink);
    dot(c, 529, 314, 4.2, ink);
  }

  // A circuit on the isometric plane. Compare token bits first, then stored state.
  function chip(c, t) {
    const loc = (u, v, z = 0) => [240 + u - v, 130 + (u + v) * .55 + z];
    const surface = (d, z) => [loc(-d, -d, z), loc(d, -d, z), loc(d, d, z), loc(-d, d, z)];
    const sides = (d, z, height, top, edge) => {
      const a = surface(d, z), b = surface(d, z + height);
      const left = [a[2], a[3], b[3], b[2]];
      poly(c, left, edge); stripe(c, left, 42, ink, .9);
      poly(c, [a[1], a[2], b[2], b[1]], ink);
      poly(c, a, top);
    };
    for (let side = 0; side < 4; side++) {
      const sign = side % 2 ? 1 : -1;
      const point = (a, b) => side < 2 ? loc(sign * a, b, 22) : loc(b, sign * a, 22);
      for (let i = -6; i <= 6; i++) {
        const pin = i * 11, length = 99 + (i * i + side * 3) % 7 * 5;
        const bend = Math.sign(i) * (13 + ((i + 6) * 5 + side) % 9);
        const end = (i * i * 7 + side * 4) % 5;
        const wire = [point(68, pin), point(length, pin),
          point(length + abs(bend), pin + bend), point(length + (end === 0 ? 116 : 43 + end * 12), pin + bend)];
        path(c, wire, ink, i % 3 === 0 ? 2.2 : 1.2);
        dot(c, ...wire[3], 3.5, i % 3 ? '#efab89' : paper, ink, 1.4);
        if ((i + side) % 3 === 0) {
          const k = ((t * 3 + (i + 6) * .11 + side * .18) % 1) * 3;
          const s = floor(k);
          dot(c, ...lerp(wire[s], wire[s + 1], k - s), 4.8, paper, ink, 1.2);
        }
        const legs = [point(67, pin), point(79, pin), point(79, pin + 5), point(67, pin + 5)];
        poly(c, legs, '#f8d891', ink, 1.2);
      }
    }
    sides(71, 5, 22, '#393732', '#ddd2b6');
    sides(60, -1, 6, '#f3c396', '#ffecd7');
    sides(53, -9, 8, paper, ink);
    for (let i = 0; i < 4; i++) dot(c, ...surface(56, -1)[i], 1.9, ink);
    for (const j of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 12;
        const p = j * 15, mismatch = i === 4 && t > .32 && t < .69;
        const on = (i === 1 || i === 2 || i === 4 || i === 6) !== (mismatch && j === 1);
        const bits = [loc(x - 4.5, p - 10, -9), loc(x + 4.5, p - 10, -9),
          loc(x + 4.5, p + 10, -9), loc(x - 4.5, p + 10, -9)];
        poly(c, bits, on ? mismatch ? red : ink : paper, mismatch ? red : ink, 1.4);
        if (mismatch) dot(c, ...loc(x, p, -9), 2.1, on ? paper : red);
      }
    }
    const scan = (t * 3) % 1 * 87 - 43.5;
    path(c, [loc(scan, -40, -9), loc(scan, 40, -9)], red, 2.3);
    dot(c, ...loc(scan, -40, -9), 4, red);
    dot(c, ...loc(scan, 40, -9), 4, red);
  }

  // A gate carries a decoder output around the arch into the next token.
  function loop(c, t) {
    const purple = '#59469d', lilac = '#c7c6e7';
    const running = t * 3;
    const token = floor(running), phase = running - token;
    const arch = (u, v) => {
      const angle = PI * u;
      return [238 + (142 + 29 * v) * cos(angle) + (v - .5) * 46 * sin(angle * 2),
        161 - (75 + 47 * v) * sin(angle) + 9 * cos(angle) + (v - .5) * 30 * cos(2 * angle)];
    };
    for (let i = 0; i < 24; i++) {
      path(c, series(84, u => arch(u, i / 23)), ink, i % 8 ? .94 : 1.55);
    }
    const transit = phase < .55 ? phase / .55 : 1;
    const state = arch(.26 + .62 * transit, .5);
    if (phase < .55) {
      for (let i = 4; i > 0; i--) dot(c, ...arch(.26 + .62 * transit - i * .024, .5), 7 - i, paper, ink, 1);
      hatchBall(c, ...state, 15, '#f68e55', ink);
    }
    arrow(c, [[86, 133], [81, 170]], ink, 3, 14);
    const slots = [105, 186, 267, 348];
    const rises = slots.map((x, i) => {
      const from = i === token ? 1 - smooth((phase - .37) / .28) : 0;
      const to = i === token + 1 ? smooth((phase - .45) / .32) : 0;
      return from + to;
    });
    path(c, [[32, 212], [446, 168]], ink, 2);
    for (const [i, x] of slots.entries()) {
      const y = 207 - 9 * i, lift = rises[i] * 19;
      const panel = [[x - 22, y - 49 - lift], [x + 31, y - 73 - lift], [x + 31, y + 15 - lift], [x - 22, y + 39 - lift]];
      const base = panel.map(([a, b]) => [a + 11, b + 5]);
      const cap = [panel[1], base[1], base[2], panel[2]];
      poly(c, base, ink);
      poly(c, cap, lilac);
      stripe(c, [cap[0], cap[3], cap[2], cap[1]], 21, ink, 1);
      poly(c, panel, rises[i] > .5 ? '#f59e68' : paper, ink, 2);
      const vector = j => [x + 4, y - 16 - lift + j];
      for (let j = 0; j < 7; j++) {
        const [a, b] = vector((j - 3) * 8);
        const size = 5 + (3 * i + j * 7) % 12;
        path(c, [[a - size, b + size * .45], [a + size, b - size * .45]], ink, j % 2 ? 1.5 : 3.5);
      }
      dashed(c, [[x + 8, y + 35 - lift], [x + 8, y + 54]], ink, 1);
      dot(c, x + 8, y + 53, 5, rises[i] > .5 ? ink : lilac, ink);
    }
    arrow(c, [[402, 172], [451, 167]], ink, 2.5, 13);
    dot(c, 30, 212, 6, purple, ink);
    arrow(c, series(8, u => arch(.47 + u * .067, .5)), paper, 2.7, 13);
    if (phase >= .55) {
      const pos = smooth((phase - .55) / .45);
      hatchBall(c, mix(75, 394, pos), 198 - 36 * pos, 13, '#f68e55', ink);
    }
  }

  function block(c, x, y, r, h, top, side, edge, hatch = false) {
    const b = r * .51;
    const a = [[x - r, y - h], [x, y - b - h], [x + r, y - h], [x, y + b - h]];
    const left = [a[0], a[3], [x, y + b], [x - r, y]];
    const right = [a[3], a[2], [x + r, y], [x, y + b]];
    poly(c, left, side, ink, 1.25);
    if (hatch) stripe(c, left, Math.round(r / 3), ink, .95);
    poly(c, right, edge, ink, 1.25);
    poly(c, a, top, ink, 1.4);
  }

  // A write changes a band of matrix elements. A read samples the new matrix.
  function memory(c, t) {
    const pine = '#285d4c', mint = '#a1c3a3', orange = '#f69556';
    const coord = (i, j) => [240 + (i - j) * 26, 97 + (i + j) * 13.3];
    const write = smooth((t - .04) / .42) - smooth((t - .91) / .09);
    const read = smooth((t - .48) / .39);
    const key = [58, 69], value = [422, 69], query = [63, 216], output = [417, 216];
    const lines = [[key, [197, 130]], [value, [283, 130]], [query, [196, 145]], [[284, 145], output]];
    lines.forEach(([a, b], j) => {
      for (let k = -1; k <= 1; k++) path(c, [[a[0], a[1] + k * 6], [b[0], b[1] + k * 6]], ink, 1.25);
      const n = j < 2 ? smooth(t / .26) : j === 2 ? smooth((t - .46) / .23) : smooth((t - .65) / .23);
      if (n > 0 && n < 1) dot(c, ...lerp(a, b, n), 6.8, orange, ink);
    });
    for (let n = 0; n <= 12; n++) {
      for (let i = max(0, n - 6); i <= min(6, n); i++) {
        const j = n - i;
        const [x, y] = coord(i, j);
        const a = exp(-((j - 3) ** 2) / 1.3);
        const wave = exp(-((i - 6 * read) ** 2) * 2) * sin(PI * read);
        const h = 13 + (sin(i * 1.6 + j) + 1) * 9 + (cos(j * 1.7 - i * .2) + 1) * 11
          + 22 * a * write + 15 * wave;
        const active = j === 3 && write > .5 || wave > .5;
        const standout = (i === 3 && j === 5) || (i === 5 && j === 1) || (i === 1 && j === 1);
        block(c, x, y, 22.8, h, active || standout ? orange : (i + j) % 4 ? paper : '#d3e5bb',
          active ? '#e8ba77' : mint, standout ? ink : pine, true);
        if (active || standout) dot(c, x, y - h, 3.3, ink);
      }
    }
    for (const [i, p] of [key, value, query, output].entries()) {
      if (i % 2) hatchBall(c, ...p, 13, i === 1 || t > .84 ? orange : paper);
      else block(c, p[0], p[1] + 5, 16, 15, paper, mint, ink, true);
    }
  }

  function bond(c, a, b, width = 7) {
    path(c, [a, b], ink, width + 2.8);
    path(c, [a, b], paper, width);
    path(c, [[a[0], a[1] + width * .26], [b[0], b[1] + width * .26]], ink, width * .27);
  }

  // Circular polarizations propagate along the same axis. The drawing
  // exaggerates the differential absorption so it is visible at card size.
  function vcd(c, t) {
    for (const sign of [-1, 1]) {
      const center = 148 + sign * 37;
      const tone = sign === 1 ? blue : '#b2401d';
      dashed(c, [[0, center], [480, center]], ink, .8);
      const wave = (x, s) => {
        const a = sign * (x / 66 - 5 * t) * turn + s;
        const amplitude = 1 - (sign === 1 ? .26 : .66) * smooth((x - 200) / 80);
        return [x + 14 * cos(a) * amplitude, center + 36 * sin(a) * amplitude];
      };
      for (let i = 0; i < 9; i++) {
        path(c, series(360, u => wave(u * 530 - 25, i * .079)), tone, i === 4 ? 1.8 : 1);
      }
      for (const x of [50, 390]) {
        const f = (t * 5) % 1;
        dot(c, ...wave(x + 66 * f, .33), 5, paper, tone, 2);
      }
      const x = 79, y = sign === -1 ? 49 : 246;
      arrow(c, series(31, u => polar(x, y, 14, sign * (u * 5.1 + .45))), ink, 1.8, 7);
    }
    const a = sin(turn * 5 * t);
    const left = [215 - a * 3, 165 + a * 2], right = [265 + a * 3, 124 - a * 2];
    const atoms = [
      [left, [151 - 6 * a, 156 + 8 * a], 15], [right, [268 - 5 * a, 54 - 3 * a], 15],
      [left, [209 + a * 8, 235 + a * 3], 19], [right, [326 + 7 * a, 137 - 5 * a], 19],
      [left, [170 - a * 8, 98 - 2 * a], 23], [right, [303 + a * 8, 194 + 5 * a], 23]
    ];
    atoms.forEach(([p, q, r]) => { bond(c, p, q, 8); hatchBall(c, ...q, r, paper); });
    bond(c, left, right, 16);
    for (const p of [left, right]) hatchBall(c, ...p, 28, ink, '#eec371', 1.5);
  }

  function choice(c, x, y, i, on) {
    const fill = on ? '#f8a55e' : paper;
    if (i === 0) hatchBall(c, x, y, 15, fill);
    if (i === 1) poly(c, [[x, y - 15], [x + 15, y], [x, y + 15], [x - 15, y]], ink);
    if (i === 2) {
      const q = [[x - 13, y - 13], [x + 13, y - 13], [x + 13, y + 13], [x - 13, y + 13]];
      poly(c, q, fill); stripe(c, q, 6, ink, 1.6);
    }
    if (i === 3 || i === 5) {
      const n = i === 5 ? 8 : 4;
      poly(c, series(2 * n, (_, j) => polar(x, y, j % 2 ? 8 : 18, j * PI / n)), i === 5 ? '#ec8244' : ink);
    }
    if (i === 4) poly(c, [[x, y - 16], [x + 16, y + 12], [x - 16, y + 12]], fill);
    if (i === 6) { dot(c, x, y, 15, ink); dot(c, x, y, 7, '#bcd3e4'); }
    if (i === 7) block(c, x, y + 7, 16, 15, paper, '#9eafcb', ink, true);
  }

  // Three yes/no questions successively rule out half the candidates.
  function questions(c, t) {
    const target = 5, phase = t * 3.55, step = min(3, floor(phase));
    const pos = (level, i) => [(i + .5) * 408 / 2 ** level + 36, [41, 98, 158, 224][level]];
    const active = (level, i) => level <= step ? i === target >> (3 - level) :
      i >> (level - step) === target >> (3 - step);
    for (let level = 1; level <= 3; level++) {
      for (let i = 0; i < 2 ** level; i++) {
        const p = pos(level - 1, i >> 1), q = pos(level, i);
        const curve = u => [mix(p[0], q[0], u), mix(p[1], q[1], u * (1.7 - .7 * u)) - 8 * sin(PI * u)];
        const chosen = i === target >> (3 - level);
        const reveal = smooth((phase - level + 1) / .76);
        if (!active(level, i)) c.globalAlpha = .23;
        const edge = series(20, curve);
        if (chosen && phase >= level - 1) {
          path(c, edge, ink, 7);
          path(c, series(20, u => curve(u * reveal)), '#e56d36', 3.3);
          dot(c, ...curve(reveal), 6.4, '#f7a161', ink);
        } else {
          path(c, edge, ink, 1.8);
        }
        if (level === 3) choice(c, ...q, i, chosen && reveal > .8);
        c.globalAlpha = 1;
      }
    }
    for (let level = 0; level < 3; level++) {
      for (let i = 0; i < 2 ** level; i++) {
        const [x, y] = pos(level, i), r = 22 - level * 3.5;
        if (!active(level, i)) c.globalAlpha = .24;
        dot(c, x + 3, y + 4, r, ink);
        dot(c, x, y, r, level === step && active(level, i) ? '#f9b16c' : paper, ink, 1.8);
        if (step > level && active(level, i)) {
          path(c, [[x - 7, y], [x - 2, y + 5], [x + 7, y - 5]], ink, 2.8);
        } else {
          // Draw the question mark as ink, independent of local glyph metrics.
          c.beginPath(); c.moveTo(x - 5, y - 4);
          c.bezierCurveTo(x - 5, y - 12, x + 7, y - 11, x + 5, y - 4);
          c.bezierCurveTo(x + 4, y - 1, x, y - 1, x, y + 3);
          colorPath(c, null, ink, 2.7); dot(c, x, y + 8, 1.6);
        }
        c.globalAlpha = 1;
      }
    }
    if (step === 3) dot(c, ...pos(3, target), 24, null, ink, 1.6);
  }

  function pine(c, x, y, size) {
    c.save(); c.translate(x, y); c.scale(size, size);
    path(c, [[0, 0], [0, -16]], ink, 3);
    for (let j = 0; j < 3; j++) {
      const h = -9 - j * 9, w = 13 - j * 2;
      poly(c, [[-w, h], [0, h - 22], [w, h]], '#447360', ink, 1.6);
      poly(c, [[-w, h], [0, h - 22], [0, h]], ink);
    }
    c.restore();
  }

  function mountain(c, x, y, h) {
    const tip = [x + 6, y - h], foot = [x + 10, y + 6];
    const a = [x - h * .59, y - 9], b = [x + h * .68, y - 10];
    poly(c, [a, tip, foot], '#ffdd9c');
    poly(c, [foot, tip, b], '#a26e6c');
    for (let j = 1; j < 13; j++) path(c, [tip, lerp(foot, b, j / 13)], ink, 1);
    poly(c, [tip, lerp(tip, b, .45), [x + 18, y - h * .63], [x + 10, y - h * .48],
      [x - 3, y - h * .66], lerp(tip, a, .46)], paper, ink, 1.2);
  }

  // Terrain is derived only from grid coordinates. Reversing the journey
  // restores the same landmarks, even after the camera has moved on.
  function world(c, t) {
    const trip = .5 - .5 * cos(t * turn), offset = 41 * (.45 - trip);
    dot(c, 336 + offset * .24, 69, 33, '#df6243');
    for (const [x, y] of [[86, 89], [110, 52], [385, 100]]) {
      const d = x - 17 * trip;
      const pts = [[d - 24, y], [d + 26, y]];
      path(c, pts, ink, 1.5);
      c.beginPath(); c.moveTo(d - 20, y);
      c.bezierCurveTo(d - 20, y - 7, d - 15, y - 9, d - 8, y - 9);
      c.bezierCurveTo(d - 4, y - 23, d + 12, y - 17, d + 12, y - 7);
      c.quadraticCurveTo(d + 19, y - 7, d + 21, y); c.closePath();
      colorPath(c, paper, ink, 1.5);
    }
    c.save(); c.translate(offset, 0);
    const xy = (i, j) => [234 + 31 * (i - j), 78 + 15.81 * (i + j)];
    for (let n = 0; n <= 12; n++) {
      for (let i = max(0, n - 6); i <= min(6, n); i++) {
        const j = n - i;
        if (abs(i - j) === 6 || n === 0 || n === 12) continue;
        const [x, y] = xy(i, j);
        const lake = i >= 4 && j >= 3 && n < 10;
        block(c, x, y + 21, 31, 21, lake ? '#8fbaca' : (n % 2 ? '#a7bf88' : '#b9cd90'),
          '#ebbf81', '#655049', true);
        if (lake) {
          for (let k = -1; k < 2; k++) path(c, [[x - 9, y + k * 5], [x + 9, y + k * 5]], paper, 1.5);
        }
      }
    }
    mountain(c, 269, 113, 73);
    mountain(c, 209, 133, 102);
    mountain(c, 160, 145, 58);
    const route = [[89, 159], [142, 181], [191, 158], [234, 179], [284, 154], [325, 136], [383, 159]];
    path(c, route, ink, 11); path(c, route, '#ffdfa2', 8);
    dashed(c, route, ink, 1.2, [1, 5]);
    for (const [x, y, size] of [[298, 123, .92], [324, 119, .67], [135, 155, .7],
      [172, 209, .76], [204, 219, 1.07], [223, 224, .6], [330, 189, .7], [363, 178, 1]]) pine(c, x, y, size);
    for (const [x, y] of [route[0], route.at(-1)]) {
      path(c, [[x, y], [x, y - 36]], ink, 2.5);
      poly(c, [[x, y - 36], [x + 20, y - 29], [x, y - 23]], red, ink, 1.4);
    }
    const s = .4 + trip * (route.length - 1.8), part = min(route.length - 2, floor(s));
    const [x, y] = lerp(route[part], route[part + 1], s - part);
    oval(c, x, y, 12, 4, ink);
    const bob = sin(t * turn * 16) * 2;
    poly(c, [[x - 7, y - 4], [x - 4, y - 19 + bob], [x + 4, y - 19 + bob], [x + 7, y - 4]], red, ink, 1.7);
    dot(c, x, y - 22 + bob, 7.5, paper, ink, 1.9);
    c.restore();
  }

  // The central drive launches a localized pulse. Its preferred propagation
  // direction switches as the relative phase of the drive changes sign.
  function transfer(c, t) {
    const dir = t < .5 ? 1 : -1, clock = t * 2 % 1;
    const pulse = .5 + dir * .51 * clock;
    const strength = u => exp(-(((u - pulse) / .115) ** 2));
    const wire = (u, j = 0) => {
      const a = 3.5 * turn * u + 1.26 + .21 * sin(turn * 8 * t - u * 20) * strength(u);
      const r = 48 + 13 * strength(u) + j;
      return [50 + u * 380 + .91 * r * cos(a), 147 + r * sin(a) - (u - .5) * 90];
    };
    dashed(c, [[19, 202], [461, 93]], ink, 1.1, [5, 5]);
    for (let i = 0; i < 15; i++) {
      const d = i - 7;
      path(c, series(265, u => wire(u, d * 1.44)), i > 10 ? '#387166' : ink, i === 0 ? 1.7 : .88);
    }
    for (let i = 0; i <= 23; i++) {
      const u = i / 23, a = strength(u);
      const r = 6.6 + 2.6 * cos(u * 3.5 * turn) + 5 * a;
      dot(c, ...wire(u), r, a > .51 ? '#eb803f' : i % 2 ? ink : paper, ink, 1.5);
    }
    const [x, y] = wire(.5);
    for (let k = 0; k < 3; k++) {
      const r = (k + (t * 8) % 1) * 8 + 11;
      c.globalAlpha = 1 - k * .28;
      oval(c, x, y, r * .9, r, null, red, 1.4);
    }
    c.globalAlpha = 1;
    hatchBall(c, x, y, 15, '#fc9b51');
    const a = [68, 88], b = [227, 50];
    arrow(c, dir > 0 ? [a, b] : [b, a], ink, 2.7, 15);
    const p = lerp(a, b, dir > 0 ? clock : 1 - clock);
    dot(c, ...p, 7.5, '#f38950', ink);
    const direction = dir === 1 ? [1, -1] : [-1, 1];
    direction.forEach((sign, i) => {
      path(c, series(112, u => [285 + u * 140, 227 + sin(u * turn * 2 - turn * 4 * t + sign * PI / 4) * 13]),
        i ? red : ink, 2.1);
    });
  }

  // Tilted orbital traces resolve a direction of circulation. The two baths
  // differ in temperature, represented by the extent of the local motion.
  function thermal(c, t) {
    const hot = '#c74724', cold = '#345979';
    for (const s of [-1, 1]) {
      const x = 240 + 186 * s, color = s < 0 ? hot : cold;
      for (let j = 0; j < 14; j++) {
        const a = (j / 14 + t * .5) * turn;
        const r = 1.18 + (s < 0 ? .27 : .08) * sin(7 * a + t * turn * 4);
        path(c, [[x + cos(a) * 25, 148 + sin(a) * 67], [x + cos(a) * 32 * r, 148 + sin(a) * 69 * r]], ink, 1.6);
      }
      oval(c, x, 148, 23, 68, color, ink, 2);
      for (let j = 1; j <= 6; j++) oval(c, x - j * 1.55, 148, 23 - j * 2.3, 68 - j * 3.3, null, ink, 1);
      path(c, [[x - 7, 46], [x + 7, 46]], ink, 2.5);
      if (s < 0) path(c, [[x, 39], [x, 53]], ink, 2.5);
    }
    const nuclei = [];
    for (let j = 0; j < 5; j++) {
      const x = 120 + 60 * j, y = 146 + 24 * cos(j * 1.4);
      const a = t * turn * 4 + j * 1.4;
      const r = 54 - 4 * j;
      const pos = u => [x + cos(u) * r * .64 + sin(u) * r * .26, y + sin(u) * r];
      for (let i = 0; i < 7; i++) {
        const radius = 1 - i * .05;
        path(c, series(72, u => lerp([x, y], pos(u * turn), radius)), ink, .86);
      }
      arrow(c, series(22, u => pos(a + u * 1.09)), j < 2 ? hot : cold, 3.5, 11);
      nuclei.push(pos(a));
    }
    const chain = [[54, 148], ...nuclei, [426, 148]];
    for (let j = 1; j < chain.length; j++) bond(c, chain[j - 1], chain[j], 5.5);
    const fills = ['#e8643a', '#f69857', '#fdd392', '#afd0dd', '#668fae'];
    nuclei.forEach(([x, y], i) => hatchBall(c, x, y, 17, fills[i]));
    arrow(c, [[128, 53], [354, 53]], ink, 1.9, 11);
    for (let i = 0; i < 4; i++) {
      const k = (i / 4 + t * 2) % 1;
      dot(c, 134 + k * 201, 53, 5.4 - k * 3, k < .5 ? hot : cold, ink, 1);
    }
  }

  // Identical equilibrium coordinates, different displacement vectors.
  function modes(c, t) {
    dashed(c, [[240, 34], [240, 246]], '#746c77', 1, [2, 5]);
    for (const sign of [-1, 1]) {
      const x = 240 + 113 * sign, y = 146;
      const tone = sign === -1 ? '#b54c26' : '#53448d';
      const a = t * turn * 4, phase = sin(a) * 11;
      const centers = [[x - 30, y + 12], [x + 30, y - 12]];
      const tips = [[-74, -34], [-65, 55], [-7, 83], [10, -79], [74, -50], [67, 36]];
      const atoms = tips.map(([dx, dy], i) => {
        const j = i < 3 ? 0 : 1;
        const angle = Math.atan2(y + dy - centers[j][1], x + dx - centers[j][0]);
        const vector = angle + PI * .5 * (j === 0 ? 1 : sign);
        const p = [x + dx, y + dy];
        return { p, center: centers[j], point: polar(...p, phase, vector), vector };
      });
      for (const atom of atoms) {
        dashed(c, [polar(...atom.p, -22, atom.vector), polar(...atom.p, 30, atom.vector)], tone, 1.2);
        bond(c, atom.center, atom.point, 7);
      }
      bond(c, centers[0], centers[1], 12);
      for (const [i, atom] of atoms.entries()) {
        hatchBall(c, ...atom.point, i % 3 === 2 ? 17 : 13, paper);
        arrow(c, [polar(...atom.point, 17, atom.vector), polar(...atom.point, 35, atom.vector)], tone, 2.6, 10);
      }
      centers.forEach(p => hatchBall(c, ...p, 21, sign < 0 ? '#f29a72' : '#9c91dd'));
      const p = [x - 57, 41];
      dot(c, ...p, 12, ink);
      path(c, [[p[0] - 5, 41], [p[0] + 5, 41]], paper, 1.6);
      if (sign > 0) path(c, [[p[0], 36], [p[0], 46]], paper, 1.6);
    }
  }

  const scenes = {
    chip: { draw: chip, seconds: 8, captions: ['Compare the output bits', 'Stored state can still diverge', 'Correct it and test again'] },
    loop: { draw: loop, seconds: 9, captions: ['Carry the decoder state forward', 'Combine it with the next token', 'Repeat with the new state'] },
    memory: { draw: memory, seconds: 8, captions: ['Write a key and a value', 'Update the memory matrix', 'Read with a query'] },
    vcd: { draw: vcd, seconds: 8, captions: ['Send in opposite polarizations', 'Excite a chiral vibration', 'Compare the light absorbed'] },
    questions: { draw: questions, seconds: 7, captions: ['One question narrows the field', 'A second rules out more options', 'A third identifies the target'] },
    world: { draw: world, seconds: 9, captions: ['Explore a generated landscape', 'Code keeps the world consistent', 'Return to the same landmarks'] },
    transfer: { draw: transfer, seconds: 8, captions: ['Drive the helix at its center', 'Energy travels mainly right', 'Reverse the drive phase', 'Energy travels mainly left'] },
    thermal: { draw: thermal, seconds: 8, captions: ['Heat flows from hot to cold', 'The nuclei move in orbits', 'Their angular momenta can add'] },
    modes: { draw: modes, seconds: 7, captions: ['Start from the same structure', 'Compare the displacement vectors', 'The modes can differ in handedness'] }
  };
  return { cover, scenes };
})();
