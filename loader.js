import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// 3D Cinematic Identity & Kinetic Typography Loader
// Introduces Sarthak Ambulkar (B.Tech CSE · PVPIT Pune) across 6 choreographed scenes
// culminating in a fly-through of the 3D Crimson Portal into the existing portfolio.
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
  const statusTextEl = loaderEl.querySelector('.kt-status-text');
  const skipBtn = document.getElementById('ktSkipBtn');
  const scenePips = [...loaderEl.querySelectorAll('.kt-scene-pip')];
  const mindsetWords = [...loaderEl.querySelectorAll('.kt-mindset-word')];

  const SCENE_STATUS = {
    1: '01 · IDENTITY INITIALIZED',
    2: '02 · ACADEMIC ENVIRONMENT — PVPIT PUNE',
    3: '03 · ENGINEERING MINDSET',
    4: '04 · TECHNICAL UNIVERSE',
    5: '05 · THINK. BUILD. INNOVATE.',
    6: 'ENTERING PORTFOLIO'
  };

  let targetProgress = document.readyState === 'loading' ? 0.25 : 0.45;
  let visualProgress = 0.14;
  let currentScene = 1;
  let autoPlay = !reducedMotion;
  let isExiting = false;
  let isDone = false;
  let rafId = 0;

  // Interactive pointer state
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

  // Scene schedule in ms (auto-sequence runs cleanly ~8.2s, or user can jump/enter anytime)
  const SCENE_THRESHOLDS = [
    { scene: 1, at: 0 },
    { scene: 2, at: 1450 },
    { scene: 3, at: 2850 },
    { scene: 4, at: 4450 },
    { scene: 5, at: 6750 },
    { scene: 6, at: 8200 }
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

  /* ===== THREE.JS 3D METALLIC "SA", ACADEMIC ENVIRONMENT & CRIMSON PORTAL ===== */
  function createExtrudedSA() {
    const group = new THREE.Group();

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xe9eef5,
      roughness: 0.16,
      metalness: 0.9,
      clearcoat: 0.7,
      clearcoatRoughness: 0.14
    });

    const bevelSideMat = new THREE.MeshStandardMaterial({
      color: 0x555b64,
      roughness: 0.34,
      metalness: 0.8
    });

    const crimsonAccentMat = new THREE.MeshStandardMaterial({
      color: 0xdc263b,
      emissive: 0xdc263b,
      emissiveIntensity: 1.15,
      roughness: 0.22,
      metalness: 0.45
    });

    // Architectural futuristic "S" shape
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

    // Architectural futuristic "A" shape with crisp inner triangular void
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

    // Glowing Crimson Red crossbar inlay inside "A"
    const aCrossbar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.54), crimsonAccentMat);
    aCrossbar.position.set(1.02, -0.26, 0.02);

    // Subtle crimson base horizon bar linking SA
    const underBar = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.045, 0.12), crimsonAccentMat);
    underBar.position.set(0, -1.46, 0.12);

    group.add(sMesh, aMesh, aCrossbar, underBar);

    return {
      group,
      sMesh,
      aMesh,
      aCrossbar,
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
    scene.environmentIntensity = 0.82;

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);
    camera.position.set(0, 0.4, 8.6);

    // 3-Point Studio + Crimson Rim Lighting
    const hemi = new THREE.HemisphereLight(0xf5f7fa, 0x17191e, 0.58);
    const keyLight = new THREE.DirectionalLight(0xfff4ef, 2.2);
    keyLight.position.set(6, 9, 10);
    const steelRim = new THREE.DirectionalLight(0x9fb0c7, 1.1);
    steelRim.position.set(-8, 4, -6);
    const crimsonLight = new THREE.PointLight(0xdc263b, 6.5, 22, 1.5);
    crimsonLight.position.set(0, -0.5, -2.5);
    scene.add(hemi, keyLight, steelRim, crimsonLight);

    // 1. Metallic SA Initials
    const saRig = createExtrudedSA();
    saRig.group.position.set(0, 0.85, 0);
    scene.add(saRig.group);

    // 2. Scene 2 Academic Technology Environment (Architectural floor grid + orbiting nodes)
    const techEnvGroup = new THREE.Group();
    const floorGrid = new THREE.GridHelper(36, 36, 0xdc263b, 0x2b303a);
    floorGrid.position.set(0, -2.6, -2);
    if (Array.isArray(floorGrid.material)) {
      floorGrid.material.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.34;
      });
    } else {
      floorGrid.material.transparent = true;
      floorGrid.material.opacity = 0.34;
    }
    techEnvGroup.add(floorGrid);

    const nodeMatWire = new THREE.MeshStandardMaterial({
      color: 0x555b64,
      emissive: 0x555b64,
      emissiveIntensity: 0.25,
      wireframe: true
    });
    const nodeMatCrimson = new THREE.MeshStandardMaterial({
      color: 0xdc263b,
      emissive: 0xdc263b,
      emissiveIntensity: 0.9,
      roughness: 0.25
    });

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
      const outer = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), nodeMatWire);
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), nodeMatCrimson);
      holder.add(outer, core);
      techEnvGroup.add(holder);
      techNodes.push({ holder, baseY: pos[1], phase: idx * 1.1 });
    });
    scene.add(techEnvGroup);

    // 3. Scene 6 3D Crimson Portal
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
      emissiveIntensity: 0.22
    });
    const portalOuterRing = new THREE.Mesh(portalOuterRingGeo, portalOuterRingMat);

    portalGroup.add(portalFrame, portalGlow, portalOuterRing);
    scene.add(portalGroup);

    // Subtle cosmic / digital dust starfield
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

    // Camera targets per scene
    let camTargetZ = 8.6;
    let camTargetY = 0.4;
    let saTargetY = 0.85;
    let saTargetZ = 0;
    let saTargetScale = 1.0;

    return {
      update(dt, elapsedSec, sceneIdx, exiting, mx, my) {
        if (exiting || sceneIdx === 6) {
          // Scene 6: Surge smoothly into & through the 3D Crimson Portal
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
          camTargetZ = 9.4;
          camTargetY = 0.25;
          saTargetY = 1.75;
          saTargetZ = -1.6;
          saTargetScale = 0.72;
        } else if (sceneIdx === 3) {
          camTargetZ = 8.6;
          camTargetY = 0.5;
          saTargetY = 2.05;
          saTargetZ = -2.2;
          saTargetScale = 0.62;
        } else if (sceneIdx === 4) {
          camTargetZ = 9.6;
          camTargetY = 0.45;
          saTargetY = 2.55;
          saTargetZ = -3.4;
          saTargetScale = 0.56;
        } else if (sceneIdx === 5) {
          camTargetZ = 6.2;
          camTargetY = 0.4;
          saTargetY = 2.15;
          saTargetZ = -2.8;
          saTargetScale = 0.64;
        }

        const camEase = exiting || sceneIdx === 6 ? 3.8 : 2.8;
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camTargetZ, camEase, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camTargetY - my * 0.45, 3.2, dt);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, mx * 0.75, 3.2, dt);
        camera.lookAt(0, 0.35, -7.2);

        saRig.group.position.y = THREE.MathUtils.damp(
          saRig.group.position.y,
          saTargetY + Math.sin(elapsedSec * 1.4) * 0.08,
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

  /* ===== SCENE PROGRESSION & KINETIC MINDSET HIGHLIGHT ===== */
  const applyScene = (sceneNumber) => {
    currentScene = sceneNumber;
    loaderEl.setAttribute('data-scene', String(sceneNumber));
    scenePips.forEach((pip) => {
      const pipNum = Number.parseInt(pip.dataset.gotoScene || '0', 10);
      pip.classList.toggle('is-active', pipNum === sceneNumber);
      pip.setAttribute('aria-pressed', String(pipNum === sceneNumber));
    });
    if (statusTextEl && SCENE_STATUS[sceneNumber]) {
      statusTextEl.textContent = SCENE_STATUS[sceneNumber];
    }
  };

  let scene3Start = 0;
  const updateMindsetStep = (now) => {
    if (currentScene !== 3 || !mindsetWords.length) return;
    if (!scene3Start) scene3Start = now;
    const localMs = now - scene3Start;
    const activeWordIdx = Math.min(3, Math.floor(localMs / 360));
    mindsetWords.forEach((word, i) => {
      word.classList.toggle('is-lit', i <= activeWordIdx);
      word.classList.toggle('is-active', i === activeWordIdx);
    });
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
    if (progressFill) {
      progressFill.style.transform = 'scaleX(1)';
    }
    try {
      window.sessionStorage.setItem('sa_kt_seen', '1');
    } catch {
      // Ignore storage errors
    }

    // Brief portal surge before crossfading out
    const portalDelay = reducedMotion ? 40 : 280;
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
      window.setTimeout(finishDone, reducedMotion ? 300 : 700);
    }, portalDelay);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      triggerPortalExit();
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
      autoPlay = false; // Allow user to read at their own pace once they manually click a scene
      if (target === 3) {
        scene3Start = performance.now();
        mindsetWords.forEach((w, idx) => {
          w.classList.add('is-lit');
          w.classList.toggle('is-active', idx === 0);
        });
      }
      applyScene(target);
    });
  });

  // Never block browser Back/Forward bfcache restores
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      htmlEl.classList.add('kt-skip');
      finishDone();
    }
  });

  // Under reduced motion, show static Scene 4 summary briefly then fade cleanly (or Enter immediately)
  if (reducedMotion) {
    applyScene(4);
    if (progressFill) progressFill.style.transform = 'scaleX(1)';
    window.setTimeout(() => {
      if (!isExiting && !isDone) {
        triggerPortalExit();
      }
    }, 1800);
    return;
  }

  let lastNow = performance.now();
  const tick = (now) => {
    if (isDone) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    const elapsedMs = now - startTime;
    const elapsedSec = elapsedMs * 0.001;

    visualProgress += (targetProgress - visualProgress) * 0.14;
    if (progressFill) {
      progressFill.style.transform = `scaleX(${Math.min(1, Math.max(0.14, visualProgress)).toFixed(4)})`;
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
          if (targetProgress >= 0.99 || elapsedMs > 9600) {
            triggerPortalExit();
          }
        } else {
          if (desiredScene === 3) scene3Start = now;
          applyScene(desiredScene);
        }
      }
      updateMindsetStep(now);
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
    }

    if (scene3d) {
      scene3d.update(dt, elapsedSec, currentScene, isExiting, mxCurrent, myCurrent);
    }

    if (!isDone) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  applyScene(1);
  rafId = window.requestAnimationFrame(tick);
})();
