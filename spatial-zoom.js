// Spatial zoom scrolling: sections fly in from depth and zoom past on exit.
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  // Home stays flat and sharp: no zoom, fade or blur on the first page.
  const ids = ['about', 'projects', 'skills', 'contact'];

  const items = ids
    .map((id) => {
      const section = document.getElementById(id);
      const layer = section && section.querySelector(':scope > .container');
      return section && layer ? { id, section, layer } : null;
    })
    .filter(Boolean);

  if (!items.length) return;

  items.forEach(({ layer }) => layer.classList.add('sz-layer'));

  // Vignette + depth dots
  const vignette = document.createElement('div');
  vignette.className = 'sz-vignette';
  vignette.setAttribute('aria-hidden', 'true');
  document.body.appendChild(vignette);

  const depth = document.createElement('div');
  depth.className = 'sz-depth';
  depth.setAttribute('aria-hidden', 'true');
  const dots = items.map(() => {
    const d = document.createElement('span');
    d.className = 'sz-depth__dot';
    depth.appendChild(d);
    return d;
  });
  document.body.appendChild(depth);

  const isMobile = () => window.innerWidth <= 900;
  let ticking = false;

  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    const strength = isMobile() ? 0.55 : 1;
    let travel = 0;
    let activeIndex = 0;
    let bestVisible = -1;

    items.forEach(({ section, layer }, i) => {
      const r = section.getBoundingClientRect();

      // 0 -> 1 while the section's top climbs from the bottom edge to 40% down the screen
      const enter = clamp((vh - r.top) / (vh * 0.6), 0, 1);
      // 0 -> 1 while the section's bottom leaves through the upper half of the screen
      const leave = clamp(1 - r.bottom / (vh * 0.55), 0, 1);

      const easeIn = 1 - Math.pow(1 - enter, 3);
      const scale = (0.86 + 0.14 * easeIn) * (1 + 0.16 * leave * leave * strength) ;
      const z = (1 - easeIn) * -220 * strength + leave * 120 * strength;
      const opacity = clamp(0.15 + 0.85 * easeIn, 0, 1) * clamp(1 - leave * 1.15, 0, 1);
      const blur = (1 - easeIn) * 4 * strength + leave * 5 * strength;

      // zoom around the viewport centre, not the (possibly very tall) section centre
      const originY = clamp(vh / 2 - r.top, 0, Math.max(r.height, 1));

      layer.style.setProperty('--sz-scale', (1 - (1 - scale) * strength).toFixed(4));
      layer.style.setProperty('--sz-z', `${z.toFixed(1)}px`);
      layer.style.setProperty('--sz-opacity', opacity.toFixed(3));
      layer.style.setProperty('--sz-blur', `${Math.max(blur, 0).toFixed(2)}px`);
      layer.style.setProperty('--sz-oy', `${originY.toFixed(0)}px`);

      travel = Math.max(travel, (1 - easeIn) * (enter > 0 ? 1 : 0), leave);

      const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (visible > bestVisible) {
        bestVisible = visible;
        activeIndex = i;
      }
    });

    vignette.style.setProperty('--sz-vignette', travel.toFixed(3));
    dots.forEach((d, i) => d.classList.toggle('is-active', i === activeIndex));
  };

  const request = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  request();
})();
