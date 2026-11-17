// Visuals pack: glow cards, jumbled lazy scroll, side-gutter jubbling doodles,
// particles, cursor orb, magnetic buttons, and scramble text. Vanilla JS, no dependencies.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const isSmall = () => window.innerWidth <= 900;

  let settings = {
    particleField: true,
    scrambleText: true,
    characterMotion: true,
    scrollReveal: true
  };

  /* ---------- 1. Delegated Glow Cards (works across CMS re-renders) ---------- */
  const GLOW_SELECTOR =
    '.pillar-card, .skill-category, .metric-card, .project-card, .hero-visual, .cms-cred-card, .constellation-shell';

  function tagGlowCards() {
    $$(GLOW_SELECTOR).forEach((card) => card.classList.add('vx-glow'));
  }

  tagGlowCards();

  if (finePointer) {
    document.addEventListener(
      'pointermove',
      (e) => {
        const card = e.target.closest && e.target.closest(GLOW_SELECTOR);
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--gx', `${(e.clientX - r.left).toFixed(1)}px`);
        card.style.setProperty('--gy', `${(e.clientY - r.top).toFixed(1)}px`);
      },
      { passive: true }
    );
  }

  /* ---------- 2. Scramble text ---------- */
  const SCRAMBLE_SELECTOR =
    '.hero-kicker, .project-card__kicker, .skill-category__title, .pillar-card h3, .metric-card__label, .journey3d-eyebrow, .cms-cred-card__kicker';
  const glyphs = '!<>-_\\/[]{}=+*^?#01';

  const collectTextNodes = (el) => {
    const nodes = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (n.nodeValue.trim()) nodes.push({ node: n, original: n.nodeValue });
    }
    return nodes;
  };

  const runScramble = (el) => {
    if (reduced || settings.scrambleText === false || el._vxRunning) return;
    const items = collectTextNodes(el);
    if (!items.length) return;
    el._vxRunning = true;
    const total = Math.max(...items.map((i) => i.original.length));
    const frames = 26;
    let frame = 0;

    const tick = () => {
      if (settings.scrambleText === false) {
        items.forEach(({ node, original }) => (node.nodeValue = original));
        el._vxRunning = false;
        return;
      }
      const reveal = (frame / frames) * total;
      items.forEach(({ node, original }) => {
        let out = '';
        for (let i = 0; i < original.length; i += 1) {
          const ch = original[i];
          out += /\s/.test(ch) || i < reveal ? ch : glyphs[(Math.random() * glyphs.length) | 0];
        }
        node.nodeValue = out;
      });
      if (frame++ < frames) {
        window.requestAnimationFrame(tick);
      } else {
        items.forEach(({ node, original }) => (node.nodeValue = original));
        el._vxRunning = false;
      }
    };
    tick();
  };

  let scrambleObserver = null;
  if (!reduced && 'IntersectionObserver' in window) {
    scrambleObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          scrambleObserver.unobserve(el);
          runScramble(el);
        });
      },
      { threshold: 0.6 }
    );
  }

  function setupScrambleTargets() {
    $$(SCRAMBLE_SELECTOR).forEach((el) => {
      el.classList.add('vx-scramble');
      if (el.dataset.vxScrambleBound === '1') return;
      el.dataset.vxScrambleBound = '1';
      if (!reduced) {
        el.addEventListener('pointerenter', () => runScramble(el));
        if (scrambleObserver) scrambleObserver.observe(el);
      }
    });
  }

  setupScrambleTargets();

  if (reduced) {
    window.__SA_VISUALS__ = {
      refresh() {
        tagGlowCards();
        setupScrambleTargets();
      },
      setSettings(next = {}) {
        settings = { ...settings, ...next };
        document.documentElement.classList.toggle('cms-no-particles', settings.particleField === false);
      }
    };
    return;
  }

  /* ---------- 3. Jumbled lazy scroll + Side-gutter jubbling doodles ---------- */
  const lagPattern = [-0.28, 0.2, -0.1, 0.3, -0.22, 0.14];
  let lazyEls = [];
  let doodleEls = [];

  function refreshLazyAndDoodles() {
    lazyEls = $$('.pillar-card, .skill-category, .project-card, .metric-card, .cms-cred-card').map((el, i) => {
      el.classList.add('vx-lazy');
      return { el, lag: lagPattern[i % lagPattern.length] };
    });

    doodleEls = $$('.ambient-doodles .ambient-symbol').map((el, i) => ({
      el,
      phase: i * 1.45,
      ampX: 6 + (i % 3) * 3,
      ampY: 8 + (i % 2) * 4,
      ampR: 3.5 + (i % 3) * 1.5
    }));
  }

  refreshLazyAndDoodles();

  let lerped = window.scrollY;
  let delta = 0;

  /* ---------- 4. Particle depth field + Cursor orb ---------- */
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
    const count = isSmall() ? 24 : 58;
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      z: 0.25 + Math.random() * 0.75,
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.24,
      hot: Math.random() < 0.3
    }));
  };
  seed();
  window.addEventListener('resize', seed);

  const orbTarget = { x: -999, y: -999 };
  const orbPos = { x: -999, y: -999 };
  let orb = null;
  if (finePointer) {
    orb = document.createElement('div');
    orb.className = 'vx-orb';
    orb.setAttribute('aria-hidden', 'true');
    document.body.appendChild(orb);
  }

  /* ---------- 5. Delegated Magnetic buttons + cursor sheen ---------- */
  const MAGNETIC_SELECTOR = '.btn, .direct-email-btn, .social-item, .to-top';
  let activeMagEl = null;

  function resetMagnetic(el) {
    if (!el) return;
    el.style.setProperty('--mx-x', '0px');
    el.style.setProperty('--mx-y', '0px');
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      if (W > 0 && H > 0) {
        pointer.tx = e.clientX / W;
        pointer.ty = e.clientY / H;
      }
      orbTarget.x = e.clientX;
      orbTarget.y = e.clientY;

      if (!finePointer) return;
      const magEl = e.target.closest && e.target.closest(MAGNETIC_SELECTOR);
      if (activeMagEl && activeMagEl !== magEl) {
        resetMagnetic(activeMagEl);
        activeMagEl = null;
      }
      if (!magEl) return;
      activeMagEl = magEl;
      const r = magEl.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
      magEl.style.setProperty('--mx-x', `${clamp(dx, -10, 10).toFixed(1)}px`);
      magEl.style.setProperty('--mx-y', `${clamp(dy, -8, 8).toFixed(1)}px`);
      magEl.style.setProperty('--bx', `${(e.clientX - r.left).toFixed(1)}px`);
      magEl.style.setProperty('--by', `${(e.clientY - r.top).toFixed(1)}px`);
    },
    { passive: true }
  );

  document.addEventListener('pointerout', (e) => {
    if (!activeMagEl) return;
    const next = e.relatedTarget;
    if (!next || !activeMagEl.contains(next)) {
      resetMagnetic(activeMagEl);
      activeMagEl = null;
    }
  });

  /* ---------- Main loop ---------- */
  let running = !document.hidden;
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) window.requestAnimationFrame(frame);
  });

  function frame(now) {
    if (!running) return;

    const y = window.scrollY;
    lerped += (y - lerped) * 0.085;
    delta = y - lerped;
    const amp = isSmall() ? 0.45 : 1;
    const vh = window.innerHeight;

    if (settings.scrollReveal !== false) {
      lazyEls.forEach(({ el, lag }) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const off = clamp(delta * lag * amp, -42, 42);
        el.style.setProperty('--lz-y', `${off.toFixed(2)}px`);
        el.style.setProperty('--lz-r', `${clamp(off * 0.055, -2.2, 2.2).toFixed(3)}deg`);
      });
    } else {
      lazyEls.forEach(({ el }) => {
        el.style.setProperty('--lz-y', '0px');
        el.style.setProperty('--lz-r', '0deg');
      });
    }

    // Subtle desktop side-gutter jubbling motion on ambient symbols
    if (settings.characterMotion !== false && window.innerWidth >= 1120) {
      const t = (now || performance.now()) * 0.0011;
      for (let i = 0; i < doodleEls.length; i += 1) {
        const d = doodleEls[i];
        const jx = Math.sin(t + d.phase) * d.ampX;
        const jy = Math.cos(t * 0.85 + d.phase * 1.2) * d.ampY;
        const jr = Math.sin(t * 0.7 + d.phase) * d.ampR;
        d.el.style.setProperty('--jb-x', `${jx.toFixed(2)}px`);
        d.el.style.setProperty('--jb-y', `${jy.toFixed(2)}px`);
        d.el.style.setProperty('--jb-r', `${jr.toFixed(2)}deg`);
      }
    }

    // Keep Home hero clean & honor CMS particleField setting
    const hero = document.getElementById('home');
    const onHero = hero ? y < hero.offsetHeight * 0.7 : false;
    const showParticles = settings.particleField !== false && !onHero;
    canvas.style.opacity = showParticles ? '' : '0';
    if (orb) orb.style.opacity = showParticles ? '' : '0';

    if (settings.particleField !== false) {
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

      for (let i = 0; i < pts.length; i += 1) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j += 1) {
          const b = pts[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 12000) {
            ctx.strokeStyle = `rgba(237,23,31,${(1 - d2 / 12000) * 0.16 * Math.min(a.z, b.z)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      pts.forEach((p) => {
        const r = 1 + p.z * 2.2;
        ctx.beginPath();
        ctx.fillStyle = p.hot ? 'rgba(237,23,31,0.88)' : 'rgba(21,21,21,0.42)';
        if (p.hot) {
          ctx.shadowColor = 'rgba(237,23,31,0.85)';
          ctx.shadowBlur = 11 * p.z;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.shadowBlur = 0;

      if (orb) {
        orbPos.x += (orbTarget.x - orbPos.x) * 0.12;
        orbPos.y += (orbTarget.y - orbPos.y) * 0.12;
        orb.style.setProperty('--ox', `${orbPos.x.toFixed(1)}px`);
        orb.style.setProperty('--oy', `${orbPos.y.toFixed(1)}px`);
      }
    } else {
      ctx.clearRect(0, 0, W, H);
    }

    window.requestAnimationFrame(frame);
  }

  window.requestAnimationFrame(frame);

  window.__SA_VISUALS__ = {
    refresh() {
      tagGlowCards();
      setupScrambleTargets();
      refreshLazyAndDoodles();
    },
    setSettings(next = {}) {
      settings = { ...settings, ...next };
      document.documentElement.classList.toggle('cms-no-particles', settings.particleField === false);
    }
  };
})();
