const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  sm = (v, a, b) => {
    v = clamp((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  },
  mix = (a, b, k) => a + (b - a) * k,
  TAU = 6.2832;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16)),
  col = (a, b, k, o = 1) => {
    a = hex(a);
    b = hex(b);
    return `rgba(${a.map((v, i) => Math.round(mix(v, b[i], k)))},${o})`;
  };
const DELAY = 0.3,
  FLY = 7.2,
  N = 18000;
$$('#about p').forEach(
  (p) =>
    (p.innerHTML = p.textContent
      .split(/ /)
      .map((w) => `<span data-l=".12" data-w>${w}</span>`)
      .join(' ')),
);
const sky = $('#sky'),
  cx = sky.getContext('2d'),
  cnt = $('.cap'),
  turn = $$('.turn span');
let A,
  F,
  TB,
  TF,
  fogB,
  occB,
  teams,
  partF,
  partB,
  fogQ = 0.42;
let W,
  H,
  S,
  D = 1,
  Y = 0,
  small,
  tab,
  stops,
  texts,
  heads,
  plants,
  petals,
  rows,
  curve,
  garden,
  trailPts = [],
  motes,
  field,
  pins,
  seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const B = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  rot: 0,
  face: 1,
  air: 1,
  ph: 0,
  wing: 0,
  flex: 0,
  sc: 0.86,
  k: 0,
  att: 0,
  X: 0,
  Y: 0,
};
let t = 0,
  intro = true,
  cur = 0,
  since = 0,
  maxX,
  flux = 1,
  wt = 0,
  wm = 0,
  ws = 0,
  wf = 0,
  wa = 0,
  earth = 1,
  box = null,
  trk = [],
  dust = [],
  em = 0,
  trailY = 0,
  hover = -1,
  wave = 0,
  scare = 0,
  sx = 0,
  sy = 0,
  wind = 0,
  lastS,
  lastTy;
const mouse = { x: -1e4, y: -1e4, px: null, at: -9, mx: 0, my: 0 },
  PT = [];
