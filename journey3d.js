import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

const MILESTONES = [
  {
    id: 'about',
    num: '01',
    title: 'About Me',
    subtitle: 'B.Tech Computer Engineering',
    shortDesc: 'Curious Mind. Creative Builder. Lifelong Learner.',
    accentHex: 0xed171f,
    summary:
      "I'm Sarthak Ambulkar, a B.Tech Computer Engineering student passionate about technology, problem-solving, and building innovative digital experiences.",
    highlights: [
      'Exploring web development, AI/ML workflows, and cybersecurity fundamentals.',
      'Blending creative notebook aesthetics, UI/UX design, and clean engineering.',
      'Core motto: Learn • Build • Explore — turning creative ideas into real software.'
    ],
    tags: ['4 Languages', '3 Featured Projects', '6 Focus Areas'],
    sectionHref: '#about',
    sectionLabel: 'Go to About Me'
  },
  {
    id: 'skills',
    num: '02',
    title: 'Technical Skills',
    subtitle: 'Tools in My Toolbox',
    shortDesc: 'Languages, Web Craft & Core CS Foundations',
    accentHex: 0xb8c4d1,
    summary:
      'Building a balanced foundation across compiled & scripting languages, responsive frontend craft, Core Computer Science, and emerging AI & security specializations.',
    highlights: [
      'Programming: C, C++, Python, and Java.',
      'Web Development: Semantic HTML5, CSS3, Vanilla JavaScript, and Responsive Design.',
      'Core CS & Specializations: Data Structures & Algorithms, Operating Systems, Computer Networks, AI/ML, Prompt Engineering, Vibe Coding, Cybersecurity & UI/UX Design.'
    ],
    tags: ['C / C++ / Python / Java', 'HTML / CSS / JS', 'DSA • OS • Networks'],
    sectionHref: '#skills',
    sectionLabel: 'Explore All Skills'
  },
  {
    id: 'projects',
    num: '03',
    title: 'Projects',
    subtitle: 'Featured Creative Builds',
    shortDesc: 'Ideas Turned Into Interactive Products',
    accentHex: 0xed171f,
    summary:
      'Hands-on builds combining structured web architecture, AI-powered learning concepts, and responsive design systems.',
    highlights: [
      'Family Tree Showcase (HTML, CSS, JS) — Multi-generational lineage explorer preserving family history.',
      'AI Study Buddy (Python, Machine Learning, AI) — Intelligent learning companion concept for active recall and revision.',
      'Personal Developer Portfolio (HTML, CSS, JS) — Editorial grid-paper + anime aesthetic + interactive 3D journey.'
    ],
    tags: ['Family Tree Showcase', 'AI Study Buddy', 'Developer Portfolio'],
    sectionHref: '#projects',
    sectionLabel: 'View Featured Projects'
  },
  {
    id: 'experience',
    num: '04',
    title: 'Experience',
    subtitle: 'Hands-On Building',
    shortDesc: 'Project-Driven Engineering & UI/UX Practice',
    accentHex: 0xed171f,
    summary:
      'Gaining practical engineering fluency through independent builds, Computer Engineering coursework, rapid AI-assisted prototyping, and frontend craft.',
    highlights: [
      'Architected responsive web interfaces from scratch using semantic HTML5, modular CSS3, and Vanilla JavaScript.',
      'Prototyped AI study workflows pairing Python concepts with structured Prompt Engineering and Vibe Coding.',
      'Practiced structured and object-oriented problem solving across C, C++, Java, and Python.'
    ],
    tags: ['Frontend Craft', 'AI Prototyping', 'OOP & Problem Solving'],
    sectionHref: '#projects',
    sectionLabel: 'See Built Work'
  },
  {
    id: 'achievements',
    num: '05',
    title: 'Achievements',
    subtitle: 'Engineering Milestones',
    shortDesc: 'Consistent Growth Across Core Domains',
    accentHex: 0xb8c4d1,
    summary:
      'Key personal milestones achieved while progressing through B.Tech Computer Engineering and independent software exploration.',
    highlights: [
      'Developed proficiency in 4 core programming languages (C, C++, Python, Java) alongside modern web fundamentals.',
      'Designed and shipped 3 distinct portfolio & interactive web/AI concept builds.',
      'Maintained continuous self-directed momentum across 6 engineering focus areas: Web Dev, AI/ML, Cybersecurity, Prompt Engineering, UI/UX, and Vibe Coding.'
    ],
    tags: ['4 Core Languages', '3 Shipped Concepts', '6 Technical Tracks'],
    sectionHref: '#about',
    sectionLabel: 'View Developer Overview'
  },
  {
    id: 'certificates',
    num: '06',
    title: 'Certificates',
    subtitle: 'Study & Focus Tracks',
    shortDesc: 'Structured CS & Emerging Tech Readiness',
    accentHex: 0xed171f,
    summary:
      'Focused academic foundations and continuous self-learning tracks across Computer Engineering, intelligent systems, and security awareness.',
    highlights: [
      'B.Tech Computer Engineering Foundation: Data Structures & Algorithms, Operating Systems, and Computer Networks.',
      'AI & Prompt Workflows Track: Applied Machine Learning exploration, Prompt Engineering patterns, and Vibe Coding.',
      'Security Awareness Track: Cybersecurity principles and Ethical Hacking Fundamentals.'
    ],
    tags: ['B.Tech CSE Track', 'AI/ML & Prompting', 'Cybersecurity Track'],
    sectionHref: '#skills',
    sectionLabel: 'Inspect Skill Tracks'
  },
  {
    id: 'contact',
    num: '07',
    title: 'Contact',
    subtitle: "Let's Connect & Build",
    shortDesc: 'Open for Collaborations & Opportunities',
    accentHex: 0xed171f,
    summary:
      "Have an interesting idea, project, or opportunity? Let's connect and create something meaningful together.",
    highlights: [
      'Direct Email: sarthakambulkar09@gmail.com',
      'GitHub: github.com/sarthakambulkar09-glitch',
      'LinkedIn: linkedin.com/in/sarthak-ambulkar-935384432'
    ],
    tags: ['Email Ready', 'GitHub', 'LinkedIn'],
    sectionHref: '#contact',
    sectionLabel: 'Open Contact Form'
  }
];

