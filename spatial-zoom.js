// Spatial zoom scrolling + interactive floating side section indicator.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  const SECTION_LABELS = {
    home: 'Home',
    about: 'About',
    projects: 'Projects',
    skills: 'Skills',
    journey: '3D Journey',
    credentials: 'Credentials',
    contact: 'Contact'
  };

  // Sections that receive subtle depth transitions (#home & WebGL #journey stay flat/sharp)
  const ZOOM_IDS = ['about', 'projects', 'skills', 'credentials', 'contact'];
  const RAIL_IDS = ['home', 'about', 'projects', 'skills', 'journey', 'credentials', 'contact'];

  let zoomEnabled = !reduced;
  let zoomItems = [];
  let railItems = [];
  let railButtons = [];

  const vignette = document.createElement('div');
  vignette.className = 'sz-vignette';
  vignette.setAttribute('aria-hidden', 'true');
  if (!reduced) document.body.appendChild(vignette);

  const depth = document.createElement('nav');
  depth.className = 'sz-depth';
  depth.setAttribute('aria-label', 'Section quick navigator');
  if (!reduced) document.body.appendChild(depth);

  function buildSections() {
    zoomItems = ZOOM_IDS.map((id) => {
      const section = document.getElementById(id);
      const layer = section && section.querySelector(':scope > .container');
      if (section && layer && !section.hidden) {
        layer.classList.add('sz-layer');
        return { id, section, layer };
      }
      return null;
    }).filter(Boolean);

    railItems = RAIL_IDS.map((id) => {
      const section = document.getElementById(id);
      return section && !section.hidden ? { id, section, label: SECTION_LABELS[id] || id } : null;
    }).filter(Boolean);

    if (!reduced) {
      depth.innerHTML = '';
      railButtons = railItems.map((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sz-depth__item';
        btn.setAttribute('aria-label', `Jump to ${item.label}`);
        btn.innerHTML = `
          <span class="sz-depth__label">${item.label}</span>
          <span class="sz-depth__dot" aria-hidden="true"></span>
        `;
        btn.addEventListener('click', () => {
          item.section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        depth.appendChild(btn);
        return { btn, section: item.section };
      });
    }
  }

  buildSections();
  if (reduced) {
    window.__SA_SPATIAL__ = { refresh: buildSections, setEnabled: () => {} };
    return;
  }

  const isMobile = () => window.innerWidth <= 900;
  let ticking = false;

  const update = () => {
    ticking = false;
    const vh = window.innerHeight || 800;
    const strength = zoomEnabled ? (isMobile() ? 0.35 : 0.72) : 0;
    let travel = 0;

    zoomItems.forEach(({ section, layer }) => {
      if (!zoomEnabled) {
        layer.style.removeProperty('--sz-scale');
        layer.style.removeProperty('--sz-z');
        layer.style.removeProperty('--sz-opacity');
        layer.style.removeProperty('--sz-blur');
        return;
      }

      const r = section.getBoundingClientRect();
      // 0 -> 1 as top travels from viewport bottom edge to ~55% up
      const enter = clamp((vh - r.top) / (vh * 0.55), 0, 1);
      // 0 -> 1 as bottom exits upward past top 45%
      const leave = clamp(1 - r.bottom / (vh * 0.45), 0, 1);

      const easeIn = 1 - Math.pow(1 - enter, 3);
      const scale = (0.93 + 0.07 * easeIn) * (1 + 0.08 * leave * leave * strength);
      const z = (1 - easeIn) * -120 * strength + leave * 65 * strength;
      const opacity = clamp(0.32 + 0.68 * easeIn, 0, 1) * clamp(1 - leave * 0.95, 0, 1);
      // Keep text crystal clear when centered; slight peripheral soften only at extreme edge
      const edgeBlur = enter < 0.85 ? (1 - easeIn) * 1.6 * strength : 0;
      const exitBlur = leave > 0.25 ? (leave - 0.25) * 1.8 * strength : 0;
      const originY = clamp(vh / 2 - r.top, 0, Math.max(r.height, 1));

      layer.style.setProperty('--sz-scale', (1 - (1 - scale) * strength).toFixed(4));
      layer.style.setProperty('--sz-z', `${z.toFixed(1)}px`);
      layer.style.setProperty('--sz-opacity', opacity.toFixed(3));
      layer.style.setProperty('--sz-blur', `${Math.max(edgeBlur + exitBlur, 0).toFixed(2)}px`);
      layer.style.setProperty('--sz-oy', `${originY.toFixed(0)}px`);

      travel = Math.max(travel, (1 - easeIn) * (enter > 0 ? 1 : 0), leave);
    });

    vignette.style.setProperty('--sz-vignette', zoomEnabled ? travel.toFixed(3) : '0');

    // Update interactive side rail indicator across ALL visible sections including Home & 3D Journey
    let activeRailIdx = 0;
    let bestVisible = -Infinity;
    railButtons.forEach(({ section }, i) => {
      const r = section.getBoundingClientRect();
      const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (visible > bestVisible) {
        bestVisible = visible;
        activeRailIdx = i;
      }
    });

    railButtons.forEach(({ btn }, i) => {
      const isAct = i === activeRailIdx;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-current', isAct ? 'location' : 'false');
    });
  };

  const request = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  request();

  window.__SA_SPATIAL__ = {
    refresh() {
      buildSections();
      request();
    },
    setEnabled(flag) {
      zoomEnabled = flag !== false && !reduced;
      document.documentElement.classList.toggle('cms-no-zoom', !zoomEnabled);
      request();
    }
  };
})();