const doc = (el) => {
  const r = el.getBoundingClientRect();
  return { l: r.left, t: r.top + scrollY, w: r.width, h: r.height, r: r.right, b: r.bottom + scrollY };
};
// things inside a pinned scene stay on screen while the page scrolls through it
const slide = (p) => (p && p.on ? clamp(Y - p.t, 0, p.h - H) : 0);
const place = (el) => {
  const s = el.closest('.pin'),
    b = doc(el);
  if (!s || small) return b;
  const p = pins[s.id],
    q = doc(s.querySelector('.stage')).t - p.t;
  b.t -= q;
  b.b -= q;
  b.pin = p;
  return b;
};
const raw = (id) => {
  const p = pins[id];
  return p.on ? (Y - p.t) / (p.h - H) : (Y + 0.5 * H - p.y) / (0.62 * H) + 0.5;
};
function layout() {
  W = document.documentElement.clientWidth;
  H = sky.clientHeight;
  small = matchMedia('(max-width:900px),(max-height:560px)').matches;
  S = small ? Math.min(0.00092 * H, 0.00135 * W) : Math.min(0.00142 * H, 0.00082 * W);
  Y = scrollY;
  D = Math.min(devicePixelRatio, 1.5);
  for (const c of [$('#back'), $('#front'), sky]) {
    c.width = Math.round(W * D);
    c.height = Math.round(H * D);
  }
  cx.setTransform(D, 0, 0, D, 0, 0);
  pins = {};
  $$('.pin').forEach((s) => (pins[s.id] = { ...doc(s), on: !small, v: pins[s.id]?.v || 0 }));
  const sec = (id) => doc($(id)),
    lx = 337 * S,
    ly = 486 * S,
    ho = sec('#home'),
    co = sec('#contact'),
    tr = sec('#track'),
    mi = place($('.pair')),
    ab = place($('#about p')),
    P = pins,
    at = (id, f) => P[id].t + f * H;
  field = place($('.field'));
  curve = place($('.curve'));
  rows = $$('#skills .row').map((r) => {
    const i = doc(r.querySelector('i')),
      b = doc(r);
    return { el: r, x: i.l + i.w / 2, y: b.t + b.h / 2 };
  });
  const mid = (rows[0].y + rows.at(-1).y) / 2;
  stops = [
    { x: W - lx, y: ho.b - ly, sc: 1, face: 1, k: 1, rest: 1, nav: -1 },
    {
      id: 'about',
      pin: P.about,
      x: W / 2,
      y: ab.t - 0.13 * H,
      sc: 0.66,
      k: 0.5,
      nav: -1,
      mv: () => [(P.about.v - 0.5) * (small ? 0.6 : 0.74) * W, Math.sin(t * 1.3) * 0.012 * H],
    },
    {
      id: 'flame',
      pin: P.flame,
      x: small ? W / 2 : 0.73 * W,
      y: small ? at('flame', 0.4) : at('flame', 0.56),
      sc: 0.55,
      k: 0.6,
      face: 1,
      nav: 0,
      mv: () => [Math.sin(t * 0.7) * 0.01 * W * (2 - earth), Math.sin(t * 1.1) * 0.01 * H * (2 - earth)],
    },
    {
      id: 'star',
      pin: P.star,
      x: small ? W / 2 : 0.25 * W,
      y: at('star', small ? 0.27 : 0.45),
      sc: 0.66,
      k: 0.75,
      face: 1,
      nav: 0,
      mv: () => [0, Math.sin(t * 0.9) * 0.004 * H],
    },
    {
      id: 'track',
      x: small ? W / 2 : 0.8 * W,
      y: small ? tr.t + 0.35 * H : tr.t + tr.h * 0.5,
      sc: 0.58,
      k: 0.5,
      nav: 0,
      mv: (T) => [Math.sin(T * 0.95) * (small ? 0.28 : 0.095) * W, Math.sin(T * 1.9) * 0.15 * H],
    },
    {
      id: 'mirror',
      pin: P.mirror,
      x: W / 2 - (small ? 0.13 : 0.105) * W,
      y: mi.t - 0.1 * H,
      sc: 0.62,
      k: 0.5,
      face: 1,
      nav: 0,
      mv: (T) => [Math.sin(T * 0.8) * 0.02 * W, Math.sin(T * 1.3) * 0.012 * H],
    },
    ...$$('#experience .row,#education .row').map((r) => {
      const i = doc(r.querySelector('i')),
        b = doc(r);
      return { id: 'exp', x: i.l + i.w / 2, y: b.t + b.h / 2, sc: 0.6, k: 0.5, face: 1, nav: 1, rest: 0.6 };
    }),
    {
      id: 'awards',
      pin: P.awards,
      x: field.l + field.w / 2,
      y: field.t + field.h / 2,
      sc: 0.52,
      k: 0.55,
      nav: -1,
      mv: (T) => [Math.sin(T * 0.42) * 0.34 * field.w, Math.sin(T * 0.67 + 1) * 0.32 * field.h],
    },
    {
      id: 'skills',
      x: rows[0].x,
      y: mid,
      sc: 0.52,
      k: 0.35,
      face: 1,
      nav: 2,
      rest: 0.6,
      mv: (T) => {
        const r = rows[hover >= 0 ? hover : Math.floor(T / 2.1) % rows.length];
        return [r.x - rows[0].x, r.y - mid];
      },
    },
    { x: lx, y: co.b + 46 * S - ly, sc: 1, face: -1, k: 1, rest: 1, nav: 3 },
  ];
  for (const s of stops) if (s.pin) s.pin.y = s.y;
  let pts = [
    [-0.3, 0.1],
    [-0.13, 0.17],
    [0.05, 0.255],
    [0.2, 0.225],
    [0.34, 0.27],
    [0.47, 0.3],
    [0.575, 0.43],
    [0.655, 0.425],
  ];
  if (small) {
    stops.forEach((s) => {
      if (s.rest != 1) s.sc *= 1.35;
    });
    const nb = doc($('h1')).b / H;
    pts = [
      [-0.3, 0.5],
      [-0.13, 0.5],
      [0.05, nb + 0.13],
      [0.2, nb + 0.09],
      [0.34, nb + 0.12],
      [0.47, nb + 0.1],
      [mix(0.47, stops[0].x / W, 0.4), nb + 0.16],
      [mix(0.47, stops[0].x / W, 0.75), mix(nb + 0.16, stops[0].y / H, 0.8)],
    ];
  }
  const e = [stops[0].x / W, stops[0].y / H];
  pts.push(e, [e[0] + 0.05, e[1] - 0.08]);
  tab = [];
  let l = 0,
    px,
    py;
  for (let i = 1; i < pts.length - 2; i++)
    for (let j = 0; j < 60; j++) {
      const u = j / 60,
        g = (n) => {
          const [a, b, c, f] = [pts[i - 1][n], pts[i][n], pts[i + 1][n], pts[i + 2][n]];
          return (
            0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - f) * u * u + (3 * b - a - 3 * c + f) * u * u * u)
          );
        },
        x = g(0) * W,
        y = g(1) * H;
      if (px != null) l += Math.hypot(x - px, y - py);
      tab.push([l, x, y]);
      px = x;
      py = y;
    }
  tab.push([l + Math.hypot(e[0] * W - px, e[1] * H - py), e[0] * W, e[1] * H]);
  heads = $$('[data-g]').map((el) => {
    el._o = Object.assign(el._o || { seen: 0 }, { el, b: place(el), f: el.dataset.flip != null });
    cast(el._o);
    return el._o;
  });
  texts = $$('[data-l]').map(
    (el, i) =>
      (el._o = Object.assign(el._o || { seen: 0, v: 0, o: -1, on: 0 }, {
        el,
        b: place(el),
        r: +el.dataset.l || 0.34,
        w: el.dataset.w != null,
      })),
  );
  const ws_ = texts.filter((e) => e.w);
  ws_.forEach((e, i) => (e.i = (i + 0.5) / ws_.length));
  plants = [
    { x: W - 436 * S, b: ho.b, dir: -1 },
    { x: 0, b: co.b + 46 * S, dir: 1 },
  ].map((p, i) => Object.assign(plants?.[i] || { sw: 0, sv: 0, a: 0, wob: 0 }, p));
  // the hidden garden: lilies standing in the dark at both edges, and a low field of them at the end
  seed = 7;
  garden = [];
  const q = (x, b, s, o) =>
    garden.push({
      x,
      b,
      s,
      v: Math.floor(rnd() * 4),
      f: rnd() > 0.5 ? 1 : 0,
      p: rnd() * 6,
      lod: o.lod,
      par: o.par,
      al: o.al,
    });
  let side = 1;
  for (let y = 1.75 * H; y < co.t - 0.1 * H; y += (small ? 0.95 : 0.62) * H) {
    side = -side;
    const far = rnd(),
      s = mix(0.85, 0.42, far);
    q(side > 0 ? W * mix(0.9, 1.0, rnd()) : W * mix(-0.01, 0.05, rnd()), y, s, {
      lod: mix(0.4, 2.6, rnd()),
      par: mix(1.12, 0.72, far),
      al: small ? 0.32 : mix(0.75, 0.5, far),
    });
  }
  const n = small ? 7 : 14,
    far = small ? 9 : 22;
  for (let i = 0; i < far; i++)
    q(W * mix(small ? 0.3 : 0.24, 1.02, (i + rnd()) / far), co.b + (0.01 + 0.05 * rnd()) * H, mix(0.13, 0.2, rnd()), {
      lod: 1.1,
      par: 1,
      al: 0.42 + 0.2 * rnd(),
    });
  for (let i = 0; i < n; i++)
    q(
      W * mix(small ? 0.34 : 0.27, 1.03, (i + 0.2 + 0.6 * rnd()) / n),
      co.b + rnd() * 0.055 * H,
      mix(0.13, 0.235, rnd()),
      { lod: rnd() < 0.4 ? 1.2 : 0, par: 1, al: 1 },
    );
  for (let i = 0; i < 4; i++)
    q(W * mix(-0.02, 0.3, i / 3), co.b + 0.02 * H, mix(0.4, 0.62, rnd()), { lod: 1.8, par: 1, al: 0.6 });
  const hp = small
    ? [
        [0.13, 0.58],
        [0.46, 0.61],
        [0.3, 0.72],
        [0.15, 0.89],
      ]
    : [
        [0.07, 0.2],
        [0.4, 0.88],
        [0.21, 0.9],
        [0.055, 0.86],
        [0.53, 0.17],
        [0.64, 0.89],
      ];
  petals = hp.map((p, i) =>
    Object.assign(petals?.[i] || { dx: 0, dy: 0, vx: 0, vy: 0 }, {
      x: p[0] * W,
      y: p[1] * H,
      i,
      r: [0.4, -0.7, 0.2, 1.1, -0.3, 0.9][i],
    }),
  );
  for (let i = 0; i < (small ? 8 : 16); i++)
    petals.push({ fall: 1, i: i + hp.length, x: rnd() * W, y: rnd() * H * 1.2, r: rnd() * 6, s: 0.55 + rnd() * 0.5 });
  // the gold path beside the career rows
  const ex = stops.filter((s) => s.id == 'exp'),
    chain = (list, k) => {
      for (let i = 1; i < list.length; i++) {
        const a = list[i - 1],
          p = list[i],
          h = p.y - a.y,
          w = k * W * (i % 2 ? 1 : -1),
          m = Math.max(6, Math.round(h / 10));
        for (let j = 0; j < m; j++) {
          const u = j / m,
            v = 1 - u;
          trailPts.push([
            a.x + w * 3 * u * v,
            a.y * v * v * v + 3 * (a.y + h * 0.35) * v * v * u + 3 * (p.y - h * 0.35) * v * u * u + p.y * u * u * u,
          ]);
        }
      }
    };
  trailPts = [];
  const xn = $$('#experience .row').length;
  chain(ex.slice(0, xn), 0.03);
  chain(ex.slice(xn), 0.03);
  chain(rows, 0.018);
  seed = 5;
  motes = Array.from({ length: 110 }, () => ({
    x: rnd() * W,
    y: rnd() * H,
    r: 0.5 + rnd() * 1.3,
    p: rnd() * 6.3,
    z: 0.2 + rnd() * 0.5,
  }));
  occB = B_(A, occB, W / 3, H / 3);
  fogB = B_(A, fogB, W * fogQ, H * fogQ);
}
const B_ = (G, o, w, h) => {
  if (o) {
    G.gl.deleteTexture(o.t);
    G.gl.deleteFramebuffer(o.f);
  }
  return G.fbo(Math.max(2, Math.round(w)), Math.max(2, Math.round(h)));
};
// a picture of each heading, so its letters can block the light
function cast(h) {
  const c = document.createElement('canvas'),
    k = 0.5,
    g = c.getContext('2d'),
    b = h.b;
  c.width = Math.max(2, b.w * k);
  c.height = Math.max(2, b.h * k);
  g.scale(k, k);
  const el = h.el,
    cs = getComputedStyle(el),
    R = document.createRange(),
    o = doc(el),
    ls = el.children.length ? [...el.children] : [el];
  g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  g.letterSpacing = cs.letterSpacing;
  g.fillStyle = '#fff';
  for (const s of ls) {
    R.selectNodeContents(s);
    const r = R.getBoundingClientRect();
    if (r.height > 2.1 * parseFloat(cs.fontSize)) continue;
    const m = g.measureText(s.textContent);
    g.fillText(
      s.textContent,
      h.f ? o.r - r.right : r.left - o.l,
      r.top +
        scrollY -
        o.t +
        (r.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 +
        m.fontBoundingBoxAscent,
    );
  }
  if (h.tex) A.gl.deleteTexture(h.tex);
  h.tex = A.tex(c);
}
function along(q) {
  const L = q * tab.at(-1)[0];
  let i = tab.findIndex((r) => r[0] >= L);
  if (i < 1) i = 1;
  const a = tab[i - 1],
    b = tab[i],
    k = (L - a[0]) / (b[0] - a[0] || 1);
  return [mix(a[1], b[1], k), mix(a[2], b[2], k), Math.atan2(b[2] - a[2], b[1] - a[1])];
}
const orbit = (p) => mix(-2.9, 2.9, clamp((p - 0.12) / 0.72)),
  dip = (o) => sm(-Math.abs(o), -1.05, -0.5);
function start() {
  t = 0;
  intro = true;
  cur = 0;
  since = 0;
  maxX = -0.2 * W;
  lastS = null;
  Object.assign(B, { vx: 0, vy: 0, rot: 0, face: 1, air: 1, ph: 0, sc: 0.86, k: 0, att: 0 });
}
const sY = (s) => s.y + slide(s.pin);
function pick() {
  let b = cur,
    bd = 1e9;
  stops.forEach((s, i) => {
    const d = Math.abs(sY(s) - Y - 0.45 * H) - (i == cur ? 0.07 * H : 0);
    if (d < bd) {
      bd = d;
      b = i;
    }
  });
  if (Y > document.documentElement.scrollHeight - H - 4) b = stops.length - 1;
  if (Y < 4) b = 0;
  return b;
}
function step(dt, ny) {
  const ds = ny - Y;
  Y = ny;
  t += dt;
  const n = pick();
  if (n != cur) {
    cur = n;
    since = 0;
    if (cur) intro = false;
  }
  since += dt;
  for (const id in pins) {
    const p = pins[id];
    p.v += (clamp(raw(id)) - p.v) * Math.min(1, dt * 7);
  }
  const s = stops[cur],
    last = cur == stops.length - 1;
  let ox = 0,
    oy = 0;
  // it is shy: a mouse that comes close sends it up and away for a moment
  const md = Math.hypot(mouse.x - B.X, mouse.y - B.Y);
  if (!intro && t - mouse.at < 0.25 && md < 120 * S && scare <= 0 && !calm) {
    scare = 1.5;
    const a = Math.atan2(B.Y - mouse.y, B.X - mouse.x);
    sx = Math.cos(a) * 0.15 * W;
    sy = Math.min(-0.1 * H, Math.sin(a) * 0.16 * H);
    if (B.X + sx > W * 0.95 || B.X + sx < W * 0.05) sx = -sx;
    if (B.Y + sy < 0.08 * H) sy = 0.12 * H;
    B.vx += sx * 3;
    B.vy += sy * 3;
  }
  scare -= dt;
  const sc = scare > 0 ? 1 : 0;
  wind += (clamp(mouse.mx / 900, -1, 1) - wind) * Math.min(1, dt * 3);
  mouse.mx *= Math.exp(-dt * 4);
  if (intro) {
    const q = clamp((t - DELAY) / FLY),
      [bx, by, an] = along(1 - Math.pow(1 - q, 1.55)),
      env = 1 - sm(q, 0.74, 0.98);
    B.x = bx + env * W * 0.006 * Math.sin(t * 2.9);
    B.y = by + env * H * (0.013 * Math.sin(t * 4.1) + 0.007 * Math.sin(t * 6.7 + 1) - 0.008 * Math.sin(B.ph - 0.9)) - Y;
    B.rot += (env * (an * 0.5 + 0.05 * Math.sin(t * 3.3)) - B.rot) * Math.min(1, dt * 7);
    B.air = 1 - sm(q, 0.93, 1);
    B.k = sm(q, 0.7, 1);
    B.sc = mix(0.86, 1, B.k);
    B.att = 1;
    if (q >= 1) {
      intro = false;
      B.vx = B.vy = 0;
    }
  } else {
    const base = sY(s) - Y,
      db = lastS == s ? base - lastTy : -ds;
    B.y += clamp(db, -H, H) * B.att;
    lastS = s;
    lastTy = base;
    const m = s.mv ? s.mv(since) : [0, 0],
      tx = s.x + m[0] + sc * sx,
      ty = base + m[1] + sc * sy,
      dx = tx - B.x,
      dy = ty - B.y,
      d = Math.hypot(dx, dy),
      w = mix(1.5, 3.1, sm(since, 0, 0.8));
    B.vx += (w * w * dx - 1.75 * w * B.vx) * dt;
    B.vy += (w * w * dy - 1.75 * w * B.vy) * dt;
    if (!s.mv || since < 0.5) B.vy -= clamp(d / (0.4 * W)) * H * 1.1 * Math.max(0, 1 - since / 0.5) * dt;
    const v = Math.hypot(B.vx, B.vy),
      lim = 1.5 * W;
    if (v > lim) {
      B.vx *= lim / v;
      B.vy *= lim / v;
    }
    B.x += B.vx * dt;
    B.y += B.vy * dt;
    if (calm) {
      B.x = s.x;
      B.y = base;
      B.vx = B.vy = 0;
    }
    const air = Math.max(sm(v, 0.02 * W, 0.2 * W), sm(d, 0.01 * W, 0.08 * W), s.rest ? 0 : 0.55, sc);
    B.air += (air - B.air) * Math.min(1, dt * (air > B.air ? 9 : 2.6));
    B.att += ((air < 0.5 || (s.mv && d < 0.12 * W) ? 1 : 0) - B.att) * Math.min(1, dt * (d > 0.2 * W ? 8 : 3));
    const f = Math.abs(B.vx) > 0.07 * W && B.air > 0.4 ? Math.sign(B.vx) : s.face || Math.sign(B.face) || 1;
    B.face += (f - B.face) * Math.min(1, dt * 8);
    B.rot +=
      (clamp(Math.atan2(B.vy, Math.abs(B.vx) + 0.1 * W) * 0.55, -0.6, 0.6) * B.air - B.rot) * Math.min(1, dt * 6);
    B.k += (s.k - B.k) * Math.min(1, dt * 2);
    B.sc += (s.sc - B.sc) * Math.min(1, dt * 2.2);
    ox = B.air * W * 0.004 * Math.sin(t * 3.1);
    oy = B.air * H * (0.01 * Math.sin(t * 4.3) + 0.005 * Math.sin(t * 7.1) - 0.007 * Math.sin(B.ph - 0.9));
  }
  B.ph += dt * TAU * mix(0.32, mix(3.1, 3.9, 0.5 + 0.5 * Math.sin(t * 1.7)), B.air);
  B.wing = (mix(13 + 13 * Math.sin(B.ph), 27 + 37 * Math.sin(B.ph), B.air) * Math.PI) / 180;
  B.flex = -Math.cos(B.ph) * mix(0.1, 0.62, B.air);
  const near = sm(-Math.hypot(s.x - B.x, sY(s) - Y - B.y), -0.12 * W, -0.02 * W);
  plants.forEach((p, i) => {
    const mine = i ? last : cur == 0,
      on = mine && near > 0.93 && B.air < 0.6;
    if (on && !p.hit) {
      p.hit = true;
      p.sv = p.dir * 1.9;
    }
    if (!mine && p.hit) {
      p.hit = false;
      p.sv -= p.dir * 1.6;
    }
    p.sv += (-11 * p.sw - 1.5 * p.sv + wind * 9) * dt;
    p.sw += p.sv * dt;
    p.a = (((p.sw + (p.hit ? 0.12 : 0.5) * Math.sin(t * 0.8 + i)) * Math.PI) / 180) * 1.6;
    p.wob += (clamp(-p.sv * 0.05 + wind * 0.25, -0.2, 0.2) - p.wob) * Math.min(1, dt * 5);
    if (on) {
      ox += p.a * 0.577 * 752 * S;
    }
  });
  B.X = B.x + ox;
  B.Y = B.y + oy;
  const landed = last && near > 0.93 && B.air < 0.7;
  if (calm) wave = last ? 1.6 : 0;
  else wave = landed || (last && wave > 0.02) ? Math.min(1.6, wave + dt * 0.36) : Math.max(0, wave - dt * 1.2);
  const ez = (v, c, r = 2.5) => v + (c - v) * Math.min(1, dt * r);
  wt = ez(wt, s.id == 'track' ? 1 : 0);
  wm = ez(wm, s.id == 'mirror' ? 1 : 0);
  ws = ez(ws, s.id == 'star' && near > 0.6 ? 1 : 0, 3);
  wf = ez(wf, s.id == 'flame' && near > 0.3 ? 1 : 0, 2);
  wa = ez(wa, s.id == 'awards' ? 1 : 0, 2);
  earth = 1 - sm(pins.flame.v, 0.44, 0.6);
  flux = 1 - 0.6 * ws * dip(orbit(pins.star.v));
  // light on the writing: bright near the butterfly, and it stays readable afterwards
  const X2 = W - B.X;
  for (const e of texts) {
    const o = slide(e.b.pin),
      T = e.b.t + o,
      Bt = e.b.b + o;
    if (Bt < Y - 0.3 * H || T > Y + 1.3 * H) continue;
    const reach = (fx) => {
        const px = clamp(fx, e.b.l, e.b.r),
          py = clamp(B.Y + Y, T, Bt);
        return Math.hypot(px - fx, py - B.Y - Y);
      },
      R = e.r * W * (1 + 0.6 * B.k);
    let v = sm(-reach(B.X), -R * 1.15, -R * 0.4);
    if (wm > 0.02) v = Math.max(v, wm * sm(-reach(X2), -R * 1.15, -R * 0.4));
    if (e.w) {
      e.seen = Math.max(e.seen, sm(pins.about.v, e.i * 0.8 - 0.03, e.i * 0.8 + 0.07));
      v = Math.max(v * 0.55, e.seen * 0.98);
    } else {
      e.seen = Math.max(e.seen, Math.min(1, v * 1.3));
      if (T < Y + 0.8 * H && Bt > Y + 0.1 * H) {
        e.on += dt;
        if (e.on > 1.1) e.seen = Math.min(1, e.seen + dt * 0.9);
      }
      v = Math.max(v * (1 - 0.4 * (1 - flux)), e.seen * 0.8 * (1 - 0.3 * (1 - flux)));
    }
    if (calm) v = 1;
    e.v += (v - e.v) * Math.min(1, dt * 5);
  }
  if (cur == 0) maxX = Math.max(maxX, B.X);
  for (const h of heads) {
    if (h == heads[0]) continue;
    const c = (h.b.t + h.b.b) / 2 + slide(h.b.pin);
    if (Math.abs(B.Y + Y - c) < 0.62 * H || (c > Y && c < Y + 0.8 * H && since > 0.8))
      h.seen = Math.min(1, h.seen + dt * 0.6);
  }
  if (cur != 0 || !intro) heads[0].seen = 1;
  else heads[0].seen = B.k;
  if (!calm)
    for (const p of petals) {
      if (p.fall) {
        p.y += dt * (16 + p.s * 20);
        p.x += dt * (Math.sin(t * 0.7 + p.i) * 16 + wind * 90);
        if (p.y > H * 1.1) {
          p.y = -0.1 * H;
          p.x = rnd() * W;
        }
        continue;
      }
      const ex = p.x + p.dx - B.X,
        ey = p.y + p.dy - B.Y - Y,
        d = Math.hypot(ex, ey) || 1,
        f = B.air > 0.4 ? Math.max(0, 1 - d / (0.15 * W)) * W * 0.5 : 0;
      p.vx += ((ex / d) * f - 3 * p.dx - 1.7 * p.vx + wind * 200) * dt;
      p.vy += ((ey / d) * f - 3 * p.dy - 1.7 * p.vy) * dt;
      p.dx += p.vx * dt;
      p.dy += p.vy * dt;
    }
  if (calm) ((em = 0), (dust = []));
  else em += dt * mix(2.5, 42, B.air);
  while (em > 1) {
    em--;
    dust.push({
      x: B.X + (rnd() - 0.5) * 70 * S * B.sc,
      y: B.Y + Y + (rnd() - 0.3) * 70 * S * B.sc,
      vx: (rnd() - 0.5) * 14,
      vy: 4 + rnd() * 13,
      r: 0.6 + rnd() * 1.5,
      l: 0,
      m: 1.6 + rnd() * 2.6,
    });
  }
  for (const d of dust) {
    d.l += dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.vx += Math.sin(t * 2 + d.r * 9) * 8 * dt;
  }
  dust = dust.filter((d) => d.l < d.m);
  if (cur >= stops.findIndex((s) => s.id == 'exp'))
    trailY = Math.max(trailY, mix(trailY || trailPts[0][1], B.Y + Y, Math.min(1, dt * 6)));
  if (wt > 0.01) {
    const z = (74 * S * B.sc) / 0.6,
      r = [
        B.X + Math.sin(t * 23) * 7 * S,
        B.Y + Y + Math.sin(t * 19 + 2) * 7 * S,
        z * (1 + 0.1 * Math.sin(t * 17)),
        z * (0.86 + 0.1 * Math.sin(t * 21 + 1)),
      ];
    if (!box || Math.hypot(box[0] - r[0], box[1] - r[1]) > 0.3 * W) box = r.slice();
    box.raw = r;
    for (let i = 0; i < 4; i++) box[i] += (r[i] - box[i]) * Math.min(1, dt * 9);
    if (!trk.length || Math.hypot(trk.at(-1)[0] - box[0], trk.at(-1)[1] - box[1]) > 11) {
      trk.push([box[0], box[1]]);
      if (trk.length > 70) trk.shift();
    }
  } else {
    box = null;
    trk = [];
  }
}
const points = (G, P) => {
  const n = PT.length / 4;
  if (!n) return;
  const gl = G.gl;
  gl.bindVertexArray(P.va);
  gl.bindBuffer(gl.ARRAY_BUFFER, P.b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(PT), gl.DYNAMIC_DRAW);
  G.use('pts', { R: [W, H], dpr: D });
  gl.drawArrays(gl.POINTS, 0, n);
  PT.length = 0;
};
function draw() {
  const X = B.X,
    y = B.Y,
    k = B.k,
    v = W / 100,
    X2 = W - X,
    m2 = wm * sm(W / 2 - X, 0, 0.04 * W) * 0.55,
    R = [W, H],
    br = (0.95 + 0.05 * Math.cos(B.ph)) * flux;
  const L = [X, y, 150 * S, br],
    L2 = [X2, y, 150 * S, m2],
    ga = A.gl,
    gf = F.gl,
    rch = mix(0.1, 0.17, k) * Math.max(W, H * 1.2),
    Gw = [lastX(), lastYy(), wave > 0 ? wave * 1.15 * W : 0];
  const im = ['p1', 'p2', 'p3', 'p4'],
    petal = (G, TX, fall) => {
      for (const p of petals) {
        if (!!p.fall != fall) continue;
        const z = (p.fall ? 0.17 * p.s : 0.2) * Math.max(230 * S, 150),
          T = p.fall ? p.y : p.y + p.dy + Math.sin(t * 0.9 + p.i * 1.8) * 5 - Y,
          al = p.fall ? clamp(wave * 1.4 - 0.2) : 1,
          q = TX[im[p.i % 4]];
        if (al < 0.01 || T < -z || T > H + z) continue;
        const x = p.fall ? p.x : p.x + p.dx;
        G.use('lit', {
          R,
          P: [x - z / 2, T - (z * q.a) / 2],
          Z: [z, z * q.a],
          T: q.t,
          L,
          G: p.fall ? Gw : [0, 0, 0],
          reach: rch * 1.3,
          amb: 0.42,
          alpha: al,
          rot: (p.r || 0) + (p.fall ? t * 0.5 : Math.sin(t * 0.7 + p.i) * 0.05 + (p.dx || 0) * 0.002),
          tilt: p.fall ? t * 0.9 + p.i : Math.sin(t * 0.8 + p.i * 2) * 0.5,
          tip: 0,
        });
        G.quad();
      }
    };
  // 1. what blocks the light
  ga.bindFramebuffer(ga.FRAMEBUFFER, occB.f);
  ga.viewport(0, 0, occB.w, occB.h);
  ga.clearColor(0, 0, 0, 0);
  ga.clear(ga.COLOR_BUFFER_BIT);
  for (const h of heads) {
    const T = h.b.t + slide(h.b.pin) - Y;
    if (T > H || T + h.b.h < 0) continue;
    A.use('occ', { R, P: [h.b.l, T], Z: [h.b.w, h.b.h], T: h.tex, flip: h.f ? 1 : 0, alpha: 1 });
    A.quad();
  }
  plants.forEach((p, i) => {
    const T = p.b + 85 * S - 752 * S - Y;
    if (T > H || T + 752 * S < 0 || !TB.grown) return;
    A.use('occ', {
      R,
      P: [p.x - 92 * S, T - 90 * S],
      Z: [620 * S, 852 * S],
      T: TB.grown[0].c,
      flip: i,
      bend: p.a * 0.88,
      alpha: 0.42,
    });
    A.quad();
  });
  // 2. mist, then the garden
  ga.bindFramebuffer(ga.FRAMEBUFFER, fogB.f);
  ga.viewport(0, 0, fogB.w, fogB.h);
  A.use('fog', {
    R,
    O: occB.t,
    L,
    L2,
    rad: mix(0.62, 1.05, k),
    flux,
    t,
    Y,
    S,
    blue: wf * (1 - earth) * 0.8,
    wave: clamp(wave),
  });
  A.quad();
  ga.bindFramebuffer(ga.FRAMEBUFFER, null);
  ga.viewport(0, 0, ga.canvas.width, ga.canvas.height);
  A.use('copy', { T: fogB.t, t });
  A.quad();
  const mx = mouse.x > -1e3 ? mouse.x / W - 0.5 : 0;
  if (TB.grown)
    for (const g of garden) {
      const w = 436 * S * g.s,
        h = 752 * S * g.s,
        T = (g.b - Y - H) * g.par + H + 85 * S * g.s - h,
        x = g.x - w / 2 - mx * 30 * (g.par - 0.5) * (g.par == 1 ? 0 : 1);
      if (T > H || T + h < 0 || x > W || x + w < 0) continue;
      const gv = TB.grown[g.v],
        q = S * g.s;
      A.use('lit', {
        R,
        P: [x - 92 * q, T - 90 * q],
        Z: [620 * q, 852 * q],
        T: gv.c,
        N: gv.n,
        L: [X, y, 150 * S, br * 0.85],
        L2,
        G: cur == stops.length - 1 ? Gw : [0, 0, 0],
        reach: rch * 1.75,
        amb: 0.05,
        lod: g.lod,
        useN: 1,
        flip: g.f,
        alpha: g.al,
        fade: 0,
        tip: 0.1,
        bend: Math.sin(t * 0.6 + g.p) * 0.012 + wind * 0.03,
      });
      A.quad();
    }
  {
    const T = field.t + slide(field.pin) - Y;
    if (T < H * 1.2 && T + field.h > -0.2 * H) {
      ga.bindVertexArray(teams.va);
      A.use('team', { R, P: [field.l, T], Z: [field.w, field.h], L, p: pins.awards.v * 1.15, dpr: D, S, t, on: 1 });
      ga.drawArrays(ga.POINTS, 0, N);
    }
  }
  if (wave > 0.05) petal(A, TB, true);
  for (const p of trailPts) {
    const T = p[1] - Y;
    if (T < -5 || T > H + 5 || p[1] > trailY) continue;
    PT.push(p[0], T, 0.62, mix(0.34, 0.85, sm(-Math.hypot(p[0] - X, T - y), -0.3 * H, 0)));
  }
  for (const o of motes) {
    const a = o.x + Math.sin(t * 0.3 + o.p) * 14,
      b = (((o.y - Y * o.z - t * 5) % H) + H) % H,
      l = Math.max(sm(-Math.hypot(a - X, b - y), -mix(0.2, 0.32, k) * W, -0.03 * W), clamp(wave) * 0.5);
    if (l > 0.01) PT.push(a, b, o.r, l * flux * (0.45 + 0.3 * Math.sin(t * 1.4 + o.p)));
  }
  points(A, partB);
  // 3. flowers, petals and the butterfly in front
  gf.viewport(0, 0, gf.canvas.width, gf.canvas.height);
  gf.clearColor(0, 0, 0, 0);
  gf.clear(gf.COLOR_BUFFER_BIT | gf.DEPTH_BUFFER_BIT);
  plants.forEach((p, i) => {
    const T = p.b + 85 * S - 752 * S - Y;
    if (T > H || T + 752 * S < 0) return;
    plantLily(F, TF, p.x, T, S, i, {
      R,
      t,
      L,
      G: i ? Gw : [0, 0, 0],
      reach: 270 * S * mix(0.85, 1.2, k),
      amb: i ? 0.2 + 0.06 * clamp(wave) : 0.24,
      bend: p.a,
      wob: p.wob,
    });
  });
  petal(F, TF, false);
  const fx = (mode, x, yy, z, o) => {
    F.use('fx', { R, P: [x - z / 2, yy - z / 2], Z: [z, z], mode, t, k: 1, ...o });
    F.quad();
  };
  if (ws > 0.01) fx(2, X, y, 560 * S, { k: ws * flux });
  if (wf > 0.01) fx(1, X, y - 22 * S, mix(350, 450, earth) * S, { k: wf, earth });
  fx(0, X, y, 800 * S * mix(0.8, 1, k) * mix(0.8, 1, B.sc), { k: br });
  const fly = (x, face, al) => {
    const o = {
      R,
      C: [x, y],
      Z: 225 * S * B.sc,
      face,
      rot: B.rot,
      th: B.wing,
      flex: B.flex,
      alpha: al,
      flux: mix(0.55, 1, flux),
    };
    F.use('fly', { ...o, T: TF.lower, wing: 1 });
    F.quad();
    F.use('fly', { ...o, T: TF.upper, wing: 1, th: B.wing * 1.0 });
    F.quad();
  };
  fly(X, B.face, 1);
  if (m2 > 0.01) {
    fx(0, X2, y, 620 * S * mix(0.8, 1, B.sc), { k: Math.min(1, m2) * 0.7 });
    fly(X2, -B.face, m2);
  }
  for (const d of dust) {
    const f = d.l / d.m;
    PT.push(d.x, d.y - Y, d.r, Math.min(1, f * 8) * (1 - f) * 0.9);
  }
  points(F, partF);
  const o = orbit(pins.star.v);
  if (ws > 0.01 && Math.abs(o) < 2.9)
    fx(3, X + o * 118 * S, y + (8 - 4 * o * o) * S, 112 * S, {
      k: ws * sm(-Math.abs(o), -2.9, -2.2),
      D: [(-o * 118) / 56, (8 - 4 * o * o) / 56],
    });
  // 4. the writing
  for (const h of heads) {
    const T = h.b.t + slide(h.b.pin);
    if (T + h.b.h < Y - 20 || T > Y + H + 20) continue;
    const first = h == heads[0],
      q = h.seen,
      hx = h.f ? X2 : X,
      lx = h.f ? h.b.r - hx : hx - h.b.l,
      l2 = y + Y - T,
      st = (a, b) => mix(a, b, q) * v,
      ax = first ? maxX - h.b.l : 999 * v;
    h.el.style.backgroundImage = `radial-gradient(circle at ${lx.toFixed(1)}px ${l2.toFixed(1)}px,#fffaf2 0,${col('#ffe6d5', '#ffeadb', q)} ${st(9, 17)}px,${col('#e29a8c', '#eeb8a6', q)} ${st(16, 31)}px,${col('#93404b', '#c0606a', q)} ${st(24, 47)}px,${col('#6d2c37', '#96404c', q, 0)} ${st(33, 68)}px),linear-gradient(90deg,${first ? col('#6d2c37', '#96404c', q) : col('#32121a', '#a84c57', q)} ${ax - 16 * v}px,${col('#32121a', '#96404c', q)} ${ax + 8 * v}px)`;
  }
  for (const e of texts) {
    const o = mix(0.12, 1, e.v);
    if (Math.abs(o - e.o) > 0.004) {
      e.o = o;
      e.el.style.opacity = o.toFixed(3);
    }
  }
  if (wm > 0.01)
    turn.forEach((e, i) => {
      const q = sm(pins.mirror.v, 0.1 + i * 0.085, 0.3 + i * 0.085);
      if (Math.abs(q - (e._q ?? -1)) > 0.002) {
        e._q = q;
        e.style.transform = `perspective(900px) rotateY(${(180 * (1 - q)).toFixed(1)}deg)`;
      }
    });
  {
    const left = clamp(1 - (1.75 * pins.awards.v * 1.15 - 0.72) / 0.75),
      n = Math.round(45 + (N - 45) * left),
      s =
        left > 0.985
          ? '18,000+ teams entered. Keep scrolling.'
          : left > 0.001
            ? n.toLocaleString('en-US') + ' teams left'
            : '45 teams reached the final';
    if (s != cnt._s) cnt.textContent = cnt._s = s;
  }
  // 5. thin drawings over everything
  cx.globalAlpha = 1;
  cx.clearRect(0, 0, W, H);
  if (box && wt > 0.02) {
    cx.strokeStyle = '#ffe3c8';
    cx.fillStyle = '#ffd9bd';
    trk.forEach((p, i) => {
      cx.globalAlpha = wt * 0.75 * (i / trk.length) ** 1.6;
      cx.beginPath();
      cx.arc(p[0], p[1] - Y, 1.7, 0, TAU);
      cx.fill();
      if (i % 17 == 8 && i < trk.length - 14) {
        cx.globalAlpha *= 0.5;
        cx.lineWidth = 1.2;
        cx.strokeRect(p[0] - box[2], p[1] - Y - box[3], 2 * box[2], 2 * box[3]);
      }
    });
    const r = box.raw,
      c = Math.min(box[2], box[3]) * 0.42;
    cx.globalAlpha = wt * 0.25;
    cx.lineWidth = 1;
    cx.strokeRect(r[0] - r[2] * 1.12, r[1] - Y - r[3] * 1.12, r[2] * 2.24, r[3] * 2.24);
    cx.globalAlpha = wt;
    cx.lineWidth = 2.4;
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const a = box[0] + i * box[2],
        b = box[1] - Y + j * box[3];
      cx.beginPath();
      cx.moveTo(a - i * c, b);
      cx.lineTo(a, b);
      cx.lineTo(a, b - j * c);
      cx.stroke();
    }
    cx.font = "500 15px 'Albert Sans'";
    cx.fillText('butterfly', box[0] - box[2], box[1] - Y - box[3] - 10);
  }
  const ct = curve.t + slide(curve.pin) - Y;
  if (ct < H && ct + curve.h > 0) {
    const n = 150,
      a = texts.find((e) => e.el.className == 'curve').v,
      pv = (pins.star.v - 0.12) / 0.72;
    cx.fillStyle = '#ffd9bd';
    let e = null;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      if (u > pv) break;
      const ns = Math.sin(i * 78.2) * 43758.5,
        d = dip(mix(-2.9, 2.9, u)) * 0.55 + (ns - Math.floor(ns) - 0.5) * 0.06;
      e = [curve.l + curve.w * u, ct + Math.max(38, curve.h * 0.36) + curve.h * d * 0.9];
      cx.globalAlpha = a * 0.85;
      cx.beginPath();
      cx.arc(e[0], e[1], 2, 0, TAU);
      cx.fill();
    }
    if (e) {
      cx.globalAlpha = a;
      cx.beginPath();
      cx.arc(e[0], e[1], 5, 0, TAU);
      cx.fill();
    }
  }
  if (wf > 0.02) {
    cx.fillStyle = '#ffe3c8';
    cx.font = `500 ${Math.max(16, 0.95 * v)}px 'Albert Sans'`;
    cx.textAlign = 'center';
    cx.globalAlpha = wf * sm(earth, 0.5, 1);
    cx.fillText('On Earth', X, y + 155 * S);
    cx.globalAlpha = wf * sm(1 - earth, 0.5, 1);
    cx.fillText('In freefall', X, y + 155 * S);
    cx.textAlign = 'left';
  }
  const nv = stops[cur].nav;
  $$('nav a').forEach((a, i) => (i == nv ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}
const lastX = () => stops.at(-1).x,
  lastYy = () => stops.at(-1).y - Y;
// the garden is grown from the same flower: four plants are drawn once, colour and shape, then lit live
function bake(G, TX) {
  const gl = G.gl,
    q = 1.2,
    w = Math.round(620 * q),
    h = Math.round(852 * q),
    rb = (f) => {
      const r = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, r);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, f, w, h);
      return r;
    },
    fb = gl.createFramebuffer(),
    out = [];
  const c = rb(gl.RGBA8),
    d = rb(gl.DEPTH_COMPONENT16);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
  for (const v of [{ b: 0 }, { b: 0.03, only: 0 }, { b: -0.02, only: 1 }, { b: -0.05 }]) {
    const pair = {};
    for (const m of [1, 2]) {
      const o = G.fbo(w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, w, h);
      gl.clearColor(...(m == 1 ? [0, 0, 0, 0] : [0.5, 0.5, 1, 1]));
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      plantLily(G, TX, 92 * q, 90 * q, q, 0, { R: [w, h], fy: -1, t: 1 + v.b * 40, mode: m, bend: v.b }, v.only);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, o.f);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindTexture(gl.TEXTURE_2D, o.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      pair[m == 1 ? 'c' : 'n'] = o.t;
    }
    out.push(pair);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return out;
}
async function setup() {
  const im = $$('#art img'),
    nm = ['lower', 'upper', 'p1', 'p2', 'p3', 'p4', 'ba', 'bb'];
  A = makeGL($('#back'), { alpha: false });
  F = makeGL($('#front'), { alpha: true, aa: true });
  A.prog('occ', V_SPRITE, F_OCC);
  A.prog('fog', V_FULL, F_FOG);
  A.prog('copy', V_FULL, F_COPY);
  A.prog('lit', V_SPRITE, F_LIT);
  A.prog('team', V_TEAM, F_TEAM);
  A.prog('pts', V_PTS, F_PTS);
  F.prog('lit', V_SPRITE, F_LIT);
  plantProgram(F);
  plantProgram(A);
  F.prog('fx', V_SPRITE, F_FX);
  F.prog('fly', V_FLY, F_FLY);
  F.prog('pts', V_PTS, F_PTS);
  TB = {};
  TF = {};
  im.forEach((e, i) => {
    const x = F.tex(e);
    const s = { a: e.naturalHeight / e.naturalWidth, w: e.naturalWidth, h: e.naturalHeight };
    TF[nm[i]] = i > 1 ? { t: x, ...s } : x;
    if (i > 1) TB[nm[i]] = { t: A.tex(e), ...s };
  });
  await Promise.all([A.wait(), F.wait()]);
  TB.grown = bake(A, TB);
  partB = A.buf(new Float32Array(4), 4, A.gl.DYNAMIC_DRAW);
  partF = F.buf(new Float32Array(4), 4, F.gl.DYNAMIC_DRAW);
  let q = 5;
  const r = () => (q = (q * 16807) % 2147483647) / 2147483647,
    win = new Set();
  while (win.size < 45) win.add(Math.floor(r() * N));
  const f = doc($('.field')),
    nx = Math.round(Math.sqrt((N * f.w) / f.h)),
    ny = Math.ceil(N / nx),
    d = new Float32Array(N * 4);
  for (let i = 0; i < N; i++)
    d.set([((i % nx) + 0.5) / nx, (Math.floor(i / nx) + 0.5) / ny, r(), win.has(i) ? 1 : 0], i * 4);
  teams = A.buf(d, 4, A.gl.STATIC_DRAW);
}
// the pause button: everything holds still, and each section simply appears fully lit
let calm = false,
  dirty = true;