const OVERVIEW_CAM = new THREE.Vector3(-4.5, 9.2, 20.5);
const OVERVIEW_TARGET = new THREE.Vector3(0.4, 3.1, -0.3);

const VIEW_PRESETS = {
  overview: { offset: new THREE.Vector3(-4.8, 5.8, 20.6) },
  side: { offset: new THREE.Vector3(0.0, 2.4, 17.8) },
  low: { offset: new THREE.Vector3(-6.4, -0.4, 11.4) },
  aerial: { offset: new THREE.Vector3(-1.4, 14.5, 11.8) }
};

// Consistent 3D isometric viewing angle when focusing any clicked milestone platform
const FOCUS_CAMERA_OFFSET = new THREE.Vector3(-2.6, 2.35, 8.6);

// Pre-allocated scratch math helpers (zero allocations inside RAF loop)
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();
const _viewOffset = new THREE.Vector3();

function detectSoftwareWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return { supported: false, software: false };
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const r = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      const software = /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(r);
      return { supported: true, software };
    }
    return { supported: true, software: false };
  } catch {
    return { supported: false, software: false };
  }
}

function createMonolithLabelTexture(milestone, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Dark obsidian panel background
  ctx.fillStyle = '#18181e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top highlight stripe
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fillRect(0, 0, canvas.width, 64);

  // Left crimson/steel index pill
  const isCrimson = milestone.accentHex === 0xed171f;
  ctx.fillStyle = isCrimson ? '#ED171F' : '#B8C4D1';
  ctx.fillRect(36, 40, 64, 34);

  ctx.fillStyle = isCrimson ? '#FFFFFF' : '#151515';
  ctx.font = '700 22px "Oswald", Impact, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(milestone.num, 54, 58);

  // Subtle step label beside pill
  ctx.fillStyle = '#858585';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MILESTONE', 114, 58);

  // Main milestone title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 54px "Oswald", Impact, sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(milestone.title.toUpperCase(), 36, 108, 440);

  // Subtitle
  ctx.fillStyle = '#B8C4D1';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(milestone.subtitle, 36, 182, 440);

  // Short tagline
  ctx.fillStyle = '#858585';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(milestone.shortDesc, 36, 224, 440);

  // Bottom glowing hairline
  ctx.fillStyle = isCrimson ? '#ED171F' : '#B8C4D1';
  ctx.fillRect(36, 286, 120, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso || 1);
  tex.needsUpdate = true;
  return tex;
}

function createFloatingIcon(index, accentColor) {
  const group = new THREE.Group();
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xed171f,
    emissive: 0xed171f,
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.45
  });
  const steelMat = new THREE.MeshPhysicalMaterial({
    color: 0xdce4ee,
    roughness: 0.18,
    metalness: 0.72,
    clearcoat: 0.8,
    clearcoatRoughness: 0.15
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x222229,
    roughness: 0.35,
    metalness: 0.65
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.55,
    roughness: 0.2,
    metalness: 0.4
  });

  if (index === 0) {
    // 01: About Me — Octahedral Core + Orbiting Compass Ring + Beacon Gem
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crimsonMat);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 16, 48), steelMat);
    ring1.rotation.x = Math.PI / 2.6;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.038, 14, 40), darkMat);
    ring2.rotation.y = Math.PI / 3;
    const nodeA = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), steelMat);
    nodeA.position.set(0.68, 0, 0);
    const nodeB = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), crimsonMat);
    nodeB.position.set(-0.68, 0, 0);
    ring1.add(nodeA, nodeB);
    group.add(core, ring1, ring2);
  } else if (index === 1) {
    // 02: Technical Skills — Twin Code Brackets < /> + Precision Core Gear
    const leftTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.14), steelMat);
    leftTop.position.set(-0.46, 0.15, 0);
    leftTop.rotation.z = 0.62;
    const leftBot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.14), steelMat);
    leftBot.position.set(-0.46, -0.15, 0);
    leftBot.rotation.z = -0.62;

    const rightTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.14), steelMat);
    rightTop.position.set(0.46, 0.15, 0);
    rightTop.rotation.z = -0.62;
    const rightBot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.14), steelMat);
    rightBot.position.set(0.46, -0.15, 0);
    rightBot.rotation.z = 0.62;

    const slash = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.85, 0.15), crimsonMat);
    slash.rotation.z = -0.32;

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.04, 12, 36), darkMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.38;

    group.add(leftTop, leftBot, rightTop, rightBot, slash, ring);
  } else if (index === 2) {
    // 03: Projects — 3 Layered Floating Holographic App Plates + Crimson Core Cube
    for (let p = 0; p < 3; p += 1) {
      const mat = p === 1 ? crimsonMat : p === 0 ? steelMat : darkMat;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.95 - p * 0.12, 0.1, 0.72 - p * 0.08), mat);
      plate.position.set((p - 1) * 0.14, (p - 1) * 0.24, (p - 1) * 0.08);
      plate.rotation.y = 0.22 * p;
      group.add(plate);
    }
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), steelMat);
    orb.position.set(0.32, 0.45, 0.16);
    group.add(orb);
  } else if (index === 3) {
    // 04: Experience — Stylized Floating Developer Laptop + Terminal Cursor
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.07, 0.66), darkMat);
    base.position.set(0, -0.18, 0.08);
    const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.22), steelMat);
    trackpad.position.set(0, -0.14, 0.22);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, -0.15, -0.24);
    lidPivot.rotation.x = -0.28;
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.64, 0.06), darkMat);
    screenFrame.position.set(0, 0.32, 0);
    const display = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.52, 0.02), crimsonMat);
    display.position.set(0, 0.32, 0.03);
    lidPivot.add(screenFrame, display);

    const floatingDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), steelMat);
    floatingDot.position.set(0.55, 0.48, 0.18);
    group.add(base, trackpad, lidPivot, floatingDot);
  } else if (index === 4) {
    // 05: Achievements — Radiant 3D Trophy Cup + Dual Handles + Star Pedestal
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.18, 8), darkMat);
    plinth.position.y = -0.4;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.28, 12), steelMat);
    stem.position.y = -0.18;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.18, 0.46, 14), accentMat);
    cup.position.y = 0.18;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 12, 24), steelMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.4;
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), crimsonMat);
    crown.position.y = 0.64;
    group.add(plinth, stem, cup, rim, crown);
  } else if (index === 5) {
    // 06: Certificates — Hexagonal Crest Medallion + Crimson Seal + Ribbons
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.1, 6), steelMat);
    disc.rotation.x = Math.PI / 2;
    const innerSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.13, 18), crimsonMat);
    innerSeal.rotation.x = Math.PI / 2;
    const ribbonL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.06), crimsonMat);
    ribbonL.position.set(-0.18, -0.52, -0.02);
    ribbonL.rotation.z = 0.22;
    const ribbonR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.06), darkMat);
    ribbonR.position.set(0.18, -0.52, -0.02);
    ribbonR.rotation.z = -0.22;
    group.add(disc, innerSeal, ribbonL, ribbonR);
  } else {
    // 07: Contact — Signal Beacon Core + Dual Crossing Orbital Rings
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), crimsonMat);
    const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 14, 42), steelMat);
    orbit1.rotation.set(Math.PI / 3, Math.PI / 6, 0);
    const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 14, 42), crimsonMat);
    orbit2.rotation.set(-Math.PI / 3, -Math.PI / 5, 0);
    const sat = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), steelMat);
    sat.position.set(0.62, 0, 0);
    orbit1.add(sat);
    group.add(core, orbit1, orbit2);
  }

  return group;
}

