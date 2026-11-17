(() => {
  const esc = (str) =>
    String(str ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');

  const mount = document.getElementById('skillConstellation');
  if (!mount) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeFilter = 'all';
  let selectedId = '';
  let hoveredId = '';
  let motionEnabled = !prefersReducedMotion;
  let isInView = false;
  let rafId = 0;

  // Cross-domain conceptual links to make the constellation feel interconnected
  const SYNERGY_PAIRS = [
    ['Python', 'AI / ML'],
    ['Python', 'Prompt Engineering'],
    ['JavaScript', 'UI/UX Design'],
    ['HTML', 'Responsive Design'],
    ['CSS', 'UI/UX Design'],
    ['Computer Networks', 'Cybersecurity'],
    ['Cybersecurity', 'Ethical Hacking Fundamentals'],
    ['C++', 'Data Structures & Algorithms'],
    ['Prompt Engineering', 'Vibe Coding']
  ];

  // Fallback descriptions for static HTML skills when CMS description isn't present
  const FALLBACK_DESC = {
    C: 'Procedural systems thinking, pointers, and memory fundamentals.',
    'C++': 'Object-oriented architecture and competitive DSA problem solving.',
    Python: 'Scripting, automation, and AI/ML exploration workflows.',
    Java: 'Strongly typed OOP foundations and core CS structures.',
    HTML: 'Accessible, semantic web document architecture.',
    CSS: 'Responsive layouts, editorial grids, and GPU-accelerated motion.',
    JavaScript: 'Interactive DOM logic, ES modules, and WebGL/canvas visuals.',
    'Responsive Design': 'Fluid layouts adapting cleanly across mobile, tablet, and desktop.',
    'Data Structures & Algorithms': 'Trees, graphs, sorting, and algorithmic complexity.',
    'Operating Systems': 'Processes, scheduling, concurrency, and memory management.',
    'Computer Networks': 'TCP/IP protocols, routing fundamentals, and network security.',
    'AI / ML': 'Exploring machine learning concepts and intelligent study companions.',
    'Prompt Engineering': 'Structured reasoning and iterative LLM workflow design.',
    'Vibe Coding': 'Rapid creative prototyping pairing human product taste with AI.',
    Cybersecurity: 'Threat awareness, defensive principles, and system hardening.',
    'Ethical Hacking Fundamentals': 'Reconnaissance concepts and security vulnerability mindset.',
    'UI/UX Design': 'Typography, visual hierarchy, and intuitive interaction flows.'
  };

  function readDomSkills() {
    const categories = [];
    const skills = [];
    let catIdx = 1;
    let skillIdx = 1;

    document.querySelectorAll('#skills .skills-grid .skill-category').forEach((card) => {
      const catId = catIdx++;
      const name = card.querySelector('.skill-category__title')?.textContent?.trim() || `Track ${catId}`;
      const subtitle = card.querySelector('.skill-category__sub')?.textContent?.trim() || '';
      categories.push({ id: catId, name, subtitle });

      card.querySelectorAll('.skill-item').forEach((item) => {
        const left = item.querySelector('.skill-item__left');
        const label = (left ? left.textContent : item.textContent || '').replace(/\s+/g, ' ').trim();
        if (!label) return;
        const level = item.dataset.level === 'learning' ? 'learning' : 'core';
        const description = item.getAttribute('title') || FALLBACK_DESC[label] || `${name} track`;
        skills.push({
          id: `dom-${skillIdx++}`,
          category_id: catId,
          name: label,
          level,
          description
        });
      });
    });

    return { categories, skills };
  }

  let dataState = readDomSkills();

  // Compute constellation node positions on a normalized 1000 x 440 viewBox
  function buildGraph() {
    const cats = dataState.categories.slice(0, 6);
    const allSkills = dataState.skills;

    // Quadrant centers for up to 4 main categories (expands gracefully for more)
    const anchors4 = [
      { x: 215, y: 125 },
      { x: 775, y: 125 },
      { x: 235, y: 315 },
      { x: 765, y: 315 }
    ];

    const hubNodes = cats.map((cat, idx) => {
      let cx;
      let cy;
      if (cats.length <= 4 && anchors4[idx]) {
        cx = anchors4[idx].x;
        cy = anchors4[idx].y;
      } else {
        const angle = (idx / Math.max(1, cats.length)) * Math.PI * 2 - Math.PI * 0.75;
        cx = 500 + Math.cos(angle) * 290;
        cy = 220 + Math.sin(angle) * 118;
      }
      return {
        uid: `hub-${cat.id}`,
        kind: 'hub',
        catId: Number(cat.id),
        name: cat.name,
        subtitle: cat.subtitle || '',
        x: cx,
        y: cy,
        phase: idx * 1.4
      };
    });

    const skillNodes = [];
    const edges = [];

    hubNodes.forEach((hub, hIdx) => {
      const children = allSkills.filter((s) => Number(s.category_id) === hub.catId);
      const count = children.length;
      const baseAngle = Math.atan2(220 - hub.y, 500 - hub.x);
      const spread = Math.min(Math.PI * 1.45, Math.max(Math.PI * 0.75, count * 0.55));

      children.forEach((sk, sIdx) => {
        const frac = count === 1 ? 0 : sIdx / (count - 1) - 0.5;
        const angle = baseAngle + frac * spread + (hIdx % 2 === 0 ? 0.16 : -0.16);
        const radiusX = count > 4 ? 136 + (sIdx % 2) * 34 : 118 + (sIdx % 2) * 24;
        const radiusY = count > 4 ? 82 + (sIdx % 2) * 20 : 72 + (sIdx % 2) * 18;
        const sx = Math.max(76, Math.min(924, hub.x + Math.cos(angle) * radiusX));
        const sy = Math.max(52, Math.min(388, hub.y + Math.sin(angle) * radiusY));

        const uid = `sk-${sk.id}`;
        skillNodes.push({
          uid,
          kind: 'skill',
          catId: hub.catId,
          catName: hub.name,
          name: sk.name,
          level: sk.level === 'learning' ? 'learning' : 'core',
          description: sk.description || FALLBACK_DESC[sk.name] || `${hub.name} capability`,
          x: sx,
          y: sy,
          baseX: sx,
          baseY: sy,
          phase: hIdx * 1.3 + sIdx * 0.95
        });

        edges.push({
          from: hub.uid,
          to: uid,
          kind: 'primary',
          level: sk.level === 'learning' ? 'learning' : 'core'
        });
      });
    });

    // Add subtle cross-category synergy lines
    SYNERGY_PAIRS.forEach(([nameA, nameB]) => {
      const nodeA = skillNodes.find((n) => n.name.toLowerCase() === nameA.toLowerCase());
      const nodeB = skillNodes.find((n) => n.name.toLowerCase() === nameB.toLowerCase());
      if (nodeA && nodeB) {
        edges.push({
          from: nodeA.uid,
          to: nodeB.uid,
          kind: 'synergy',
          level: nodeA.level === 'core' && nodeB.level === 'core' ? 'core' : 'mixed'
        });
      }
    });

    // Pick initial selected skill cleanly if unset or missing
    if (!selectedId || !skillNodes.some((n) => n.uid === selectedId)) {
      selectedId = skillNodes[0]?.uid || '';
    }

    return { hubNodes, skillNodes, edges };
  }

  let graph = buildGraph();
  let nodeButtons = [];
  let svgEdges = [];
  let hubLabels = [];

  function curvePath(x1, y1, x2, y2, bend = 16) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const cx = mx - (dy / len) * bend;
    const cy = my + (dx / len) * bend;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  function renderInspector(node) {
    const panel = mount.querySelector('#constellationInspector');
    if (!panel || !node) return;

    const connectedNames = [];
    graph.edges.forEach((edge) => {
      if (edge.kind !== 'synergy') return;
      if (edge.from === node.uid) {
        const peer = graph.skillNodes.find((n) => n.uid === edge.to);
        if (peer) connectedNames.push(peer.name);
      } else if (edge.to === node.uid) {
        const peer = graph.skillNodes.find((n) => n.uid === edge.from);
        if (peer) connectedNames.push(peer.name);
      }
    });

    const stageLabel = node.level === 'learning' ? 'Exploring & Learning' : 'Current Core Skill';
    const stageClass = node.level === 'learning' ? 'is-learning' : 'is-core';

    panel.innerHTML = `
      <div class="constellation-inspector__top">
        <span class="constellation-inspector__track">${esc(node.catName)}</span>
        <span class="constellation-inspector__badge ${stageClass}">${stageLabel}</span>
      </div>
      <h4 class="constellation-inspector__title">${esc(node.name)}</h4>
      <p class="constellation-inspector__desc">${esc(node.description)}</p>
      ${
        connectedNames.length
          ? `<p class="constellation-inspector__links"><strong>Connected with:</strong> ${connectedNames.map(esc).join(' &middot; ')}</p>`
          : ''
      }
    `;
  }

  function syncSelectionAndFilter() {
    const activeUid = hoveredId || selectedId;
    const connectedSet = new Set();
    if (activeUid) {
      connectedSet.add(activeUid);
      graph.edges.forEach((edge) => {
        if (edge.from === activeUid) connectedSet.add(edge.to);
        if (edge.to === activeUid) connectedSet.add(edge.from);
      });
    }

    nodeButtons.forEach(({ el, node }) => {
      const matchFilter = activeFilter === 'all' || node.level === activeFilter;
      const isSelected = node.uid === selectedId;
      const isHovered = node.uid === hoveredId;
      const isConnected = connectedSet.has(node.uid);
      el.classList.toggle('is-dimmed', !matchFilter);
      el.classList.toggle('is-selected', isSelected);
      el.classList.toggle('is-hovered', isHovered);
      el.classList.toggle('is-connected', isConnected && !isSelected && !isHovered);
      el.setAttribute('aria-pressed', String(isSelected));
    });

    hubLabels.forEach(({ el, hub }) => {
      const isConnected = connectedSet.has(hub.uid);
      const anyMatchingChild = graph.skillNodes.some(
        (n) => n.catId === hub.catId && (activeFilter === 'all' || n.level === activeFilter)
      );
      el.classList.toggle('is-highlighted', isConnected);
      el.classList.toggle('is-dimmed', !anyMatchingChild);
    });

    svgEdges.forEach(({ pathEl, edge }) => {
      const isActiveEdge = activeUid && (edge.from === activeUid || edge.to === activeUid);
      const nodeFrom = graph.skillNodes.find((n) => n.uid === edge.from);
      const nodeTo = graph.skillNodes.find((n) => n.uid === edge.to);
      const matchesFilter =
        activeFilter === 'all' ||
        ((!nodeFrom || nodeFrom.level === activeFilter) && (!nodeTo || nodeTo.level === activeFilter));
      pathEl.classList.toggle('is-active', Boolean(isActiveEdge));
      pathEl.classList.toggle('is-dimmed', !matchesFilter);
    });

    const inspectTarget =
      graph.skillNodes.find((n) => n.uid === (hoveredId || selectedId)) || graph.skillNodes[0];
    if (inspectTarget) {
      renderInspector(inspectTarget);
    }

    const countEl = mount.querySelector('#constellationCount');
    if (countEl) {
      const visibleCount = graph.skillNodes.filter(
        (n) => activeFilter === 'all' || n.level === activeFilter
      ).length;
      countEl.textContent = `${visibleCount} / ${graph.skillNodes.length} Nodes Active`;
    }
  }

  function render() {
    graph = buildGraph();
    nodeButtons = [];
    svgEdges = [];
    hubLabels = [];

    mount.innerHTML = `
      <div class="constellation-shell vx-glow">
        <div class="constellation-head">
          <div class="constellation-head__left">
            <span class="constellation-eyebrow">Interactive Skill Constellation</span>
            <span class="constellation-count" id="constellationCount">${graph.skillNodes.length} Nodes Active</span>
          </div>
          <p class="constellation-hint">Hover or tap any node to trace domain connections</p>
        </div>

        <div class="constellation-stage" id="constellationStage">
          <svg class="constellation-svg" viewBox="0 0 1000 440" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <radialGradient id="constellationCoreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="rgba(237, 23, 31, 0.28)" />
                <stop offset="65%" stop-color="rgba(184, 196, 209, 0.06)" />
                <stop offset="100%" stop-color="rgba(15, 16, 21, 0)" />
              </radialGradient>
            </defs>
            <circle cx="500" cy="220" r="240" fill="url(#constellationCoreGlow)" />
            <circle cx="500" cy="220" r="145" class="constellation-orbit" />
            <circle cx="500" cy="220" r="265" class="constellation-orbit constellation-orbit--outer" />
            <g id="constellationEdgesGroup"></g>
          </svg>

          <div class="constellation-nodes" id="constellationNodesLayer"></div>
        </div>

        <aside class="constellation-inspector" id="constellationInspector" aria-live="polite"></aside>
      </div>
    `;

    const edgesGroup = mount.querySelector('#constellationEdgesGroup');
    const nodesLayer = mount.querySelector('#constellationNodesLayer');
    if (!edgesGroup || !nodesLayer) return;

    const byUid = new Map();
    graph.hubNodes.forEach((h) => byUid.set(h.uid, h));
    graph.skillNodes.forEach((n) => byUid.set(n.uid, n));

    graph.edges.forEach((edge, idx) => {
      const a = byUid.get(edge.from);
      const b = byUid.get(edge.to);
      if (!a || !b) return;
      const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      pathEl.setAttribute('class', `constellation-edge constellation-edge--${edge.kind}`);
      pathEl.setAttribute('d', curvePath(a.x, a.y, b.x, b.y, idx % 2 === 0 ? 14 : -14));
      edgesGroup.appendChild(pathEl);
      svgEdges.push({ pathEl, edge, a, b, bend: idx % 2 === 0 ? 14 : -14 });
    });

    // Category Anchor Hubs
    graph.hubNodes.forEach((hub) => {
      const hubEl = document.createElement('div');
      hubEl.className = 'constellation-hub';
      hubEl.style.left = `${(hub.x / 10).toFixed(2)}%`;
      hubEl.style.top = `${((hub.y / 440) * 100).toFixed(2)}%`;
      hubEl.innerHTML = `<span class="constellation-hub__dot" aria-hidden="true"></span><span>${esc(hub.name)}</span>`;
      nodesLayer.appendChild(hubEl);
      hubLabels.push({ el: hubEl, hub });
    });

    // Interactive Skill Nodes
    graph.skillNodes.forEach((node) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `constellation-node constellation-node--${node.level}`;
      btn.style.left = `${(node.x / 10).toFixed(2)}%`;
      btn.style.top = `${((node.y / 440) * 100).toFixed(2)}%`;
      btn.innerHTML = `
        <span class="constellation-node__pip" aria-hidden="true"></span>
        <span class="constellation-node__label">${esc(node.name)}</span>
      `;

      btn.addEventListener('pointerenter', () => {
        hoveredId = node.uid;
        syncSelectionAndFilter();
      });
      btn.addEventListener('pointerleave', () => {
        if (hoveredId === node.uid) hoveredId = '';
        syncSelectionAndFilter();
      });
      btn.addEventListener('focus', () => {
        hoveredId = node.uid;
        syncSelectionAndFilter();
      });
      btn.addEventListener('blur', () => {
        if (hoveredId === node.uid) hoveredId = '';
        syncSelectionAndFilter();
      });
      btn.addEventListener('click', () => {
        selectedId = node.uid;
        hoveredId = '';
        syncSelectionAndFilter();
      });

      nodesLayer.appendChild(btn);
      nodeButtons.push({ el: btn, node });
    });

    syncSelectionAndFilter();
  }

  function tick(now) {
    if (!isInView || !motionEnabled || document.hidden) {
      rafId = 0;
      return;
    }

    const t = now * 0.0011;
    // Gentle sinusoidal organic float for skill nodes & synced SVG edges
    for (let i = 0; i < nodeButtons.length; i += 1) {
      const { el, node } = nodeButtons[i];
      const amp = node.uid === hoveredId || node.uid === selectedId ? 2.5 : 6.0;
      const ox = Math.sin(t + node.phase) * amp;
      const oy = Math.cos(t * 0.85 + node.phase * 1.3) * (amp * 0.85);
      node.x = node.baseX + ox;
      node.y = node.baseY + oy;
      el.style.left = `${(node.x / 10).toFixed(2)}%`;
      el.style.top = `${((node.y / 440) * 100).toFixed(2)}%`;
    }

    for (let j = 0; j < svgEdges.length; j += 1) {
      const item = svgEdges[j];
      item.pathEl.setAttribute('d', curvePath(item.a.x, item.a.y, item.b.x, item.b.y, item.bend));
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!motionEnabled || !isInView || rafId) return;
    rafId = window.requestAnimationFrame(tick);
  }

  // Sync with existing .filter-tab buttons
  document.addEventListener('click', (e) => {
    const tab = e.target.closest && e.target.closest('#skills .filter-tab');
    if (!tab) return;
    activeFilter = tab.dataset.filter || 'all';
    syncSelectionAndFilter();
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((entry) => entry.isIntersecting);
        if (isInView) {
          startLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );
    io.observe(mount);
  } else {
    isInView = true;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!document.hidden && isInView) {
      startLoop();
    }
  });

  render();

  window.__SA_SKILL_CONSTELLATION__ = {
    setData(categories, skills) {
      if (Array.isArray(categories) && categories.length && Array.isArray(skills)) {
        dataState = { categories, skills };
        render();
        startLoop();
      }
    },
    setFilter(filter) {
      activeFilter = filter || 'all';
      syncSelectionAndFilter();
    },
    setMotionEnabled(flag) {
      motionEnabled = !prefersReducedMotion && flag !== false;
      if (!motionEnabled && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        startLoop();
      }
    }
  };
})();
