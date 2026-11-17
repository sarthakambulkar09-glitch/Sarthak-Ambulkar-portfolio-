// Visuals pack: glow cards, jumbled lazy scroll, particles, cursor orb,
// magnetic buttons and scramble text. Vanilla JS, no dependencies.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const isSmall = () => window.innerWidth <= 900;

  /* ---------- 1. Glow cards: cursor-follow neon border ---------- */
  const glowCards = $$('.pillar-card, .skill-category, .metric-card, .project-card, .hero-visual');
  glowCards.forEach((card) => {
    card.classList.add('vx-glow');
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--gx', `${e.clientX - r.left}px`);
      card.style.setProperty('--gy', `${e.clientY - r.top}px`);
    });
  });

  if (reduced) {
    initScramble(false);
    return;
  }

  /* ---------- 2. Scramble text ---------- */
  initScramble(true);

  function initScramble(animate) {
    const targets = $$(
      '.hero-kicker, .project-card__kicker, .skill-category__title, .pillar-card h3, .metric-card__label, .journey3d-eyebrow'
    );
    const glyphs = '!<>-_\\/[]{}=+*^?#01';

    const collect = (el) => {
      const nodes = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const n = walker.currentNode;
        if (n.nodeValue.trim()) nodes.push({ node: n, original: n.nodeValue });
      }
      return nodes;
    };

    const run = (el, items) => {
      if (el._vxRunning) return;
      el._vxRunning = true;
      const total = Math.max(...items.map((i) => i.original.length));
      const frames = 28;
      let frame = 0;
      const tick = () => {
        const reveal = (frame / frames) * total;
        items.forEach(({ node, original }) => {
          let out = '';
          for (let i = 0; i < original.length; i++) {
            const ch = original[i];
            out += /\s/.test(ch) || i < reveal ? ch : glyphs[(Math.random() * glyphs.length) | 0];
          }
          node.nodeValue = out;
        });
        if (frame++ < frames) {
          requestAnimationFrame(tick);
        } else {
          items.forEach(({ node, original }) => (node.nodeValue = original));
          el._vxRunning = false;
        }
      };
      tick();
    };

    targets.forEach((el) => {
      const items = collect(el);
      if (!items.length) return;
      el.classList.add('vx-scramble');
      if (!animate) return;
      el.addEventListener('pointerenter', () => run(el, items));
    });

    if (!animate) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          io.unobserve(el);
          run(el, collect(el));
        });
      },
      { threshold: 0.6 }
    );
    targets.forEach((el) => io.observe(el));
  }

  /* ---------- 3. Jumbled lazy scroll ---------- */
  const lagPattern = [-0.32, 0.22, -0.12, 0.36, -0.24, 0.16];
  const lazyEls = $$('.pillar-card, .skill-category, .project-card, .metric-card').map((el, i) => {
    el.classList.add('vx-lazy');
    return { el, lag: lagPattern[i % lagPattern.length] };
  });

  let lerped = window.scrollY;
  let delta = 0;

  /* ---------- 4. Particle depth field ---------- */
  const canvas = document.createElement('canvas');
  canvas.className = 'vx-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  let dpr = 1;
  let particles = [];
  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

  const seed = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = isSmall() ? 28 : 64;
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      z: 0.25 + Math.random() * 0.75,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      hot: Math.random() < 0.3
    }));
  };
  seed();
  window.addEventListener('resize', seed);

  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.tx = e.clientX / W;
      pointer.ty = e.clientY / H;
      orbTarget.x = e.clientX;
      orbTarget.y = e.clientY;
    },
    { passive: true }
  );

  /* ---------- 5. Cursor orb ---------- */
  const orbTarget = { x: -999, y: -999 };
  const orbPos = { x: -999, y: -999 };
  let orb = null;
  if (finePointer) {
    orb = document.createElement('div');
    orb.className = 'vx-orb';
    orb.setAttribute('aria-hidden', 'true');
    document.body.appendChild(orb);
  }

  /* ---------- 6. Magnetic buttons ---------- */
  if (finePointer) {
    $$('.btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.3;
        btn.style.setProperty('--mx-x', `${x.toFixed(1)}px`);
        btn.style.setProperty('--mx-y', `${y.toFixed(1)}px`);
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.setProperty('--mx-x', '0px');
        btn.style.setProperty('--mx-y', '0px');
      });
    });
  }

  /* ---------- Main loop ---------- */
  let running = true;
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(frame);
  });

  function frame() {
    if (!running) return;

    // lazy scroll: the "eased" scroll position trails the real one
    const y = window.scrollY;
    lerped += (y - lerped) * 0.085;
    delta = y - lerped;
    const amp = isSmall() ? 0.45 : 1;
    const vh = window.innerHeight;
    lazyEls.forEach(({ el, lag }) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const off = clamp(delta * lag * amp, -46, 46);
      el.style.setProperty('--lz-y', `${off.toFixed(2)}px`);
      el.style.setProperty('--lz-r', `${clamp(off * 0.06, -2.4, 2.4).toFixed(3)}deg`);
    });

    // keep the first page clean: hide particles and cursor light while Home is in view
    const hero = document.getElementById('home');
    const onHero = hero ? y < hero.offsetHeight * 0.7 : false;
    canvas.style.opacity = onHero ? '0' : '';
    if (orb) orb.style.opacity = onHero ? '0' : '';

    // particles
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    ctx.clearRect(0, 0, W, H);
    const px = (pointer.x - 0.5) * 60;
    const py = (pointer.y - 0.5) * 60;
    const scrollShift = y * 0.12;

    const pts = particles.map((p) => {
      p.x += p.vx * p.z;
      p.y += p.vy * p.z;
      if (p.x < -20) p.x = W + 20;
      if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20;
      if (p.y > H + 20) p.y = -20;
      let sy = (p.y - scrollShift * p.z) % H;
      if (sy < 0) sy += H;
      return { x: p.x + px * p.z, y: sy + py * p.z, z: p.z, hot: p.hot };
    });

    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 12000) {
          ctx.strokeStyle = `rgba(237,23,31,${(1 - d2 / 12000) * 0.18 * Math.min(a.z, b.z)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    pts.forEach((p) => {
      const r = 1 + p.z * 2.4;
      ctx.beginPath();
      ctx.fillStyle = p.hot ? 'rgba(237,23,31,0.9)' : 'rgba(21,21,21,0.45)';
      if (p.hot) {
        ctx.shadowColor = 'rgba(237,23,31,0.9)';
        ctx.shadowBlur = 12 * p.z;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // orb
    if (orb) {
      orbPos.x += (orbTarget.x - orbPos.x) * 0.12;
      orbPos.y += (orbTarget.y - orbPos.y) * 0.12;
      orb.style.setProperty('--ox', `${orbPos.x.toFixed(1)}px`);
      orb.style.setProperty('--oy', `${orbPos.y.toFixed(1)}px`);
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
