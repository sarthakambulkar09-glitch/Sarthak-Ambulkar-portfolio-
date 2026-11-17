// Extra scroll / typography effects. Pure vanilla JS, no dependencies.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  /* ---- 1. Stagger index for grouped reveal items ---- */
  ['.pillars-grid', '.projects-grid', '.skills-grid'].forEach((sel) => {
    $$(sel).forEach((grid) => {
      $$('.reveal', grid).forEach((el, i) => el.style.setProperty('--fx-i', String(i)));
    });
  });

  /* ---- 2. Split text into masked words (keeps nested spans like .text-red) ---- */
  function splitWords(root) {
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

  const headings = $$('.section-heading, .journey3d-heading, .contact-section h2');

  if (!reduced) {
    const label = (el) => el.textContent.replace(/\s+/g, ' ').trim();
    headings.forEach((h) => {
      h.setAttribute('aria-label', label(h));
      splitWords(h);
      h.classList.add('fx-split');
      $$('.fx-word', h).forEach((w) => w.setAttribute('aria-hidden', 'true'));
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    headings.forEach((h) => io.observe(h));
  }

  /* ---- 3. Scroll-scrubbed paragraphs in About ---- */
  const scrubParas = reduced ? [] : $$('#about .about-layout p').slice(0, 2);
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

  /* ---- 4. 3D tilt + glare on project cards (fine pointers only) ---- */
  if (!reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.project-card').forEach((card) => {
      card.style.position = card.style.position || 'relative';
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.classList.add('is-tilting');
        card.style.setProperty('--tilt-y', `${((x - 0.5) * 10).toFixed(2)}deg`);
        card.style.setProperty('--tilt-x', `${((0.5 - y) * 8).toFixed(2)}deg`);
        card.style.setProperty('--glare-x', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-y', `${(y * 100).toFixed(1)}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  }

  /* ---- 5. One rAF loop for all scroll-linked effects ---- */
  if (reduced) return;

  const thumbs = $$('.project-card__thumb');
  const skewTargets = $$('.marquee, .tech-marquee, .hero-marquee, [class*="marquee"]').slice(0, 1);
  skewTargets.forEach((el) => el.setAttribute('data-fx-skew', ''));

  let lastY = window.scrollY;
  let skew = 0;
  let ticking = false;

  const update = () => {
    ticking = false;
    const vh = window.innerHeight;

    // headings: progress 0 (just entering) -> 1 (settled)
    headings.forEach((h) => {
      const r = h.getBoundingClientRect();
      h.style.setProperty('--fx-p', clamp((vh - r.top) / (vh * 0.6), 0, 1).toFixed(3));
    });

    // scrubbed words light up as the paragraph crosses the viewport
    scrubWords.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (vh * 0.45 + r.height * 0.6), 0, 1);
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
    });

    // thumbnail parallax drift
    thumbs.forEach((t) => {
      const r = t.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const mid = (r.top + r.height / 2 - vh / 2) / vh;
      t.style.setProperty('--thumb-y', `${(mid * -14).toFixed(1)}px`);
    });

    // scroll-velocity skew on the marquee band
    const dy = window.scrollY - lastY;
    lastY = window.scrollY;
    skew += (clamp(dy * 0.08, -2.5, 2.5) - skew) * 0.35;
    skewTargets.forEach((el) => el.style.setProperty('--fx-skew', `${skew.toFixed(2)}deg`));
    if (Math.abs(skew) > 0.02) requestTick();
  };

  const requestTick = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick);
  requestTick();
})();
