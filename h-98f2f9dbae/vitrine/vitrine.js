// Vitrine de l'Herbier : preuves à l'échelle, démos à la demande, vidéos qui ne jouent qu'à l'écran, copier, couches, calque du gabarit.
(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)');

  // Preuves : la page garde sa taille d'origine (900 × 600 ou 375 × 812) et se réduit au cadre.
  const ro = new ResizeObserver((es) => es.forEach(({ target: p }) => p.style.setProperty('--s', p.clientWidth / +p.dataset.w)));
  document.querySelectorAll('.proof').forEach((p) => ro.observe(p));
  const setDev = (wrap, dev) => {
    const p = wrap.closest('figure, .slot').querySelector('.proof');
    const [w, h] = dev.split('x').map(Number);
    const f = p.querySelector('iframe');
    p.dataset.w = w; p.dataset.h = h; f.width = w; f.height = h;
    p.classList.toggle('tel', w < 600);
    p.style.setProperty('--s', p.clientWidth / w);
    wrap.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.dev === dev));
  };
  document.querySelectorAll('.dev').forEach((wrap) => {
    wrap.addEventListener('click', (ev) => { const b = ev.target.closest('button[data-dev]'); if (b) setDev(wrap, b.dataset.dev); });
    const tel = wrap.querySelector('[data-dev="375x812"]');
    if (tel && matchMedia('(max-width: 640px)').matches) setDev(wrap, '375x812');
  });

  // Démos : chargées seulement quand on les lance, sur place.
  document.querySelectorAll('.stage .play').forEach((b) => b.addEventListener('click', () => {
    const s = b.closest('.stage');
    const f = document.createElement('iframe');
    f.src = s.dataset.src; f.title = s.dataset.title || 'Démo'; f.allow = 'fullscreen; autoplay'; f.setAttribute('allowfullscreen', '');
    s.replaceChildren(f);
    f.focus();
  }));

  // Vidéos : jouent quand elles sont à l'écran, jamais si le mouvement est réduit.
  const vids = [...document.querySelectorAll('video[data-auto]')];
  const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: on }) => {
    if (on && !calme.matches) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { rootMargin: '120px' });
  vids.forEach((v) => io.observe(v));
  calme.addEventListener?.('change', () => vids.forEach((v) => calme.matches && v.pause()));

  // Copier.
  document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const t = b.parentElement.querySelector('pre').textContent;
    try { await navigator.clipboard.writeText(t); b.textContent = 'Copié'; } catch { const r = document.createRange(); r.selectNodeContents(b.parentElement.querySelector('pre')); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = 'Texte sélectionné'; }
    setTimeout(() => { b.textContent = 'Copier'; }, 1600);
  }));

  // Couches des gabarits : chaque bouton montre ou cache sa couche.
  document.querySelectorAll('.lys').forEach((g) => g.addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-ly]'); if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on);
    const svg = g.closest('.gab').querySelector('.schema');
    svg.querySelectorAll(`.ly[data-c="${b.dataset.ly}"]`).forEach((l) => l.classList.toggle('off', !on));
  }));

  // Calque : le gabarit mesuré se pose sur l'original (même format, au pixel près).
  document.querySelectorAll('[data-calque-btn]').forEach((b) => b.addEventListener('click', () => {
    const c = b.closest('figure').querySelector('[data-calque]');
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? 'Retirer le gabarit' : 'Poser le gabarit';
    c.classList.toggle('on', on);
  }));

  // Sections : montent une fois, en entrant à l'écran. Sans JS ou avec le mouvement réduit, elles sont déjà là.
  if (!calme.matches && 'IntersectionObserver' in window) {
    const els = [...document.querySelectorAll('main > .slot, main > .fam, main > .som, main > .blk, .gz-s, .pn')];
    const vu = new IntersectionObserver((es) => es.forEach(({ target: t, isIntersecting: on }) => { if (on) { t.classList.add('vu'); vu.unobserve(t); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((t) => { if (t.getBoundingClientRect().top < innerHeight) t.classList.add('vu'); else vu.observe(t); });
    document.documentElement.classList.add('rv');
    addEventListener('beforeprint', () => els.forEach((t) => t.classList.add('vu')));
  }

  // Menu : se ferme avec Échap ou en touchant ailleurs.
  const menu = document.querySelector('.menu');
  if (menu) {
    addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
    addEventListener('click', (ev) => { if (menu.open && !menu.contains(ev.target)) menu.open = false; });
  }
})();