try {
  calm = localStorage.getItem('motion') == 'paused';
} catch {}
function settle() {
  const t0 = t;
  intro = false;
  for (let i = 0; i < 60; i++) step(1 / 60, scrollY);
  t = t0;
  draw();
}
const motion = $('.motion'),
  label = () => {
    const s = calm ? 'Play motion' : 'Pause motion';
    motion.setAttribute('aria-label', s);
    motion.title = s;
    motion.classList.toggle('paused', calm);
  };
motion.onclick = () => {
  calm = !calm;
  dirty = true;
  label();
  try {
    localStorage.setItem('motion', calm ? 'paused' : 'playing');
  } catch {}
};
label();
// whatever goes wrong before the first frame, the words must still be readable
let begun = false;
const rescue = (e) => {
  if (begun) return;
  document.documentElement.classList.add('plain');
};
addEventListener('unhandledrejection', rescue);
addEventListener('error', rescue);
addEventListener('load', () =>
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]).then(async () => {
    const plain = document.documentElement.classList;
    let ok = false;
    for (let i = 0; i < 4 && !ok; i++) {
      try {
        await setup();
        ok = !A.gl.isContextLost() && !F.gl.isContextLost();
      } catch (e) {
        console.warn('graphics attempt ' + (i + 1), e.message);
      }
      if (!ok) {
        // readable at once, while it tries again
        plain.add('plain');
        for (const id of ['back', 'front']) {
          const c = document.createElement('canvas');
          c.id = id;
          $('#' + id).replaceWith(c);
        }
        await new Promise((r) => setTimeout(r, 500 * (i + 1)));
      }
    }
    if (!ok) return;
    plain.remove('plain');
    // if the graphics card resets, show the plain page, then rebuild instead of staying black
    let dead = 0,
      back = 2;
    for (const c of [$('#back'), $('#front')]) {
      c.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        dead++;
        plain.add('plain');
      });
      c.addEventListener('webglcontextrestored', () => {
        if (--back > 0) return;
        back = 2;
        occB = fogB = null;
        for (const h of heads) h.tex = null;
        setup().then(() => {
          layout();
          plain.remove('plain');
          dead = 0;
        });
      });
    }
    layout();
    start();
    begun = true;
    rows.forEach((r, i) => {
      r.el.onpointerenter = () => (hover = i);
      r.el.onpointerleave = () => (hover = -1);
    });
    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType == 'touch') return;
        if (mouse.x > -1e3) mouse.mx = mix(mouse.mx, (e.clientX - mouse.x) * 60, 0.2);
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.at = t;
      },
      { passive: true },
    );
    $$('nav a').forEach(
      (a) =>
        (a.onclick = (e) => {
          e.preventDefault();
          const h = a.hash,
            i = stops.findIndex((s) => s.id == h.slice(1)),
            top =
              h == '#contact'
                ? 1e6
                : h == '#skills'
                  ? doc($('#skills h2')).t - 0.12 * H
                  : h == '#flame'
                    ? pins.flame.t + 2
                    : doc($(h)).t;
          scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
        }),
    );
    // if this computer struggles, the mist is drawn a little coarser
    let last = 0,
      slow = 0,
      cnt = 0;
    requestAnimationFrame(function f(n) {
      if (calm) {
        if ((dirty || scrollY != Y) && !dead) {
          settle();
          dirty = false;
        }
        last = 0;
        requestAnimationFrame(f);
        return;
      }
      const d = last ? Math.min(0.05, (n - last) / 1e3) : 1 / 60;
      if (last && !document.hidden && n - last < 120) {
        cnt++;
        if (n - last > 21) slow++;
        if (cnt > 90) {
          if (slow > 40 && fogQ > 0.2) {
            fogQ *= 0.72;
            fogB = B_(A, fogB, W * fogQ, H * fogQ);
          }
          cnt = slow = 0;
        }
      }
      last = n;
      const M = Math.ceil(d * 60 - 0.2) || 1,
        y0 = Y,
        y1 = scrollY;
      for (let i = 1; i <= M; i++) step(d / M, mix(y0, y1, i / M));
      if (!dead) draw();
      requestAnimationFrame(f);
    });
    let rz;
    addEventListener('resize', () => {
      clearTimeout(rz);
      rz = setTimeout(() => {
        if (W != document.documentElement.clientWidth || H != sky.clientHeight) {
          layout();
          dirty = true;
        }
      }, 120);
    });
    document.fonts.ready.then(() => {
      layout();
      dirty = true;
    });
  }),
);