function initJourney3D() {
  const stageEl = document.getElementById('journey3dStage');
  const canvasWrap = document.getElementById('journey3dCanvasWrap');
  const hoverTag = document.getElementById('journey3dHoverTag');
  const hudEl = document.getElementById('journey3dHud');
  const dockToggleBtn = document.getElementById('journey3dDockToggle');
  const prevBtn = document.getElementById('journey3dPrev');
  const nextBtn = document.getElementById('journey3dNext');
  const panSlider = document.getElementById('journey3dPanSlider');
  const zoomInBtn = document.getElementById('journey3dZoomIn');
  const zoomOutBtn = document.getElementById('journey3dZoomOut');
  const zoomValueEl = document.getElementById('journey3dZoomValue');
  const wheelZoomToggleBtn = document.getElementById('journey3dWheelZoomToggle');
  const viewButtons = [...document.querySelectorAll('.journey3d-view-btn')];
  const tourBtn = document.getElementById('journey3dTourBtn');
  const stepButtons = [...document.querySelectorAll('.journey3d-step-btn')];
  const fallbackCards = [...document.querySelectorAll('.journey3d-fallback-card')];

  const drawerEl = document.getElementById('journey3dDrawer');
  const drawerCloseBtn = document.getElementById('journey3dDrawerClose');
  const drawerIdxEl = document.getElementById('journeyDrawerIndex');
  const drawerTitleEl = document.getElementById('journeyDrawerTitle');
  const drawerSubEl = document.getElementById('journeyDrawerSubtitle');
  const drawerSummaryEl = document.getElementById('journeyDrawerSummary');
  const drawerHighlightsEl = document.getElementById('journeyDrawerHighlights');
  const drawerMetaEl = document.getElementById('journeyDrawerMeta');
  const drawerJumpEl = document.getElementById('journeyDrawerJump');
  const drawerNextEl = document.getElementById('journeyDrawerNext');

  if (!stageEl || !canvasWrap) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const webglProbe = detectSoftwareWebGL();

  let activeIndex = -1; // -1 = full staircase overview
  let hoveredIndex = -1;

  const syncStepButtons = (idx) => {
    stepButtons.forEach((btn, i) => {
      const isAct = i === idx;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
    fallbackCards.forEach((card, i) => {
      card.classList.toggle('is-active', i === idx);
    });
  };

  const openMilestoneDrawer = (idx) => {
    const m = MILESTONES[idx];
    if (!m || !drawerEl) return;

    if (drawerIdxEl) drawerIdxEl.textContent = `Milestone ${m.num} / 07`;
    if (drawerTitleEl) drawerTitleEl.textContent = m.title;
    if (drawerSubEl) drawerSubEl.textContent = m.subtitle;
    if (drawerSummaryEl) drawerSummaryEl.textContent = m.summary;
    if (drawerHighlightsEl) {
      drawerHighlightsEl.innerHTML = m.highlights
        .map((line) => `<li class="journey3d-drawer__highlight">${line}</li>`)
        .join('');
    }
    if (drawerMetaEl) {
      drawerMetaEl.innerHTML = m.tags.map((t) => `<span>${t}</span>`).join('');
    }
    if (drawerJumpEl) {
      drawerJumpEl.setAttribute('href', m.sectionHref);
      drawerJumpEl.textContent = m.sectionLabel;
    }

    drawerEl.classList.add('is-open');
    drawerEl.setAttribute('aria-hidden', 'false');
  };

  const closeMilestoneDrawer = () => {
    if (!drawerEl) return;
    drawerEl.classList.remove('is-open');
    drawerEl.setAttribute('aria-hidden', 'true');
  };

  if (dockToggleBtn && hudEl) {
    dockToggleBtn.addEventListener('click', () => {
      const collapsed = hudEl.classList.toggle('is-collapsed');
      dockToggleBtn.setAttribute('aria-expanded', String(!collapsed));
      dockToggleBtn.textContent = collapsed ? 'Controls ▲' : 'Hide';
    });
  }

  const activateFallback = () => {
    stageEl.classList.add('is-fallback');
    fallbackCards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        activeIndex = idx;
        syncStepButtons(idx);
        openMilestoneDrawer(idx);
      });
    });
    if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeMilestoneDrawer);
    if (drawerNextEl) {
      drawerNextEl.addEventListener('click', () => {
        const next = (activeIndex + 1) % MILESTONES.length;
        activeIndex = next;
        syncStepButtons(next);
        openMilestoneDrawer(next);
      });
    }
  };

  // Fallback mode if WebGL is unsupported
  if (!webglProbe.supported) {
    activateFallback();
    return;
  }

  /* ===== THREE.JS SCENE SETUP ===== */
  const isSoftwareGl = webglProbe.software;
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch {
    activateFallback();
    return;
  }

  const maxDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(maxDpr);
  renderer.setSize(canvasWrap.clientWidth || 960, canvasWrap.clientHeight || 640);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  canvasWrap.innerHTML = '';
  canvasWrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070709);
  scene.fog = new THREE.FogExp2(0x070709, 0.022);

  // Environment IBL for crisp metallic & clearcoat reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.72;

  const width = canvasWrap.clientWidth || 960;
  const height = canvasWrap.clientHeight || 640;
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
  camera.position.copy(OVERVIEW_CAM);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(OVERVIEW_TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = true;
  controls.screenSpacePanning = true;
  // Keep vertical page scroll smooth unless user toggles Wheel Zoom or pinches
  controls.enableZoom = false;
  controls.minDistance = 6.2;
  controls.maxDistance = 38;
  controls.minPolarAngle = Math.PI * 0.12;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minAzimuthAngle = -Math.PI * 0.48;
  controls.maxAzimuthAngle = Math.PI * 0.42;
  controls.update();

  if (navigator.maxTouchPoints > 0) {
    renderer.domElement.style.touchAction = 'pan-y';
  }

  let userDragging = false;
  let needsCameraGlide = false;
  let activeView = 'overview';
  let tourActive = !prefersReducedMotion;
  let tourPhase = 0;
  let panProgress = 0.5;
  let zoomFactor = 1.0;
  let wheelZoomEnabled = false;
  let responsiveViewScale = 1.0;

  const syncZoomReadout = () => {
    if (zoomValueEl) {
      zoomValueEl.textContent = `${Math.round(zoomFactor * 100)}%`;
    }
  };

  const syncPanSlider = () => {
    if (panSlider) {
      panSlider.value = (panProgress * 100).toFixed(1);
    }
  };

  const syncViewButtons = (viewKey) => {
    viewButtons.forEach((btn) => {
      const key = btn.dataset.view;
      const isAct = key === 'tour' ? tourActive : !tourActive && key === viewKey;
      btn.classList.toggle('is-active', isAct);
      if (key === 'tour') {
        btn.setAttribute('aria-pressed', String(tourActive));
      }
    });
  };

  controls.addEventListener('start', () => {
    userDragging = true;
    needsCameraGlide = false;
  });
  controls.addEventListener('end', () => {
    userDragging = false;
    // Clamp manual pan within staircase corridor and sync side-scroll slider
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -11.5, 11.5);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.8, 8.2);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -5.5, 5.5);
    panProgress = THREE.MathUtils.clamp((controls.target.x + 9.4) / 18.8, 0, 1);
    syncPanSlider();
    if (tourActive) {
      const normalized = THREE.MathUtils.clamp((panProgress - 0.5) / 0.45, -1, 1);
      tourPhase = Math.asin(normalized) / 0.32;
    }
  });

  /* ===== STUDIO LIGHTING ===== */
  const hemiLight = new THREE.HemisphereLight(0xdce6f2, 0x15151a, 0.65);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1ea, 2.2);
  keyLight.position.set(9, 16, 12);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 48;
    keyLight.shadow.camera.left = -16;
    keyLight.shadow.camera.right = 16;
    keyLight.shadow.camera.top = 14;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0005;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xed171f, 1.85);
  rimLight.position.set(-12, 8, -10);
  scene.add(rimLight);

  const steelFill = new THREE.DirectionalLight(0xb8c4d1, 0.95);
  steelFill.position.set(-10, 6, 12);
  scene.add(steelFill);

  // Warm crimson under-stair bounce glow
  const crimsonPool = new THREE.PointLight(0xed171f, 5.5, 22, 1.6);
  crimsonPool.position.set(-1.5, 2.5, 2.5);
  scene.add(crimsonPool);

  /* ===== REFLECTIVE DARK OBSIDIAN FLOOR ===== */
  const floorSize = 84;
  let reflector = null;
  if (!isSoftwareGl) {
    reflector = new Reflector(new THREE.PlaneGeometry(floorSize, floorSize), {
      clipBias: 0.003,
      textureWidth: Math.min(1024, Math.floor(width * maxDpr * 0.75)),
      textureHeight: Math.min(1024, Math.floor(height * maxDpr * 0.75)),
      color: 0x383842
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.y = 0;
    scene.add(reflector);
  }

  // Obsidian semi-transparent gloss overlay over reflector (or matte-gloss base if software GL)
  const glossOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(floorSize, floorSize),
    new THREE.MeshStandardMaterial({
      color: 0x060608,
      transparent: !isSoftwareGl,
      opacity: isSoftwareGl ? 1 : 0.68,
      roughness: 0.22,
      metalness: 0.3
    })
  );
  glossOverlay.rotation.x = -Math.PI / 2;
  glossOverlay.position.y = 0.004;
  glossOverlay.receiveShadow = !isSoftwareGl;
  scene.add(glossOverlay);

  // Illuminated floor rings & foreground pads (matching reference image floor accents)
  const frontPad = new THREE.Mesh(
    new THREE.CircleGeometry(0.85, 36),
    new THREE.MeshStandardMaterial({
      color: 0xed171f,
      emissive: 0xed171f,
      emissiveIntensity: 1.4,
      roughness: 0.2
    })
  );
  frontPad.rotation.x = -Math.PI / 2;
  frontPad.position.set(-12.6, 0.015, 5.4);
  scene.add(frontPad);

  const haloRing = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.32, 48),
    new THREE.MeshStandardMaterial({
      color: 0xed171f,
      emissive: 0xed171f,
      emissiveIntensity: 1.25,
      side: THREE.DoubleSide
    })
  );
  haloRing.rotation.x = -Math.PI / 2;
  haloRing.position.set(-8.6, 0.016, 4.9);
  scene.add(haloRing);

  const rightRing = new THREE.Mesh(
    new THREE.RingGeometry(0.92, 1.05, 4),
    new THREE.MeshStandardMaterial({
      color: 0xb8c4d1,
      emissive: 0xb8c4d1,
      emissiveIntensity: 0.85,
      side: THREE.DoubleSide
    })
  );
  rightRing.rotation.x = -Math.PI / 2;
  rightRing.rotation.z = Math.PI / 4;
  rightRing.position.set(10.8, 0.016, 2.2);
  scene.add(rightRing);

  /* ===== STAIRCASE MONOLITHS, STAIRS & FLOATING ICONS ===== */
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const staircaseGroup = new THREE.Group();
  scene.add(staircaseGroup);

  const monolithEntries = [];
  const clickableMeshes = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a21,
    roughness: 0.42,
    metalness: 0.36
  });
  const topCapMat = new THREE.MeshStandardMaterial({
    color: 0x22222b,
    roughness: 0.28,
    metalness: 0.45
  });
  const shelfMat = new THREE.MeshStandardMaterial({
    color: 0x262630,
    roughness: 0.35,
    metalness: 0.5
  });
  const stairTreadMat = new THREE.MeshStandardMaterial({
    color: 0xb8c4d1,
    roughness: 0.28,
    metalness: 0.45
  });
  const stairGlowMat = new THREE.MeshStandardMaterial({
    color: 0xed171f,
    emissive: 0xed171f,
    emissiveIntensity: 0.75,
    roughness: 0.25
  });

  const monoW = 2.65;
  const monoD = 2.35;
  const stepCount = MILESTONES.length;

  for (let i = 0; i < stepCount; i += 1) {
    const milestone = MILESTONES[i];
    const progress = i / (stepCount - 1);

    const monoH = 1.75 + i * 0.78;
    const posX = -9.6 + i * 3.2;
    const posZ = 2.85 - i * 0.95;

    const unit = new THREE.Group();
    unit.position.set(posX, 0, posZ);

    // Main charcoal monolith pillar
    const pillarGeo = new THREE.BoxGeometry(monoW, monoH, monoD);
    const pillar = new THREE.Mesh(pillarGeo, bodyMat);
    pillar.position.y = monoH / 2;
    pillar.castShadow = !isSoftwareGl;
    pillar.receiveShadow = !isSoftwareGl;
    pillar.userData.milestoneIdx = i;
    unit.add(pillar);
    clickableMeshes.push(pillar);

    // Subtle dark cap lip on top
    const topDeckMat = i === 2 || i === 6
      ? new THREE.MeshStandardMaterial({
          color: 0xed171f,
          emissive: 0xed171f,
          emissiveIntensity: 0.22,
          roughness: 0.32,
          metalness: 0.3
        })
      : topCapMat;

    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(monoW - 0.14, 0.08, monoD - 0.14), topDeckMat);
    topPlate.position.y = monoH + 0.04;
    topPlate.userData.milestoneIdx = i;
    unit.add(topPlate);
    clickableMeshes.push(topPlate);

    // Glowing bottom accent bar (crimson / steel alternating accent)
    const trimMat = new THREE.MeshStandardMaterial({
      color: milestone.accentHex,
      emissive: milestone.accentHex,
      emissiveIntensity: 1.05,
      roughness: 0.2
    });

    const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(monoW + 0.04, 0.09, monoD + 0.04), trimMat);
    bottomBar.position.y = 0.22;
    unit.add(bottomBar);

    // Crisp front edge glow strip near top
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(monoW + 0.03, 0.05, 0.05), trimMat);
    topTrim.position.set(0, monoH - 0.08, monoD / 2 + 0.01);
    unit.add(topTrim);

    // Front face milestone label plaque (CanvasTexture)
    const labelTex = createMonolithLabelTexture(milestone, maxAniso);
    if (labelTex) {
      const plaqueMat = new THREE.MeshStandardMaterial({
        map: labelTex,
        roughness: 0.42,
        metalness: 0.15
      });
      const plaqueH = Math.min(1.5, monoH * 0.72);
      const plaqueW = monoW * 0.92;
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(plaqueW, plaqueH), plaqueMat);
      plaque.position.set(0, monoH - plaqueH * 0.52 - 0.14, monoD / 2 + 0.014);
      plaque.userData.milestoneIdx = i;
      unit.add(plaque);
      clickableMeshes.push(plaque);
    }

    // Protruding mini shelves with miniature 3D props (inspired by reference shelves/trophies)
    const shelfCount = i >= 1 ? 2 : 1;
    for (let s = 0; s < shelfCount; s += 1) {
      const shelfY = Math.max(0.6, monoH * (0.36 + s * 0.28));
      const shelfX = s % 2 === 0 ? 0.55 : -0.45;
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.58), shelfMat);
      shelf.position.set(shelfX, shelfY, monoD / 2 + 0.28);
      unit.add(shelf);

      // Tiny prop sitting on the shelf (mini glowing gem, mini cup, or mini block)
      const propColor = s === 0 ? 0xed171f : 0xdce4ee;
      const propMat = new THREE.MeshStandardMaterial({
        color: propColor,
        emissive: propColor,
        emissiveIntensity: 0.65,
        roughness: 0.22,
        metalness: 0.55
      });
      const propGeo =
        (i + s) % 2 === 0
          ? new THREE.CylinderGeometry(0.11, 0.07, 0.22, 10)
          : new THREE.OctahedronGeometry(0.12, 0);
      const prop = new THREE.Mesh(propGeo, propMat);
      prop.position.set(shelfX, shelfY + 0.16, monoD / 2 + 0.28);
      unit.add(prop);
    }

    // Floating 3D Milestone Icon hovering above each platform
    const iconGroup = createFloatingIcon(i, milestone.accentHex);
    const iconBaseY = monoH + 1.48;
    iconGroup.position.set(0, iconBaseY, 0);
    iconGroup.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.milestoneIdx = i;
        clickableMeshes.push(obj);
      }
    });
    unit.add(iconGroup);

    // Connecting ascending stair flight to next monolith
    if (i < stepCount - 1) {
      const nextH = 1.75 + (i + 1) * 0.78;
      const nextX = -9.6 + (i + 1) * 3.2;
      const nextZ = 2.85 - (i + 1) * 0.95;

      const startPt = new THREE.Vector3(posX + monoW / 2 - 0.06, monoH, posZ);
      const endPt = new THREE.Vector3(nextX - monoW / 2 + 0.06, nextH, nextZ);

      const flights = 7;
      const bridgeVec = new THREE.Vector3().subVectors(endPt, startPt);
      const yaw = Math.atan2(-bridgeVec.z, bridgeVec.x);

      for (let t = 0; t < flights; t += 1) {
        const frac = (t + 0.5) / flights;
        const sx = THREE.MathUtils.lerp(startPt.x, endPt.x, frac);
        const sy = THREE.MathUtils.lerp(startPt.y, endPt.y, frac);
        const sz = THREE.MathUtils.lerp(startPt.z, endPt.z, frac);

        const stepPivot = new THREE.Group();
        stepPivot.position.set(sx, sy, sz);
        stepPivot.rotation.y = yaw;

        const tread = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 1.16), stairTreadMat);
        tread.castShadow = !isSoftwareGl;
        tread.receiveShadow = !isSoftwareGl;

        const riserGlow = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.03, 1.12), stairGlowMat);
        riserGlow.position.y = -0.055;

        stepPivot.add(tread, riserGlow);
        staircaseGroup.add(stepPivot);
      }
    }

    staircaseGroup.add(unit);

    // Centered platform focus target & consistent 3D camera offset for click-to-focus
    const focusY = monoH * 0.78 + 0.35;
    const focusTarget = new THREE.Vector3(posX, focusY, posZ);
    const focusCam = focusTarget.clone().add(FOCUS_CAMERA_OFFSET);

    monolithEntries.push({
      index: i,
      milestone,
      unit,
      trimMat,
      iconGroup,
      iconBaseY,
      focusCam,
      focusTarget,
      progress
    });
  }

  /* ===== FOCUS, SIDE-SCROLL, ZOOM & DYNAMIC VIEW CONTROLS ===== */
  const applyZoom = (factorMultiplier) => {
    zoomFactor = THREE.MathUtils.clamp(zoomFactor * factorMultiplier, 0.55, 2.25);
    syncZoomReadout();
    needsCameraGlide = true;
    if (prefersReducedMotion) {
      if (activeIndex >= 0 && monolithEntries[activeIndex]) {
        const focused = monolithEntries[activeIndex];
        controls.target.copy(focused.focusTarget);
        _viewOffset.copy(FOCUS_CAMERA_OFFSET).multiplyScalar(responsiveViewScale / zoomFactor);
        camera.position.copy(controls.target).add(_viewOffset);
      } else {
        const preset = VIEW_PRESETS[activeView] || VIEW_PRESETS.overview;
        _viewOffset.copy(preset.offset).multiplyScalar(responsiveViewScale / zoomFactor);
        camera.position.copy(controls.target).add(_viewOffset);
      }
      controls.update();
      needsCameraGlide = false;
    }
  };

  const applyPanProgress = (nextProgress) => {
    tourActive = false;
    activeIndex = -1;
    syncStepButtons(-1);
    syncViewButtons(activeView);
    panProgress = THREE.MathUtils.clamp(nextProgress, 0, 1);
    syncPanSlider();
    needsCameraGlide = true;

    if (prefersReducedMotion) {
      const preset = VIEW_PRESETS[activeView] || VIEW_PRESETS.overview;
      const tx = THREE.MathUtils.lerp(-9.4, 9.4, panProgress);
      const ty = THREE.MathUtils.lerp(1.5, 5.1, panProgress);
      const tz = THREE.MathUtils.lerp(2.6, -2.6, panProgress);
      controls.target.set(tx, ty, tz);
      _viewOffset.copy(preset.offset).multiplyScalar(responsiveViewScale / zoomFactor);
      camera.position.copy(controls.target).add(_viewOffset);
      controls.update();
      needsCameraGlide = false;
    }
  };

  const setDynamicView = (viewKey) => {
    if (viewKey === 'tour') {
      if (prefersReducedMotion) return;
      tourActive = !tourActive;
      if (tourActive) {
        activeIndex = -1;
        syncStepButtons(-1);
        closeMilestoneDrawer();
        needsCameraGlide = false;
      }
      syncViewButtons(activeView);
      return;
    }

    if (!VIEW_PRESETS[viewKey]) return;
    tourActive = false;
    activeView = viewKey;
    activeIndex = -1;
    zoomFactor = 1.0;
    syncZoomReadout();
    syncStepButtons(-1);
    syncViewButtons(viewKey);
    closeMilestoneDrawer();
    needsCameraGlide = true;

    if (prefersReducedMotion) {
      const preset = VIEW_PRESETS[viewKey];
      const tx = THREE.MathUtils.lerp(-9.4, 9.4, panProgress);
      const ty = THREE.MathUtils.lerp(1.5, 5.1, panProgress);
      const tz = THREE.MathUtils.lerp(2.6, -2.6, panProgress);
      controls.target.set(tx, ty, tz);
      _viewOffset.copy(preset.offset).multiplyScalar(responsiveViewScale / zoomFactor);
      camera.position.copy(controls.target).add(_viewOffset);
      controls.update();
      needsCameraGlide = false;
    }
  };

  const selectMilestone = (idx, openDrawer = true) => {
    tourActive = false;
    syncViewButtons(activeView);

    if (idx < 0 || idx >= MILESTONES.length) {
      activeIndex = -1;
      syncStepButtons(-1);
      closeMilestoneDrawer();
      needsCameraGlide = true;
      return;
    }

    activeIndex = idx;
    panProgress = idx / (MILESTONES.length - 1);
    zoomFactor = 1.0;
    syncZoomReadout();
    syncPanSlider();
    syncStepButtons(idx);
    needsCameraGlide = true;
    if (openDrawer) {
      openMilestoneDrawer(idx);
    }

    if (prefersReducedMotion) {
      const focused = monolithEntries[idx];
      controls.target.copy(focused.focusTarget);
      _viewOffset.copy(FOCUS_CAMERA_OFFSET).multiplyScalar(responsiveViewScale / zoomFactor);
      camera.position.copy(controls.target).add(_viewOffset);
      controls.update();
      needsCameraGlide = false;
    }
  };

  stepButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => selectMilestone(idx, true));
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const next = activeIndex <= 0 ? MILESTONES.length - 1 : activeIndex - 1;
      selectMilestone(next, true);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const next = activeIndex >= MILESTONES.length - 1 || activeIndex < 0 ? 0 : activeIndex + 1;
      selectMilestone(next, true);
    });
  }

  if (panSlider) {
    panSlider.addEventListener('input', (e) => {
      const val = Number.parseFloat(e.target.value);
      applyPanProgress((Number.isNaN(val) ? 50 : val) / 100);
    });
  }

  if (zoomInBtn) {
    zoomInBtn.addEventListener('click', () => applyZoom(1.18));
  }

  if (zoomOutBtn) {
    zoomOutBtn.addEventListener('click', () => applyZoom(1 / 1.18));
  }

  if (wheelZoomToggleBtn) {
    wheelZoomToggleBtn.addEventListener('click', () => {
      wheelZoomEnabled = !wheelZoomEnabled;
      wheelZoomToggleBtn.classList.toggle('is-active', wheelZoomEnabled);
      wheelZoomToggleBtn.setAttribute('aria-pressed', String(wheelZoomEnabled));
    });
  }

  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const viewKey = btn.dataset.view || 'overview';
      setDynamicView(viewKey);
    });
  });

  if (tourBtn && prefersReducedMotion) {
    tourBtn.disabled = true;
    tourBtn.title = 'Disabled when Reduced Motion is active';
  }

  if (drawerCloseBtn) {
    drawerCloseBtn.addEventListener('click', () => {
      closeMilestoneDrawer();
      activeIndex = -1;
      syncStepButtons(-1);
      tourActive = !prefersReducedMotion;
      syncViewButtons(activeView);
      needsCameraGlide = !tourActive;
    });
  }

  if (drawerNextEl) {
    drawerNextEl.addEventListener('click', () => {
      const next = (Math.max(0, activeIndex) + 1) % MILESTONES.length;
      selectMilestone(next, true);
    });
  }

  // Trackpad horizontal swipe / Shift+Wheel for Side Scrolling, and Ctrl+Wheel / Wheel Zoom for Zoom In/Out
  stageEl.addEventListener(
    'wheel',
    (e) => {
      if (e.target && e.target.closest && e.target.closest('.journey3d-drawer')) return;

      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);

      if (e.ctrlKey || wheelZoomEnabled) {
        if (absY > 0.5) {
          e.preventDefault();
          const factor = e.deltaY < 0 ? 1.09 : 1 / 1.09;
          applyZoom(factor);
        }
        return;
      }

      if (e.shiftKey || (absX > absY && absX > 1.5)) {
        e.preventDefault();
        const delta = absX > absY ? e.deltaX : e.deltaY;
        applyPanProgress(panProgress + delta * 0.0014);
      }
    },
    { passive: false }
  );

  /* ===== RAYCASTER HOVER & CLICK ===== */
  const raycaster = new THREE.Raycaster();
  let pointerDownPos = { x: 0, y: 0 };
  let lastRayCheck = 0;

  const updatePointerNdc = (clientX, clientY) => {
    const rect = renderer.domElement.getBoundingClientRect();
    _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  };

  renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - lastRayCheck < 35) return;
    lastRayCheck = now;

    if (userDragging) {
      hoveredIndex = -1;
      if (hoverTag) hoverTag.classList.remove('is-visible');
      renderer.domElement.style.cursor = 'grabbing';
      return;
    }

    updatePointerNdc(e.clientX, e.clientY);
    raycaster.setFromCamera(_pointerNdc, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);

    if (hits.length > 0 && typeof hits[0].object.userData.milestoneIdx === 'number') {
      const idx = hits[0].object.userData.milestoneIdx;
      hoveredIndex = idx;
      renderer.domElement.style.cursor = 'pointer';

      if (hoverTag) {
        const entry = monolithEntries[idx];
        _projVec.set(entry.unit.position.x, entry.iconBaseY + 0.95, entry.unit.position.z);
        _projVec.project(camera);
        const w = canvasWrap.clientWidth;
        const h = canvasWrap.clientHeight;
        const sx = (_projVec.x * 0.5 + 0.5) * w;
        const sy = (-_projVec.y * 0.5 + 0.5) * h;
        hoverTag.textContent = `${entry.milestone.num} · ${entry.milestone.title}`;
        hoverTag.style.left = `${Math.max(70, Math.min(w - 70, sx))}px`;
        hoverTag.style.top = `${Math.max(46, Math.min(h - 90, sy))}px`;
        hoverTag.classList.add('is-visible');
      }
    } else {
      hoveredIndex = -1;
      renderer.domElement.style.cursor = 'grab';
      if (hoverTag) hoverTag.classList.remove('is-visible');
    }
  });

  renderer.domElement.addEventListener('pointerleave', () => {
    hoveredIndex = -1;
    if (hoverTag) hoverTag.classList.remove('is-visible');
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    if (dx * dx + dy * dy > 36) return; // Was an orbit drag, not a click

    updatePointerNdc(e.clientX, e.clientY);
    raycaster.setFromCamera(_pointerNdc, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    if (hits.length > 0 && typeof hits[0].object.userData.milestoneIdx === 'number') {
      selectMilestone(hits[0].object.userData.milestoneIdx, true);
    }
  });

  // Keyboard navigation when stage or controls have focus
  stageEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (activeIndex >= 0) {
        selectMilestone((activeIndex + 1) % MILESTONES.length, true);
      } else {
        applyPanProgress(panProgress + 0.12);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (activeIndex >= 0) {
        selectMilestone(activeIndex <= 0 ? MILESTONES.length - 1 : activeIndex - 1, true);
      } else {
        applyPanProgress(panProgress - 0.12);
      }
    } else if (e.key === '=' || e.key === '+') {
      e.preventDefault();
      applyZoom(1.16);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      applyZoom(1 / 1.16);
    } else if (e.key === 'Escape') {
      closeMilestoneDrawer();
      activeIndex = -1;
      syncStepButtons(-1);
      tourActive = !prefersReducedMotion;
      syncViewButtons(activeView);
      needsCameraGlide = !tourActive;
    }
  });

  /* ===== SCROLL-TRIGGERED CAMERA DRIFT IN OVERVIEW MODE ===== */
  let scrollProgress = 0.5;
  const updateSectionScroll = () => {
    const rect = stageEl.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const raw = (vh - rect.top) / (vh + rect.height);
    scrollProgress = THREE.MathUtils.clamp(raw, 0, 1);
  };
  window.addEventListener('scroll', updateSectionScroll, { passive: true });
  updateSectionScroll();

  /* ===== RESIZE OBSERVER ===== */
  const handleResize = () => {
    const w = canvasWrap.clientWidth;
    const h = canvasWrap.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    if (w < 680) {
      responsiveViewScale = 1.32;
    } else if (w < 1024) {
      responsiveViewScale = 1.14;
    } else {
      responsiveViewScale = 1.0;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (reflector && reflector.getRenderTarget) {
      const rt = reflector.getRenderTarget();
      rt.setSize(
        Math.min(1024, Math.floor(w * maxDpr * 0.75)),
        Math.min(1024, Math.floor(h * maxDpr * 0.75))
      );
    }
  };

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(handleResize);
    ro.observe(canvasWrap);
  } else {
    window.addEventListener('resize', handleResize);
  }
  handleResize();
  syncZoomReadout();
  syncPanSlider();
  syncViewButtons(activeView);

  /* ===== ANIMATION LOOP & VISIBILITY OPTIMIZATION ===== */
  let isVisible = true;
  let contextLost = false;
  let rafId = 0;
  let lastTime = performance.now();

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible && !rafId && !contextLost) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(animate);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(stageEl);
  }

  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  });

  renderer.domElement.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    lastTime = performance.now();
    if (isVisible && !rafId) {
      rafId = window.requestAnimationFrame(animate);
    }
  });

  function animate(now) {
    if (!isVisible || contextLost) {
      rafId = 0;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const elapsed = now * 0.001;

    // Update floating icons & glowing accents
    for (let i = 0; i < monolithEntries.length; i += 1) {
      const entry = monolithEntries[i];
      const isAct = i === activeIndex;
      const isHov = i === hoveredIndex;

      if (!prefersReducedMotion) {
        entry.iconGroup.position.y = entry.iconBaseY + Math.sin(elapsed * 1.65 + i * 0.85) * 0.14;
        entry.iconGroup.rotation.y = elapsed * 0.55 + i * 0.5;
      } else {
        entry.iconGroup.position.y = entry.iconBaseY;
      }

      const targetScale = isAct ? 1.24 : isHov ? 1.14 : 1.0;
      const nextScale = THREE.MathUtils.damp(entry.iconGroup.scale.x, targetScale, 8, dt);
      entry.iconGroup.scale.setScalar(nextScale);

      const targetEmissive = isAct ? 2.4 : isHov ? 1.75 : 1.0;
      entry.trimMat.emissiveIntensity = THREE.MathUtils.damp(
        entry.trimMat.emissiveIntensity,
        targetEmissive,
        8,
        dt
      );
    }

    // Smooth camera focus, side-scroll glide, zoom, or 3D dynamic tour
    if (!userDragging) {
      if (tourActive && !prefersReducedMotion) {
        tourPhase += dt;
        panProgress = 0.5 + 0.45 * Math.sin(tourPhase * 0.32);
        syncPanSlider();

        const tx = THREE.MathUtils.lerp(-9.4, 9.4, panProgress);
        const ty = THREE.MathUtils.lerp(1.5, 5.1, panProgress);
        const tz = THREE.MathUtils.lerp(2.6, -2.6, panProgress);
        _targetGoal.set(tx, ty, tz);

        const swingX = Math.sin(tourPhase * 0.48) * 5.2;
        const swingY = 4.6 + Math.cos(tourPhase * 0.36) * 2.1;
        const swingZ = 14.5 + Math.cos(tourPhase * 0.48) * 3.0;
        _viewOffset.set(swingX, swingY, swingZ).multiplyScalar(responsiveViewScale / zoomFactor);
        _camGoal.copy(_targetGoal).add(_viewOffset);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 3.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 3.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 3.2, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 3.6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 3.6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 3.6, dt);
      } else if (activeIndex >= 0 && needsCameraGlide) {
        const focused = monolithEntries[activeIndex];
        _targetGoal.copy(focused.focusTarget);
        _viewOffset.copy(FOCUS_CAMERA_OFFSET).multiplyScalar(responsiveViewScale / zoomFactor);
        _camGoal.copy(_targetGoal).add(_viewOffset);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 5.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 5.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 5.2, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 5.6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 5.6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 5.6, dt);

        if (
          camera.position.distanceToSquared(_camGoal) < 0.002 &&
          controls.target.distanceToSquared(_targetGoal) < 0.002
        ) {
          needsCameraGlide = false;
        }
      } else if (activeIndex === -1 && needsCameraGlide) {
        const preset = VIEW_PRESETS[activeView] || VIEW_PRESETS.overview;
        const tx = THREE.MathUtils.lerp(-9.4, 9.4, panProgress);
        const ty = THREE.MathUtils.lerp(1.5, 5.1, panProgress);
        const tz = THREE.MathUtils.lerp(2.6, -2.6, panProgress);
        _targetGoal.set(tx, ty, tz);

        _viewOffset.copy(preset.offset).multiplyScalar(responsiveViewScale / zoomFactor);
        _camGoal.copy(_targetGoal).add(_viewOffset);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 4.6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 4.6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 4.6, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 5.0, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 5.0, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 5.0, dt);

        if (camera.position.distanceToSquared(_camGoal) < 0.003) {
          needsCameraGlide = false;
        }
      } else if (activeIndex === -1 && !prefersReducedMotion) {
        // Gentle scroll-linked overview drift when settled
        const preset = VIEW_PRESETS[activeView] || VIEW_PRESETS.overview;
        const tx = THREE.MathUtils.lerp(-9.4, 9.4, panProgress);
        const ty = THREE.MathUtils.lerp(1.5, 5.1, panProgress);
        const tz = THREE.MathUtils.lerp(2.6, -2.6, panProgress);
        const scrollShiftX = (scrollProgress - 0.5) * 1.6;
        const scrollShiftY = (0.5 - scrollProgress) * 0.7;

        _viewOffset.copy(preset.offset).multiplyScalar(responsiveViewScale / zoomFactor);
        const driftCamX = tx + _viewOffset.x + scrollShiftX;
        const driftCamY = ty + _viewOffset.y + scrollShiftY;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, driftCamX, 2.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, driftCamY, 2.2, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, tx, 2.4, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, ty, 2.4, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, tz, 2.4, dt);
      }
    }

    controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      window.setTimeout(() => {
        rafId = window.requestAnimationFrame(animate);
      }, 32);
    } else {
      rafId = window.requestAnimationFrame(animate);
    }
  }

  rafId = window.requestAnimationFrame(animate);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initJourney3D);
} else {
  initJourney3D();
}
