import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Interactive Personal Identity HUD & 3D Crimson Loading Experience
// Introduces Sarthak Ambulkar (Computer Engineering Student · PVPIT Pune) across 6 stages,
// featuring 3D metallic "SA", letter-by-letter metallic reveal, holographic education module,
// interactive 8-node professional identity constellation, and 3D Crimson Portal entrance.
(() => {
  const loaderEl = document.getElementById('kt-loader');
  if (!loaderEl) return;

  const htmlEl = document.documentElement;
  if (htmlEl.classList.contains('kt-skip')) {
    loaderEl.hidden = true;
    loaderEl.classList.add('is-done');
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    window.innerWidth > 1024 &&
    !reducedMotion;

  const canvasWrap = document.getElementById('ktCanvasWrap');
  const progressFill = document.getElementById('ktProgressFill');
  const progressPctEl = document.getElementById('ktProgressPct');
  const readyPctEl = document.getElementById('ktReadyPct');
  const statusTextEl = loaderEl.querySelector('.kt-status-text');
  const skipBtn = document.getElementById('ktSkipBtn');
  const scenePips = [...loaderEl.querySelectorAll('.kt-scene-pip')];

  const heroNameEl = document.getElementById('ktHeroName');
  const constellationEyebrowEl = document.getElementById('ktConstellationEyebrow');
  const nodeRingEl = document.getElementById('ktNodeRing');
  const spokesGroupEl = document.getElementById('ktConstellationSpokes');
  const centralHubEl = document.getElementById('ktCentralHub');
  const inspectorEl = document.getElementById('ktHoloInspector');
  const inspectorIconEl = document.getElementById('ktInspectorIcon');
  const inspectorIndexEl = document.getElementById('ktInspectorIndex');
  const inspectorTitleEl = document.getElementById('ktInspectorTitle');
  const inspectorDescEl = document.getElementById('ktInspectorDesc');
  const inspectorSyncEl = document.getElementById('ktInspectorSync');

  const STAGE_STATUS = {
    1: 'STAGE 01 · BRAND INITIALIZATION — SA',
    2: 'STAGE 02 · PERSONAL IDENTITY — SARTHAK AMBULKAR',
    3: 'STAGE 03 · EDUCATION SCAN — PVPIT PUNE',
    4: 'STAGE 04 · PROFESSIONAL IDENTITY CONSTELLATION',
    5: 'STAGE 05 · IDENTITY SYNCHRONIZATION PULSE',
    6: 'STAGE 06 · IDENTITY SYNCHRONIZED · PORTFOLIO READY'
  };

  // Exact 8 Professional Identities
  const IDENTITIES = [
    {
      title: 'Problem Solver',
      summary: 'Breaking down ambiguous engineering constraints into clear, structured, verifiable steps.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>'
    },
    {
      title: 'Critical Thinker',
      summary: 'Questioning assumptions systematically and evaluating trade-offs before committing to architecture.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>'
    },
    {
      title: 'Aspiring Software Developer',
      summary: 'Building foundational fluency in C, C++, Python, Java, Data Structures, and clean engineering habits.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>'
    },
    {
      title: 'Web Development Enthusiast',
      summary: 'Crafting responsive HTML, CSS, JavaScript, and interactive full-stack interfaces with smooth motion.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'
    },
    {
      title: 'AI/ML Enthusiast',
      summary: 'Exploring machine learning concepts, applied Python tooling, and intelligent student workflows.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"/></svg>'
    },
    {
      title: 'Prompt Engineer',
      summary: 'Designing structured instruction workflows and context precision to turn AI tools into practical assistants.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
    },
    {
      title: 'Cybersecurity Enthusiast',
      summary: 'Studying computer networking, defensive system thinking, and ethical security fundamentals.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
    },
    {
      title: 'Creative Technologist',
      summary: 'Bridging UI/UX craft, spatial 3D visuals, and practical code to turn ideas into memorable products.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>'
    }
  ];

  // Build letter-by-letter metallic spans for SARTHAK AMBULKAR
  if (heroNameEl) {
    const words = ['SARTHAK', 'AMBULKAR'];
    heroNameEl.innerHTML = '';
    let charIndex = 0;
    words.forEach((word) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'kt-name-word';
      for (const ch of word) {
        const chSpan = document.createElement('span');
        chSpan.className = 'kt-char';
        chSpan.style.setProperty('--char-idx', String(charIndex));
        chSpan.textContent = ch;
        wordSpan.appendChild(chSpan);
        charIndex += 1;
      }
      heroNameEl.appendChild(wordSpan);
    });
  }

  // Build 8 interactive constellation nodes + SVG spokes connected to central SA (260, 260)
  const nodeButtons = [];
  const spokeBaseLines = [];
  const spokePulseLines = [];
  const spokeAnchors = [];
  let activeNodeIdx = 0;
  let unlockedCount = 1;
  let userPinnedNode = false;

  if (nodeRingEl && spokesGroupEl) {
    const svgNs = 'http://www.w3.org/2000/svg';
    const center = 260;
    const radiusSvg = 204;

    IDENTITIES.forEach((item, idx) => {
      const angleRad = (-90 + idx * 45) * (Math.PI / 180);
      const xSvg = center + Math.cos(angleRad) * radiusSvg;
      const ySvg = center + Math.sin(angleRad) * radiusSvg;
      const xPct = (xSvg / 520) * 100;
      const yPct = (ySvg / 520) * 100;

      // Base connecting line + animated pulse line (from outer node toward SA center)
      const baseLine = document.createElementNS(svgNs, 'line');
      baseLine.setAttribute('x1', xSvg.toFixed(1));
      baseLine.setAttribute('y1', ySvg.toFixed(1));
      baseLine.setAttribute('x2', String(center));
      baseLine.setAttribute('y2', String(center));
      baseLine.setAttribute('class', 'kt-spoke-base');
      spokesGroupEl.appendChild(baseLine);
      spokeBaseLines.push(baseLine);

      const pulseLine = document.createElementNS(svgNs, 'line');
      pulseLine.setAttribute('x1', xSvg.toFixed(1));
      pulseLine.setAttribute('y1', ySvg.toFixed(1));
      pulseLine.setAttribute('x2', String(center));
      pulseLine.setAttribute('y2', String(center));
      pulseLine.setAttribute('class', 'kt-spoke-pulse');
      spokesGroupEl.appendChild(pulseLine);
      spokePulseLines.push(pulseLine);

      const anchor = document.createElementNS(svgNs, 'circle');
      anchor.setAttribute('cx', xSvg.toFixed(1));
      anchor.setAttribute('cy', ySvg.toFixed(1));
      anchor.setAttribute('r', '5.5');
      anchor.setAttribute('class', 'kt-spoke-anchor');
      spokesGroupEl.appendChild(anchor);
      spokeAnchors.push(anchor);

      // Interactive DOM identity node
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'kt-id-node';
      btn.setAttribute('role', 'listitem');
      btn.dataset.nodeIdx = String(idx);
      btn.style.setProperty('--nx', `${xPct.toFixed(2)}%`);
      btn.style.setProperty('--ny', `${yPct.toFixed(2)}%`);
      btn.innerHTML = `<span class="kt-id-node__icon" aria-hidden="true">${item.icon}</span><span class="kt-id-node__label">${item.title}</span>`;

      const activate = () => {
        userPinnedNode = true;
        unlockedCount = IDENTITIES.length;
        selectIdentityNode(idx, true);
      };

      btn.addEventListener('mouseenter', activate);
      btn.addEventListener('focus', activate);
      btn.addEventListener('click', activate);

      nodeRingEl.appendChild(btn);
      nodeButtons.push(btn);
    });
  }

  function selectIdentityNode(idx, triggerScan = false) {
    activeNodeIdx = Math.max(0, Math.min(IDENTITIES.length - 1, idx));
    const item = IDENTITIES[activeNodeIdx];

    nodeButtons.forEach((btn, i) => {
      const unlocked = i < unlockedCount || currentScene >= 5;
      btn.classList.toggle('is-unlocked', unlocked);
      btn.classList.toggle('is-active', i === activeNodeIdx);
    });

    spokeBaseLines.forEach((line, i) => {
      const unlocked = i < unlockedCount || currentScene >= 5;
      line.classList.toggle('is-unlocked', unlocked);
      line.classList.toggle('is-active', i === activeNodeIdx || currentScene === 5);
    });

    spokePulseLines.forEach((line, i) => {
      line.classList.toggle('is-flowing', i === activeNodeIdx || currentScene === 5);
    });

    spokeAnchors.forEach((anchor, i) => {
      const unlocked = i < unlockedCount || currentScene >= 5;
      anchor.classList.toggle('is-unlocked', unlocked);
      anchor.classList.toggle('is-active', i === activeNodeIdx || currentScene === 5);
    });

    if (inspectorIconEl) inspectorIconEl.innerHTML = item.icon;
    if (inspectorIndexEl) {
      inspectorIndexEl.textContent = `Identity Module 0${activeNodeIdx + 1} of 0${IDENTITIES.length}`;
    }
    if (inspectorTitleEl) inspectorTitleEl.textContent = item.title;
    if (inspectorDescEl) inspectorDescEl.textContent = item.summary;
    if (inspectorSyncEl) {
      inspectorSyncEl.textContent = currentScene === 5 ? 'Synchronized' : 'Node Active';
    }

    if (triggerScan && inspectorEl && !reducedMotion) {
      inspectorEl.classList.remove('is-updating');
      void inspectorEl.offsetWidth;
      inspectorEl.classList.add('is-updating');
    }
  }

  if (centralHubEl) {
    centralHubEl.addEventListener('click', () => {
      userPinnedNode = false;
      unlockedCount = IDENTITIES.length;
      const next = (activeNodeIdx + 1) % IDENTITIES.length;
      selectIdentityNode(next, true);
    });
  }

  // Real Loading Readiness Tracking
  let targetProgress = document.readyState === 'loading' ? 0.25 : 0.45;
  let visualProgress = 0.14;
  let currentScene = 1;
  let autoPlay = !reducedMotion;
  let isExiting = false;
  let isDone = false;
  let rafId = 0;

  let mxTarget = 0;
  let myTarget = 0;
  let mxCurrent = 0;
  let myCurrent = 0;
  let cxTarget = window.innerWidth * 0.5;
  let cyTarget = window.innerHeight * 0.5;
  let cxCurrent = cxTarget;
  let cyCurrent = cyTarget;
  let pointerActivated = false;

  const startTime = performance.now();

  // Coordinated 6-Stage Storytelling Schedule (~9.6s total, instant skip/Enter anytime)
  const SCENE_THRESHOLDS = [
    { scene: 1, at: 0 },
    { scene: 2, at: 1250 },
    { scene: 3, at: 2800 },
    { scene: 4, at: 4300 },
    { scene: 5, at: 7500 },
    { scene: 6, at: 8900 }
  ];

  const setProgressFloor = (val) => {
    if (val > targetProgress) {
      targetProgress = Math.min(1, val);
    }
  };

  if (document.readyState === 'interactive' || document.readyState === 'complete') {
    setProgressFloor(0.55);
  } else {
    document.addEventListener('DOMContentLoaded', () => setProgressFloor(0.55), { once: true });
  }

  if (document.fonts && document.fonts.ready) {
    Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 1400))
    ]).then(() => setProgressFloor(0.75));
  } else {
    setProgressFloor(0.75);
  }

  const heroImgs = [...document.querySelectorAll('#home img')];
  if (heroImgs.length > 0) {
    let loaded = 0;
    const onImg = () => {
      loaded += 1;
      setProgressFloor(0.75 + (loaded / heroImgs.length) * 0.15);
    };
    heroImgs.forEach((img) => {
      if (img.complete) onImg();
      else {
        img.addEventListener('load', onImg, { once: true });
        img.addEventListener('error', onImg, { once: true });
      }
    });
  } else {
    setProgressFloor(0.88);
  }

  if (document.readyState === 'complete') {
    setProgressFloor(1);
  } else {
    window.addEventListener('load', () => setProgressFloor(1), { once: true });
  }

  /* ===== THREE.JS 3D METALLIC "SA", HUD RINGS, PARTICLES & CRIMSON PORTAL ===== */
  function createExtrudedSA() {
    const group = new THREE.Group();

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0f4f8,
      roughness: 0.15,
      metalness: 0.92,
      clearcoat: 0.78,
      clearcoatRoughness: 0.12
    });

    const bevelSideMat = new THREE.MeshStandardMaterial({
      color: 0x555b64,
      roughness: 0.34,
      metalness: 0.82
    });

    const crimsonAccentMat = new THREE.MeshStandardMaterial({
      color: 0xdc263b,
      emissive: 0xdc263b,
      emissiveIntensity: 1.25,
      roughness: 0.2,
      metalness: 0.45
    });

    // Architectural futuristic "S"
    const sShape = new THREE.Shape();
    sShape.moveTo(-0.78, -0.78);
    sShape.lineTo(-0.56, -1.2);
    sShape.lineTo(0.58, -1.2);
    sShape.lineTo(0.78, -0.92);
    sShape.lineTo(0.78, -0.02);
    sShape.lineTo(0.54, 0.18);
    sShape.lineTo(-0.36, 0.18);
    sShape.lineTo(-0.36, 0.82);
    sShape.lineTo(0.38, 0.82);
    sShape.lineTo(0.38, 0.56);
    sShape.lineTo(0.76, 0.56);
    sShape.lineTo(0.76, 0.94);
    sShape.lineTo(0.54, 1.2);
    sShape.lineTo(-0.54, 1.2);
    sShape.lineTo(-0.76, 0.92);
    sShape.lineTo(-0.76, 0.04);
    sShape.lineTo(-0.52, -0.18);
    sShape.lineTo(0.38, -0.18);
    sShape.lineTo(0.38, -0.82);
    sShape.lineTo(-0.38, -0.82);
    sShape.lineTo(-0.38, -0.54);
    sShape.lineTo(-0.78, -0.54);
    sShape.closePath();

    const extrudeOpts = {
      depth: 0.38,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.055,
      bevelThickness: 0.06
    };

    const sGeo = new THREE.ExtrudeGeometry(sShape, extrudeOpts);
    sGeo.center();
    const sMesh = new THREE.Mesh(sGeo, [chromeMat, bevelSideMat]);
    sMesh.position.set(-1.02, 0, 0);

    // Architectural futuristic "A"
    const aShape = new THREE.Shape();
    aShape.moveTo(-0.86, -1.2);
    aShape.lineTo(-0.46, -1.2);
    aShape.lineTo(-0.26, -0.45);
    aShape.lineTo(0.26, -0.45);
    aShape.lineTo(0.46, -1.2);
    aShape.lineTo(0.86, -1.2);
    aShape.lineTo(0.26, 1.2);
    aShape.lineTo(-0.26, 1.2);
    aShape.closePath();

    const aHole = new THREE.Path();
    aHole.moveTo(-0.18, -0.1);
    aHole.lineTo(0.0, 0.62);
    aHole.lineTo(0.18, -0.1);
    aHole.closePath();
    aShape.holes.push(aHole);

    const aGeo = new THREE.ExtrudeGeometry(aShape, extrudeOpts);
    aGeo.center();
    const aMesh = new THREE.Mesh(aGeo, [chromeMat, bevelSideMat]);
    aMesh.position.set(1.02, 0, 0);

    const aCrossbar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.54), crimsonAccentMat);
    aCrossbar.position.set(1.02, -0.26, 0.02);

    const underBar = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.045, 0.12), crimsonAccentMat);
    underBar.position.set(0, -1.46, 0.12);

    group.add(sMesh, aMesh, aCrossbar, underBar);

    return {
      group,
      sMesh,
      aMesh,
      crimsonAccentMat,
      dispose() {
        sGeo.dispose();
        aGeo.dispose();
        aCrossbar.geometry.dispose();
        underBar.geometry.dispose();
        chromeMat.dispose();
        bevelSideMat.dispose();
        crimsonAccentMat.dispose();
      }
    };
  }

  function initThreeScene() {
    if (!canvasWrap || reducedMotion) {
      loaderEl.classList.add('is-no-webgl');
      return null;
    }

    let isSoftwareGl = false;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) {
        loaderEl.classList.add('is-no-webgl');
        return null;
      }
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const gpu = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
        isSoftwareGl = /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(gpu);
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      loaderEl.classList.add('is-no-webgl');
      return null;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      loaderEl.classList.add('is-no-webgl');
      return null;
    }

    const w = canvasWrap.clientWidth || window.innerWidth;
    const h = canvasWrap.clientHeight || window.innerHeight;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    canvasWrap.innerHTML = '';
    canvasWrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x08090c);
    scene.fog = new THREE.FogExp2(0x08090c, 0.048);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.86;

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);
    camera.position.set(0, 0.4, 8.6);

    // 3-Point Studio + Crimson Rim Lighting
    const hemi = new THREE.HemisphereLight(0xf5f7fa, 0x17191e, 0.6);
    const keyLight = new THREE.DirectionalLight(0xfff4ef, 2.25);
    keyLight.position.set(6, 9, 10);
    const steelRim = new THREE.DirectionalLight(0x9fb0c7, 1.15);
    steelRim.position.set(-8, 4, -6);
    const crimsonLight = new THREE.PointLight(0xdc263b, 6.8, 22, 1.5);
    crimsonLight.position.set(0, -0.4, -2.2);
    scene.add(hemi, keyLight, steelRim, crimsonLight);

    // 1. Metallic SA Initials
    const saRig = createExtrudedSA();
    saRig.group.position.set(0, 0.85, 0);
    scene.add(saRig.group);

    // 2. 3D Circular Scanner Rings & Electric Pulse Arcs around SA
    const hud3dGroup = new THREE.Group();
    const hudOuterGeo = new THREE.TorusGeometry(2.65, 0.022, 12, 84);
    const hudOuterMat = new THREE.MeshStandardMaterial({
      color: 0x555b64,
      emissive: 0x555b64,
      emissiveIntensity: 0.35,
      metalness: 0.8,
      roughness: 0.3
    });
    const hudOuterRing = new THREE.Mesh(hudOuterGeo, hudOuterMat);

    const hudArcGeo = new THREE.TorusGeometry(2.35, 0.032, 14, 48, Math.PI * 0.72);
    const hudArcMat = new THREE.MeshStandardMaterial({
      color: 0xdc263b,
      emissive: 0xdc263b,
      emissiveIntensity: 1.45,
      roughness: 0.2
    });
    const hudArcA = new THREE.Mesh(hudArcGeo, hudArcMat);
    const hudArcB = new THREE.Mesh(hudArcGeo, hudArcMat);
    hudArcB.rotation.z = Math.PI;
    hud3dGroup.add(hudOuterRing, hudArcA, hudArcB);
    hud3dGroup.position.set(0, 0.85, -0.3);
    scene.add(hud3dGroup);

    // 3. Academic Grid & Orbiting Technical Octahedron Nodes
    const techEnvGroup = new THREE.Group();
    const floorGrid = new THREE.GridHelper(36, 36, 0xdc263b, 0x2b303a);
    floorGrid.position.set(0, -2.65, -2);
    if (Array.isArray(floorGrid.material)) {
      floorGrid.material.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.32;
      });
    } else {
      floorGrid.material.transparent = true;
      floorGrid.material.opacity = 0.32;
    }
    techEnvGroup.add(floorGrid);

    const nodeMatWire = new THREE.MeshStandardMaterial({
      color: 0x555b64,
      emissive: 0x555b64,
      emissiveIntensity: 0.28,
      wireframe: true
    });
    const nodeMatCrimson = new THREE.MeshStandardMaterial({
      color: 0xdc263b,
      emissive: 0xdc263b,
      emissiveIntensity: 0.95,
      roughness: 0.25
    });

    const nodeOuterGeo = new THREE.OctahedronGeometry(0.34, 0);
    const nodeCoreGeo = new THREE.BoxGeometry(0.13, 0.13, 0.13);
    const techNodes = [];
    const nodeCoords = [
      [-4.6, 1.8, -3.2],
      [4.8, 1.6, -3.5],
      [-5.2, -1.1, -1.8],
      [5.0, -1.2, -2.2],
      [-3.4, 2.6, -5.8],
      [3.6, 2.5, -5.6]
    ];
    nodeCoords.forEach((pos, idx) => {
      const holder = new THREE.Group();
      holder.position.set(pos[0], pos[1], pos[2]);
      holder.add(new THREE.Mesh(nodeOuterGeo, nodeMatWire), new THREE.Mesh(nodeCoreGeo, nodeMatCrimson));
      techEnvGroup.add(holder);
      techNodes.push({ holder, baseY: pos[1], phase: idx * 1.1 });
    });
    scene.add(techEnvGroup);

    // 4. Scene 6 3D Crimson Portal
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, 0.35, -7.2);

    const portalFrameGeo = new THREE.TorusGeometry(3.35, 0.16, 18, 72);
    const portalFrameMat = new THREE.MeshStandardMaterial({
      color: 0x17191e,
      roughness: 0.28,
      metalness: 0.85
    });
    const portalFrame = new THREE.Mesh(portalFrameGeo, portalFrameMat);

    const portalGlowGeo = new THREE.TorusGeometry(3.08, 0.06, 16, 72);
    const portalGlowMat = new THREE.MeshStandardMaterial({
      color: 0xdc263b,
      emissive: 0xdc263b,
      emissiveIntensity: 1.5,
      roughness: 0.2
    });
    const portalGlow = new THREE.Mesh(portalGlowGeo, portalGlowMat);

    const portalOuterRingGeo = new THREE.TorusGeometry(3.72, 0.025, 12, 72);
    const portalOuterRingMat = new THREE.MeshStandardMaterial({
      color: 0x555b64,
      emissive: 0xf5f7fa,
      emissiveIntensity: 0.24
    });
    const portalOuterRing = new THREE.Mesh(portalOuterRingGeo, portalOuterRingMat);

    portalGroup.add(portalFrame, portalGlow, portalOuterRing);
    scene.add(portalGroup);

    // 5. Floating Arctic White & Crimson Technical Particles
    const STAR_COUNT = 160;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i += 1) {
      starPos[i * 3] = (Math.random() - 0.5) * 26;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      starPos[i * 3 + 2] = -14 + Math.random() * 18;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf5f7fa,
      size: 0.065,
      transparent: true,
      opacity: 0.55
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const onResize = () => {
      const nw = canvasWrap.clientWidth || window.innerWidth;
      const nh = canvasWrap.clientHeight || window.innerHeight;
      if (!nw || !nh) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let camTargetZ = 8.6;
    let camTargetY = 0.4;
    let saTargetY = 0.85;
    let saTargetZ = 0;
    let saTargetScale = 1.0;

    return {
      isSoftwareGl,
      afterDraw(cb) {
        const gl = renderer.getContext();
        if (typeof gl.fenceSync !== 'function') {
          window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            window.setTimeout(cb, 80);
          }
        };
        window.setTimeout(poll, 5);
      },
      update(dt, elapsedSec, sceneIdx, exiting, mx, my) {
        if (exiting || sceneIdx === 6) {
          camTargetZ = -10.2;
          camTargetY = 0.35;
          saTargetY = 2.6;
          saTargetZ = 3.2;
          saTargetScale = 1.25;
          camera.fov = THREE.MathUtils.damp(camera.fov, 58, 4.2, dt);
          camera.updateProjectionMatrix();
          portalGlowMat.emissiveIntensity = THREE.MathUtils.damp(
            portalGlowMat.emissiveIntensity,
            4.2,
            5.0,
            dt
          );
          crimsonLight.intensity = THREE.MathUtils.damp(crimsonLight.intensity, 14.0, 5.0, dt);
        } else if (sceneIdx === 1) {
          camTargetZ = 8.4;
          camTargetY = 0.45;
          saTargetY = 1.05;
          saTargetZ = 0.1;
          saTargetScale = 1.0;
        } else if (sceneIdx === 2) {
          camTargetZ = 9.2;
          camTargetY = 0.35;
          saTargetY = 1.78;
          saTargetZ = -1.35;
          saTargetScale = 0.72;
        } else if (sceneIdx === 3) {
          camTargetZ = 9.0;
          camTargetY = 0.3;
          saTargetY = 1.92;
          saTargetZ = -1.85;
          saTargetScale = 0.65;
        } else if (sceneIdx === 4) {
          camTargetZ = 10.4;
          camTargetY = 0.4;
          saTargetY = 2.6;
          saTargetZ = -3.8;
          saTargetScale = 0.46;
        } else if (sceneIdx === 5) {
          camTargetZ = 9.2;
          camTargetY = 0.4;
          saTargetY = 2.5;
          saTargetZ = -3.4;
          saTargetScale = 0.52;
          crimsonLight.intensity = THREE.MathUtils.damp(crimsonLight.intensity, 10.5, 4.0, dt);
        }

        const camEase = exiting || sceneIdx === 6 ? 3.8 : 2.9;
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camTargetZ, camEase, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camTargetY - my * 0.42, 3.2, dt);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, mx * 0.72, 3.2, dt);
        camera.lookAt(0, 0.35, -7.2);

        saRig.group.position.y = THREE.MathUtils.damp(
          saRig.group.position.y,
          saTargetY + Math.sin(elapsedSec * 1.4) * 0.07,
          3.4,
          dt
        );
        saRig.group.position.z = THREE.MathUtils.damp(saRig.group.position.z, saTargetZ, 3.4, dt);
        const sNow = THREE.MathUtils.damp(saRig.group.scale.x, saTargetScale, 3.4, dt);
        saRig.group.scale.setScalar(sNow);
        saRig.group.rotation.y = THREE.MathUtils.damp(
          saRig.group.rotation.y,
          mx * 0.28 + Math.sin(elapsedSec * 0.75) * 0.11,
          3.5,
          dt
        );
        saRig.group.rotation.x = THREE.MathUtils.damp(saRig.group.rotation.x, -my * 0.14, 3.5, dt);

        hud3dGroup.position.copy(saRig.group.position);
        hud3dGroup.position.z -= 0.32;
        hud3dGroup.scale.setScalar(sNow);
        hudArcA.rotation.z = elapsedSec * 0.75;
        hudArcB.rotation.z = Math.PI + elapsedSec * 0.75;
        hudOuterRing.rotation.z = -elapsedSec * 0.32;

        portalGroup.rotation.z = elapsedSec * 0.28;
        portalOuterRing.rotation.z = -elapsedSec * 0.45;
        stars.rotation.z = elapsedSec * 0.025;

        for (let i = 0; i < techNodes.length; i += 1) {
          const n = techNodes[i];
          n.holder.position.y = n.baseY + Math.sin(elapsedSec * 1.2 + n.phase) * 0.16;
          n.holder.rotation.y = elapsedSec * 0.55 + n.phase;
          n.holder.rotation.x = elapsedSec * 0.32;
        }

        renderer.render(scene, camera);
      },
      dispose() {
        window.removeEventListener('resize', onResize);
        saRig.dispose();
        hudOuterGeo.dispose();
        hudOuterMat.dispose();
        hudArcGeo.dispose();
        hudArcMat.dispose();
        nodeOuterGeo.dispose();
        nodeCoreGeo.dispose();
        floorGrid.geometry.dispose();
        nodeMatWire.dispose();
        nodeMatCrimson.dispose();
        portalFrameGeo.dispose();
        portalFrameMat.dispose();
        portalGlowGeo.dispose();
        portalGlowMat.dispose();
        portalOuterRingGeo.dispose();
        portalOuterRingMat.dispose();
        starGeo.dispose();
        starMat.dispose();
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
      }
    };
  }

  const scene3d = initThreeScene();

  /* ===== STAGE PROGRESSION & INTERACTIVE CONSTELLATION SYNC ===== */
  const applyScene = (sceneNumber) => {
    currentScene = sceneNumber;
    loaderEl.setAttribute('data-scene', String(sceneNumber));
    scenePips.forEach((pip) => {
      const pipNum = Number.parseInt(pip.dataset.gotoScene || '0', 10);
      pip.classList.toggle('is-active', pipNum === sceneNumber);
      pip.setAttribute('aria-pressed', String(pipNum === sceneNumber));
    });
    if (statusTextEl && STAGE_STATUS[sceneNumber]) {
      statusTextEl.textContent = STAGE_STATUS[sceneNumber];
    }

    if (constellationEyebrowEl) {
      constellationEyebrowEl.innerHTML =
        sceneNumber === 5
          ? 'Stage 05 &middot; Identity Synchronization'
          : 'Stage 04 &middot; Professional Identity Scan';
    }

    if (sceneNumber === 5) {
      unlockedCount = IDENTITIES.length;
      selectIdentityNode(activeNodeIdx, true);
    } else if (sceneNumber === 4 && !autoPlay) {
      unlockedCount = IDENTITIES.length;
      selectIdentityNode(activeNodeIdx, true);
    }
  };

  let scene4Start = 0;
  let lastAutoNodeStep = -1;
  const updateConstellationProgress = (now) => {
    if (currentScene !== 4) return;
    if (!scene4Start) scene4Start = now;
    const localMs = now - scene4Start;
    const step = Math.min(IDENTITIES.length - 1, Math.floor(localMs / 375));
    if (step !== lastAutoNodeStep) {
      lastAutoNodeStep = step;
      unlockedCount = Math.max(unlockedCount, step + 1);
      if (!userPinnedNode) {
        selectIdentityNode(step, true);
      } else {
        selectIdentityNode(activeNodeIdx, false);
      }
    }
  };

  const onPointerMove = (e) => {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    mxTarget = (e.clientX / w - 0.5) * 2;
    myTarget = (e.clientY / h - 0.5) * 2;
    cxTarget = e.clientX;
    cyTarget = e.clientY;
    if (!pointerActivated) {
      pointerActivated = true;
      cxCurrent = e.clientX;
      cyCurrent = e.clientY;
      loaderEl.classList.add('has-pointer');
    }
  };

  const finishDone = () => {
    if (isDone) return;
    isDone = true;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('keydown', onKeyDown);
    if (scene3d) {
      scene3d.dispose();
    }
    loaderEl.hidden = true;
    loaderEl.classList.add('is-done');
    loaderEl.setAttribute('aria-hidden', 'true');
    try {
      window.sessionStorage.setItem('sa_kt_seen', '1');
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent('sa:loader-complete'));
  };

  const triggerPortalExit = () => {
    if (isExiting || isDone) return;
    isExiting = true;
    applyScene(6);
    targetProgress = 1;
    visualProgress = 1;
    if (progressFill) progressFill.style.transform = 'scaleX(1)';
    if (progressPctEl) progressPctEl.textContent = '100%';
    if (readyPctEl) readyPctEl.textContent = '100%';
    try {
      window.sessionStorage.setItem('sa_kt_seen', '1');
    } catch {
      // Ignore storage errors
    }

    const portalDelay = reducedMotion ? 40 : 680;
    window.setTimeout(() => {
      if (isDone) return;
      loaderEl.classList.add('is-exiting');
      loaderEl.addEventListener(
        'transitionend',
        (e) => {
          if (e.target === loaderEl && e.propertyName === 'opacity') {
            finishDone();
          }
        },
        { once: true }
      );
      window.setTimeout(finishDone, reducedMotion ? 300 : 720);
    }, portalDelay);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      triggerPortalExit();
    } else if ((currentScene === 4 || currentScene === 5) && (e.key === 'ArrowRight' || e.key === 'ArrowDown')) {
      e.preventDefault();
      userPinnedNode = true;
      unlockedCount = IDENTITIES.length;
      selectIdentityNode((activeNodeIdx + 1) % IDENTITIES.length, true);
    } else if ((currentScene === 4 || currentScene === 5) && (e.key === 'ArrowLeft' || e.key === 'ArrowUp')) {
      e.preventDefault();
      userPinnedNode = true;
      unlockedCount = IDENTITIES.length;
      selectIdentityNode((activeNodeIdx - 1 + IDENTITIES.length) % IDENTITIES.length, true);
    }
  };

  if (finePointer) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
  }
  window.addEventListener('keydown', onKeyDown);

  if (skipBtn) {
    skipBtn.addEventListener('click', triggerPortalExit);
  }

  scenePips.forEach((pip) => {
    pip.addEventListener('click', () => {
      const target = Number.parseInt(pip.dataset.gotoScene || '1', 10);
      autoPlay = false;
      if (target === 4 || target === 5) {
        unlockedCount = IDENTITIES.length;
        selectIdentityNode(activeNodeIdx, true);
      }
      applyScene(target);
    });
  });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      htmlEl.classList.add('kt-skip');
      finishDone();
    }
  });

  // Under reduced motion, present the full identity constellation statically & cleanly
  if (reducedMotion) {
    unlockedCount = IDENTITIES.length;
    selectIdentityNode(0, false);
    applyScene(4);
    if (progressFill) progressFill.style.transform = 'scaleX(1)';
    if (progressPctEl) progressPctEl.textContent = '100%';
    window.setTimeout(() => {
      if (!isExiting && !isDone) {
        triggerPortalExit();
      }
    }, 2000);
    return;
  }

  selectIdentityNode(0, false);
  applyScene(1);

  let lastNow = performance.now();
  const scheduleNextFrame = () => {
    if (isDone) return;
    if (scene3d && scene3d.isSoftwareGl) {
      scene3d.afterDraw(() => {
        if (!isDone) tick(performance.now());
      });
    } else {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const tick = (now) => {
    if (isDone) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    const elapsedMs = now - startTime;
    const elapsedSec = elapsedMs * 0.001;

    visualProgress += (targetProgress - visualProgress) * 0.14;
    const clampedProg = Math.min(1, Math.max(0.14, visualProgress));
    const pctInt = Math.round(clampedProg * 100);
    if (progressFill) {
      progressFill.style.transform = `scaleX(${clampedProg.toFixed(4)})`;
    }
    if (progressPctEl && !isExiting) {
      progressPctEl.textContent = `${pctInt}%`;
    }

    if (autoPlay && !isExiting) {
      let desiredScene = 1;
      for (let i = 0; i < SCENE_THRESHOLDS.length; i += 1) {
        if (elapsedMs >= SCENE_THRESHOLDS[i].at) {
          desiredScene = SCENE_THRESHOLDS[i].scene;
        }
      }
      if (desiredScene !== currentScene) {
        if (desiredScene === 6) {
          if (targetProgress >= 0.99 || elapsedMs > 10200) {
            triggerPortalExit();
          }
        } else {
          if (desiredScene === 4) {
            scene4Start = now;
            lastAutoNodeStep = -1;
          }
          applyScene(desiredScene);
        }
      }
      updateConstellationProgress(now);
    }

    if (finePointer && !isExiting) {
      mxCurrent += (mxTarget - mxCurrent) * 0.1;
      myCurrent += (myTarget - myCurrent) * 0.1;
      cxCurrent += (cxTarget - cxCurrent) * 0.22;
      cyCurrent += (cyTarget - cyCurrent) * 0.22;

      loaderEl.style.setProperty('--kt-mx', mxCurrent.toFixed(4));
      loaderEl.style.setProperty('--kt-my', myCurrent.toFixed(4));
      loaderEl.style.setProperty('--kt-cx', `${cxCurrent.toFixed(1)}px`);
      loaderEl.style.setProperty('--kt-cy', `${cyCurrent.toFixed(1)}px`);
      loaderEl.style.setProperty('--kt-tilt-x', mxCurrent.toFixed(4));
      loaderEl.style.setProperty('--kt-tilt-y', myCurrent.toFixed(4));
    }

    if ((currentScene === 4 || currentScene === 5) && window.innerWidth > 760) {
      for (let i = 0; i < nodeButtons.length; i += 1) {
        const phase = elapsedSec * 1.15 + i * 0.785;
        const ox = Math.cos(phase) * 3.5;
        const oy = Math.sin(phase) * 3.5;
        nodeButtons[i].style.setProperty('--ox', `${ox.toFixed(2)}px`);
        nodeButtons[i].style.setProperty('--oy', `${oy.toFixed(2)}px`);
      }
    }

    if (scene3d) {
      scene3d.update(dt, elapsedSec, currentScene, isExiting, mxCurrent, myCurrent);
    }

    scheduleNextFrame();
  };

  rafId = window.requestAnimationFrame(tick);
})();
