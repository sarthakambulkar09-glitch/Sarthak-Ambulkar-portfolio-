// Unified scroll, parallax, 3D card tilt, reveal & cinematic transition engine.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  let cardTiltEnabled = true;
  let scrollRevealEnabled = true;

  /* ---- 1. Directional Reveal Choreography & Stagger Index ---- */
  let revealIo = null;
  if (!reduced && 'IntersectionObserver' in window) {
    revealIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealIo.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
  }

  function assignRevealsAndParallax() {
    // Directional entrance variety across sections
    $$('.polaroid-wrap.reveal, .contact-lead.reveal').forEach((el) => {
      if (!el.dataset.reveal) el.dataset.reveal = 'slide-left';
    });
    $$('.ruled-note.reveal, .contact-form-card.reveal').forEach((el) => {
      if (!el.dataset.reveal) el.dataset.reveal = 'slide-right';
    });
    $$('.pillars-grid .pillar-card, .social-hub.reveal, .metric-card').forEach((el) => {
      if (!el.dataset.reveal) el.dataset.reveal = 'scale-in';
    });
    $$('.section-head--center.reveal').forEach((el) => {
      if (!el.dataset.reveal) el.dataset.reveal = 'slide-down';
    });

    // Image curtain reveals on thumbs & polaroid
    $$('.project-card__thumb, .polaroid-photo').forEach((el) => {
      el.classList.add('fx-img-reveal');
    });

    // Stagger indices per container (recomputed cleanly after CMS hydration)
    ['.pillars-grid', '.projects-grid', '.skills-grid', '.cms-credentials-grid', '.about-metrics'].forEach((sel) => {
      $$(sel).forEach((grid) => {
        $$('.reveal, .cms-cred-card, .metric-card', grid).forEach((el, i) => {
          el.classList.add('reveal');
          el.style.setProperty('--fx-i', String(i % 6));
        });
      });
    });

    // Observe newly added reveals
    $$('.reveal, .fx-img-reveal').forEach((el) => {
      if (reduced || !scrollRevealEnabled || !revealIo) {
        el.classList.add('is-visible');
      } else if (!el.classList.contains('is-visible')) {
        revealIo.observe(el);
      }
    });

    // Multi-layer depth parallax speeds (decorative & image layers only; text copy stays sharp)
    const parallaxSpec = [
      ['.hero-shard--tr', 0.16],
      ['.hero-shard--bl', -0.14],
      ['.hero-sketch-arrow', -0.09],
      ['.hero-lightbulb', 0.11],
      ['.hero-note-sticker', -0.07],
      ['.polaroid-wrap', -0.045],
      ['.halftone-dots', 0.08]
    ];
    parallaxSpec.forEach(([sel, speed]) => {
      $$(sel).forEach((el) => {
        el.setAttribute('data-fx-parallax', String(speed));
      });
    });
  }

  assignRevealsAndParallax();

  /* ---- 2. Split text headings into masked words (keeps nested spans like .text-red) ---- */
  function splitWords(root) {
    if (root.classList.contains('fx-split')) return;
    let index = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(' '));
              return;
            }
            const outer = document.createElement('span');
            outer.className = 'fx-word';
            const inner = document.createElement('span');
            inner.className = 'fx-word__inner';
            inner.style.setProperty('--w', String(index++));
            inner.textContent = part;
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR' && child.tagName !== 'SVG') {
          walk(child);
        }
      });
    };
    walk(root);
  }

  const headingIo =
    !reduced && 'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-in');
                headingIo.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.25 }
        )
      : null;

  function initHeadings() {
    const headings = $$('.section-heading, .journey3d-heading, .contact-section h2');
    if (reduced) return headings;
    const label = (el) => el.textContent.replace(/\s+/g, ' ').trim();
    headings.forEach((h) => {
      if (h.classList.contains('fx-split')) return;
      h.setAttribute('aria-label', label(h));
      splitWords(h);
      h.classList.add('fx-split');
      $$('.fx-word', h).forEach((w) => w.setAttribute('aria-hidden', 'true'));
      if (headingIo) {
        headingIo.observe(h);
      } else {
        h.classList.add('is-in');
      }
    });
    return headings;
  }

  let headings = initHeadings();

  /* ---- 3. Scroll-scrubbed paragraphs in About ---- */
  const scrubParas = reduced ? [] : $$('#about .about-copy > p:not(.about-quote)').slice(0, 2);
  const scrubWords = [];
  scrubParas.forEach((p) => {
    p.classList.add('fx-scrub');
    const group = [];
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(' '));
              return;
            }
            const s = document.createElement('span');
            s.className = 'fx-scrub__word';
            s.textContent = part;
            group.push(s);
            frag.appendChild(s);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };
    walk(p);
    scrubWords.push({ el: p, words: group });
  });

  /* ---- 4. Delegated Interactive 3D Project Cards (Desktop tilt/glare + Touch press + Card click) ---- */
  const projectsGrid = document.querySelector('.projects-grid');
  if (projectsGrid) {
    let activeHoverCard = null;

    if (!reduced && finePointer) {
      projectsGrid.addEventListener('pointermove', (e) => {
        const card = e.target.closest('.project-card');
        if (!card || !cardTiltEnabled) {
          if (activeHoverCard) {
            activeHoverCard.classList.remove('is-tilting');
            activeHoverCard.style.setProperty('--tilt-x', '0deg');
            activeHoverCard.style.setProperty('--tilt-y', '0deg');
            activeHoverCard = null;
          }
          return;
        }
        if (activeHoverCard && activeHoverCard !== card) {
          activeHoverCard.classList.remove('is-tilting');
          activeHoverCard.style.setProperty('--tilt-x', '0deg');
          activeHoverCard.style.setProperty('--tilt-y', '0deg');
        }
        activeHoverCard = card;

        const r = card.getBoundingClientRect();
        const x = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
        const y = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
        card.classList.add('is-tilting');
        card.style.setProperty('--tilt-y', `${((x - 0.5) * 11).toFixed(2)}deg`);
        card.style.setProperty('--tilt-x', `${((0.5 - y) * 9).toFixed(2)}deg`);
        card.style.setProperty('--glare-x', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-y', `${(y * 100).toFixed(1)}%`);
      });

      projectsGrid.addEventListener('pointerleave', () => {
        if (activeHoverCard) {
          activeHoverCard.classList.remove('is-tilting');
          activeHoverCard.style.setProperty('--tilt-x', '0deg');
          activeHoverCard.style.setProperty('--tilt-y', '0deg');
          activeHoverCard = null;
        }
      });
    } else if (!reduced) {
      // Touch-friendly feedback on mobile cards
      projectsGrid.addEventListener(
        'touchstart',
        (e) => {
          const card = e.target.closest('.project-card');
          if (card) card.classList.add('is-touch-active');
        },
        { passive: true }
      );
      const clearTouch = () => {
        $$('.project-card.is-touch-active', projectsGrid).forEach((c) => c.classList.remove('is-touch-active'));
      };
      projectsGrid.addEventListener('touchend', clearTouch, { passive: true });
      projectsGrid.addEventListener('touchcancel', clearTouch, { passive: true });
    }

    // Clicking anywhere on a project card body (outside explicit links/buttons) opens its Live Demo preview modal
    projectsGrid.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      const card = e.target.closest('.project-card');
      if (!card) return;
      const demoBtn = card.querySelector('[data-cms-project], [data-project]');
      if (demoBtn) {
        demoBtn.click();
      }
    });
  }

  /* ---- 5. Cinematic Section Navigation Wipe (respects back/forward & reduced motion) ---- */
  let pageWipeEl = null;
  if (!reduced) {
    pageWipeEl = document.createElement('div');
    pageWipeEl.className = 'fx-page-wipe';
    pageWipeEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(pageWipeEl);

    let wipeTimer = 0;
    document.addEventListener('click', (e) => {
      const link = e.target.closest(
        '.nav-link[href^="#"], .mobile-drawer__link[href^="#"], .scroll-cue[href^="#"], .journey3d-drawer__foot a[href^="#"], .nav-actions a[href^="#"]'
      );
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash.length < 2) return;
      const target = document.getElementById(hash.slice(1));
      if (!target || target.hidden) return;

      e.preventDefault();
      pageWipeEl.classList.add('is-active');
      if (wipeTimer) window.clearTimeout(wipeTimer);
      wipeTimer = window.setTimeout(() => {
        pageWipeEl.classList.remove('is-active');
      }, 280);

      if (window.location.hash !== hash) {
        history.pushState(null, '', hash);
      }
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---- 6. Shared rAF Loop: Headings, Scrub, Thumb & Multi-layer Parallax + Marquee Skew ---- */
  if (reduced) {
    window.__SA_FX__ = {
      refresh() {
        assignRevealsAndParallax();
      },
      setSettings(anim = {}) {
        scrollRevealEnabled = anim.scrollReveal !== false;
        cardTiltEnabled = anim.cardTilt !== false;
        document.documentElement.classList.toggle('cms-no-anim', !scrollRevealEnabled);
        document.documentElement.classList.toggle('cms-no-tilt', !cardTiltEnabled);
      }
    };
    return;
  }

  const skewTargets = $$('.marquee-ribbon, [class*="marquee"]').slice(0, 1);
  skewTargets.forEach((el) => el.setAttribute('data-fx-skew', ''));

  let lastY = window.scrollY;
  let skew = 0;
  let mouseNormX = 0;
  let mouseNormY = 0;
  let ticking = false;

  if (finePointer) {
    window.addEventListener(
      'pointermove',
      (e) => {
        mouseNormX = e.clientX / Math.max(1, window.innerWidth) - 0.5;
        mouseNormY = e.clientY / Math.max(1, window.innerHeight) - 0.5;
        if (window.scrollY < window.innerHeight * 0.9) {
          requestTick();
        }
      },
      { passive: true }
    );
  }

  const update = () => {
    ticking = false;
    const vh = window.innerHeight || 800;
    const scrollY = window.scrollY;

    // 1. Headings tighten slightly into view
    headings.forEach((h) => {
      const r = h.getBoundingClientRect();
      h.style.setProperty('--fx-p', clamp((vh - r.top) / (vh * 0.6), 0, 1).toFixed(3));
    });

    // 2. Scrubbed About paragraphs light up smoothly as user reads
    scrubWords.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (vh * 0.45 + r.height * 0.6), 0, 1);
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
    });

    // 3. Thumbnail parallax drift (queried dynamically so CMS cards participate)
    $$('.project-card__thumb').forEach((t) => {
      const r = t.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const mid = (r.top + r.height / 2 - vh / 2) / vh;
      t.style.setProperty('--thumb-y', `${(mid * -14).toFixed(1)}px`);
    });

    // 4. Multi-layer parallax for shards, doodles & decorative frames
    $$('[data-fx-parallax]').forEach((el) => {
      const speed = Number.parseFloat(el.dataset.fxParallax || '0');
      const r = el.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) return;
      const offsetCenter = r.top + r.height * 0.5 - vh * 0.5;
      const py = clamp(offsetCenter * speed * -0.45, -34, 34);
      const isHeroLayer = Boolean(el.closest('#home'));
      const px = isHeroLayer && finePointer ? mouseNormX * speed * 90 : 0;
      el.style.setProperty('--px-x', `${px.toFixed(1)}px`);
      el.style.setProperty('--px-y', `${(py + (isHeroLayer && finePointer ? mouseNormY * speed * 55 : 0)).toFixed(1)}px`);
    });

    // 5. Scroll-velocity skew on marquee ribbon
    const dy = scrollY - lastY;
    lastY = scrollY;
    skew += (clamp(dy * 0.08, -2.5, 2.5) - skew) * 0.35;
    skewTargets.forEach((el) => el.style.setProperty('--fx-skew', `${skew.toFixed(2)}deg`));
    if (Math.abs(skew) > 0.02) requestTick();
  };

  function requestTick() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick);
  requestTick();

  window.__SA_FX__ = {
    refresh() {
      assignRevealsAndParallax();
      headings = initHeadings();
      requestTick();
    },
    setSettings(anim = {}) {
      scrollRevealEnabled = anim.scrollReveal !== false;
      cardTiltEnabled = anim.cardTilt !== false;
      document.documentElement.classList.toggle('cms-no-anim', !scrollRevealEnabled);
      document.documentElement.classList.toggle('cms-no-tilt', !cardTiltEnabled);
      assignRevealsAndParallax();
    }
  };
})();
