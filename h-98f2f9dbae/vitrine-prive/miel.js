// Le curseur de miel de l'Herbier, porté pour les pages statiques de la vitrine (d'après src/Miel.jsx, mêmes réglages).
// Une goutte suit le pointeur sur un ressort ; une traîne de perles la suit avec retard ; le tout passe dans un filtre
// « goo » (flou puis seuil d'alpha), donc les formes proches fondent ensemble comme du miel.
// Le calque est SOUS les éléments [data-miel] : au survol, une forme fantôme de l'élément, un peu plus grande, s'y ajoute.
// En sortant, le fantôme reste un instant : la traîne s'étire en fil, puis casse.
// Seulement avec un pointeur fin, jamais si le système demande moins de mouvement.
(() => {
  if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const N = 7;
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs = {}, parent) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); parent?.appendChild(el); return el; };
  const root = mk('svg', { class: 'miel', 'aria-hidden': 'true' });
  const defs = mk('defs', {}, root);
  const filt = mk('filter', { id: 'miel-goo', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
  mk('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: '7', result: 'b' }, filt);
  mk('feColorMatrix', { in: 'b', mode: 'matrix', values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10' }, filt);
  const grp = mk('g', { id: 'miel-g', filter: 'url(#miel-goo)' }, root);
  const ghost = mk('rect', { class: 'g', width: 0, height: 0 }, grp);
  const fil = mk('line', { class: 'f', 'stroke-linecap': 'round' }, grp);
  const tail = Array.from({ length: N }, () => mk('circle', { class: 't', r: 0 }, grp));
  const head = mk('circle', { class: 'h', r: 0 }, grp);
  document.body.prepend(root);
  // L'en-tête a son propre fond, posé au-dessus du calque : on y montre la même goutte (<use>), sous ses liens.
  const top = document.querySelector('.top');
  if (top) { const r2 = mk('svg', { class: 'miel miel-top', 'aria-hidden': 'true' }); mk('use', { href: '#miel-g' }, r2); top.prepend(r2); }
  document.documentElement.classList.add('miel-on');

  const p = { x: innerWidth / 2, y: innerHeight / 2, seen: false };
  const h = { x: p.x, y: p.y, vx: 0, vy: 0, r: 0 };
  const c = tail.map(() => ({ x: p.x, y: p.y }));
  const g = { el: null, a: 0, box: null, rad: 0 };
  const f = { on: false, x: 0, y: 0, w: 0, age: 0 };
  addEventListener('pointermove', (e) => {
    p.x = e.clientX; p.y = e.clientY;
    if (!p.seen) { p.seen = true; h.x = p.x; h.y = p.y; c.forEach((q) => { q.x = p.x; q.y = p.y; }); }
    const el = e.target.closest?.('[data-miel]');
    if (el && el !== g.el) { g.el = el; f.on = false; }
    if (!el && g.el) {
      const b = g.el.getBoundingClientRect();
      f.on = true; f.age = 0; f.x = Math.max(b.left, Math.min(b.right, p.x)); f.y = Math.max(b.top, Math.min(b.bottom, p.y));
      g.el = null;
    }
  }, { passive: true });
  document.addEventListener('pointerleave', () => { p.seen = false; });

  let t0 = performance.now();
  const loop = (t) => {
    const dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
    const k = 1 - Math.pow(0.001, dt);
    // le ressort de la goutte, réglé à 60 Hz : n = nombre d'images de 1/60 s écoulées
    const n = dt * 60, damp = Math.pow(0.62, n);
    h.vx = (h.vx + (p.x - h.x) * 0.32 * n) * damp;
    h.vy = (h.vy + (p.y - h.y) * 0.32 * n) * damp;
    h.x += h.vx * n; h.y += h.vy * n;
    h.r += ((p.seen ? 11 : 0) - h.r) * k * 0.6;
    let prev = h;
    c.forEach((q, i) => { const a = 1 - Math.pow(1 - (0.42 - i * 0.03), n); q.x += (prev.x - q.x) * a; q.y += (prev.y - q.y) * a; prev = q; });
    head.setAttribute('cx', h.x); head.setAttribute('cy', h.y); head.setAttribute('r', Math.max(0, h.r));
    tail.forEach((el, i) => { el.setAttribute('cx', c[i].x); el.setAttribute('cy', c[i].y); el.setAttribute('r', Math.max(0, h.r * (0.86 - i * 0.1))); });
    if (f.on) {
      const len = Math.hypot(h.x - f.x, h.y - f.y);
      f.w = h.r * 2.4 * Math.max(0, 1 - len / 300);
      f.age += dt;
      if (f.w < 7 || f.age > 1.6) { f.on = false; h.r += 5; }
    }
    if (f.on) { fil.setAttribute('x1', f.x); fil.setAttribute('y1', f.y); fil.setAttribute('x2', h.x); fil.setAttribute('y2', h.y); fil.setAttribute('stroke-width', f.w); }
    else fil.setAttribute('stroke-width', 0);
    if (g.el) { const b = g.el.getBoundingClientRect(); g.box = b; g.rad = parseFloat(getComputedStyle(g.el).borderRadius) || 6; }
    g.a += ((g.el || f.on ? 1 : 0) - g.a) * (g.el ? k * 0.9 : k * 0.5);
    if (g.box && g.a > 0.01) {
      const b = g.box, s = -10 + 15 * g.a;
      ghost.setAttribute('x', b.left - s); ghost.setAttribute('y', b.top - s);
      ghost.setAttribute('width', Math.max(0, b.width + 2 * s)); ghost.setAttribute('height', Math.max(0, b.height + 2 * s));
      const rr = Math.min(b.width, b.height) / 2;
      ghost.setAttribute('rx', Math.min(rr + s, g.rad + s));
    } else ghost.setAttribute('width', 0);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
