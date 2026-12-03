import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

(() => {
  const mount = document.getElementById('skillConstellation');
  if (!mount) return;

  const esc = (str) =>
    String(str ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobileViewport = () => window.innerWidth <= 768;

  // Distinct Category Colour System preserving the portfolio dark obsidian theme
  const THEME_COLOR_HEX = {
    programming: '#3987FF', // Electric Blue
    web: '#20D6D2',         // Cyan
    cs: '#A879FF',          // Violet
    ai: '#FFC857',          // Golden Yellow
    cyber: '#DC263B',       // Crimson Red
    design: '#FF75B5'       // Pink
  };

  const DEFAULT_UNIVERSE_FX = {
    starsEnabled: true,
    orbitalRingsEnabled: true,
    bloomEnabled: true,
    connectionsEnabled: true,
    radarGridEnabled: true,
    particleBurstsEnabled: true,
    autoRotate: true,
    orbitSpeed: 1.0
  };

  const SYNERGY_PAIRS = [
    ['Python', 'Artificial Intelligence'],
    ['Python', 'Machine Learning'],
    ['Python', 'Prompt Engineering'],
    ['JavaScript', 'UI/UX Design'],
    ['JavaScript', 'Creative Development'],
    ['HTML', 'Responsive Design'],
    ['CSS', 'UI/UX Design'],
    ['Computer Networks', 'Cybersecurity Fundamentals'],
    ['Computer Networks', 'Network Security Concepts'],
    ['Cybersecurity Fundamentals', 'Ethical Hacking Learning'],
    ['C++', 'Data Structures & Algorithms'],
    ['Prompt Engineering', 'Vibe Coding'],
    ['Generative AI Exploration', 'Vibe Coding']
  ];

  const FALLBACK_DESC = {
    C: 'Procedural programming fundamentals, pointers, and memory concepts.',
    'C++': 'Object-oriented programming and competitive DSA problem solving.',
    Python: 'Scripting, automation, and AI/ML exploration workflows.',
    Java: 'Strongly typed object-oriented software architecture and fundamentals.',
    JavaScript: 'Interactive DOM engineering, ES modules, and WebGL visuals.',
    HTML: 'Semantic markup and accessible web document structure.',
    CSS: 'Responsive grid/flexbox layouts, tokens, and editorial styling.',
    'Responsive Design': 'Fluid layouts adapting cleanly across desktop, tablet, and mobile.',
    'Frontend Development': 'Component architecture, fluid UI transitions, and browser craft.',
    'Data Structures & Algorithms': 'Algorithmic thinking, trees, graphs, and complexity analysis.',
    'Operating Systems': 'Processes, CPU scheduling, memory management, and concurrency.',
    'Computer Networks': 'Protocols, routing, layered architecture, and security foundations.',
    'Artificial Intelligence': 'Exploring intelligent systems, reasoning workflows, and applied AI.',
    'Machine Learning': 'Exploring data patterns, model concepts, and Python ML pipelines.',
    'Prompt Engineering': 'Designing structured, reliable AI prompt systems.',
    'Generative AI Exploration': 'Experimenting with modern generative tooling and rapid ideation.',
    'Cybersecurity Fundamentals': 'Exploring threat awareness and defensive security basics.',
    'Ethical Hacking Learning': 'Learning ethical security testing and reconnaissance responsibly.',
    'Network Security Concepts': 'Understanding firewalls, encryption basics, and network defense.',
    'UI/UX Design': 'User-centered interface design, visual hierarchy, and clarity.',
    'Creative Development': 'Interactive canvas, 3D WebGL, and tactile digital experiences.',
    'Vibe Coding': 'Rapid AI-assisted software prototyping pairing taste with iteration.'
  };

  const ICON_SVG_PATHS = {
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
    coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>',
    palette: '<circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6Z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    'git-branch': '<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/>',
    network: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5V12M12 12L6.5 16.8M12 12L17.5 16.8"/>',
    brain: '<path d="M9.5 3A3.5 3.5 0 0 0 6 6.5v11A3.5 3.5 0 0 0 9.5 21H12V3H9.5Z"/><path d="M14.5 3A3.5 3.5 0 0 1 18 6.5v11A3.5 3.5 0 0 1 14.5 21H12V3h2.5Z"/>',
    wand: '<path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8L19 13M17.8 6.2L19 5M3 21l9-9M12.2 6.2L11 5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    figma: '<path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z"/><path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z"/><path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z"/><path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z"/><path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    sparkles: '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    braces: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>'
  };

  function getSvgMarkup(iconName, size = 20) {
    const inner = ICON_SVG_PATHS[iconName] || ICON_SVG_PATHS.code;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  }

  function inferThemeFromCategory(cat, idx) {
    if (cat.galaxy_theme && THEME_COLOR_HEX[cat.galaxy_theme]) return cat.galaxy_theme;
    const s = `${cat.slug || ''} ${cat.name || ''}`.toLowerCase();
    if (s.includes('web') || s.includes('front')) return 'web';
    if (s.includes('computer') || s.includes('core') || s.includes('cs')) return 'cs';
    if (s.includes('ai') || s.includes('ml') || s.includes('emerg')) return 'ai';
    if (s.includes('cyber') || s.includes('security') || s.includes('hack')) return 'cyber';
    if (s.includes('design') || s.includes('ui') || s.includes('creative')) return 'design';
    if (s.includes('prog') || s.includes('lang')) return 'programming';
    const order = ['programming', 'web', 'cs', 'ai', 'cyber', 'design'];
    return order[idx % order.length];
  }

  function resolveCategoryColor(cat, idx = 0) {
    const theme = inferThemeFromCategory(cat, idx);
    const paletteFallback = THEME_COLOR_HEX[theme] || '#3987FF';
    const raw = String(cat.accent_hex || '').trim().toUpperCase();
    // Upgrade legacy monochrome defaults to the 6-category constellation color palette automatically
    if (
      !raw ||
      raw === '#F5F7FA' ||
      raw === '#9AA2AE' ||
      raw === '#CBD2DC' ||
      raw === '#FF4D5E' ||
      (theme === 'programming' && raw === '#DC263B')
    ) {
      return paletteFallback;
    }
    return /^#[0-9A-F]{3,8}$/i.test(raw) ? raw : paletteFallback;
  }

  function readDomInitialData() {
    const categories = [];
    const skills = [];
    let catIdx = 1;
    let skillIdx = 1;

    document.querySelectorAll('#skills .skills-grid .skill-category').forEach((card, idx) => {
      const catId = catIdx++;
      const name = card.querySelector('.skill-category__title')?.textContent?.trim() || `Galaxy ${catId}`;
      const subtitle = card.querySelector('.skill-category__sub')?.textContent?.trim() || '';
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const theme = inferThemeFromCategory({ slug, name }, idx);
      const defaultIcons = { programming: 'code', web: 'globe', cs: 'cpu', ai: 'brain', cyber: 'shield', design: 'palette' };
      categories.push({
        id: catId,
        slug,
        name,
        subtitle,
        icon_name: defaultIcons[theme] || 'code',
        galaxy_theme: theme,
        accent_hex: THEME_COLOR_HEX[theme] || '#3987FF',
        orbit_radius: 13.8,
        orbit_angle: (idx * 60) % 360,
        connections: []
      });

      card.querySelectorAll('.skill-item').forEach((item, sOrder) => {
        const left = item.querySelector('.skill-item__left');
        const label = (left ? left.textContent : item.textContent || '').replace(/\s+/g, ' ').trim();
        if (!label) return;
        const level = item.dataset.level === 'learning' ? 'learning' : 'core';
        skills.push({
          id: `dom-${skillIdx++}`,
          category_id: catId,
          name: label,
          level,
          learning_status: level === 'learning' ? 'Learning' : 'Practicing',
          description: item.getAttribute('title') || FALLBACK_DESC[label] || `${name} skill`,
          icon_name: defaultIcons[theme] || 'code',
          icon_url: '',
          planet_size: 1.05,
          orbit_radius: 3.1 + (sOrder % 2) * 0.7,
          orbit_angle: sOrder * 72,
          glow_intensity: 1.1,
          relatedSkills: [],
          projectExamples: []
        });
      });
    });

    const projects = [];
    document.querySelectorAll('#projects .project-card').forEach((card) => {
      const btn = card.querySelector('[data-cms-project], [data-project]');
      const slug =
        card.getAttribute('data-slug') ||
        btn?.getAttribute('data-cms-project') ||
        btn?.getAttribute('data-project') ||
        '';
      const title = card.querySelector('.project-card__title')?.textContent?.trim() || '';
      if (slug && title) projects.push({ slug, title });
    });

    return { categories, skills, projects };
  }

  let dataState = readDomInitialData();
  let universeFx = { ...DEFAULT_UNIVERSE_FX };
  let activeMode = isMobileViewport() ? 'diagram' : 'overview'; // 'overview' | 'galaxy' | 'diagram'
  let activeFilter = 'all';
  let focusedCategoryId = null;
  let selectedSkillId = null;
  let hoveredSkillId = null;
  let motionEnabled = !prefersReducedMotion;
  let wheelZoomEnabled = false;
  let isInView = false;
  let webglAvailable = true;

  function detectSoftwareWebGL(gl) {
    if (!gl) return true;
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rendererName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      return /swiftshader|llvmpipe|softpipe|software|mesa|basic render/i.test(rendererName);
    } catch {
      return false;
    }
  }

  function createGlowSpriteTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.26, 'rgba(255, 255, 255, 0.78)');
    grad.addColorStop(0.62, 'rgba(255, 255, 255, 0.24)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createSACoreTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 122);
    g.addColorStop(0, 'rgba(220, 38, 59, 0.94)');
    g.addColorStop(0.56, 'rgba(23, 25, 30, 0.96)');
    g.addColorStop(0.88, 'rgba(8, 9, 12, 0.95)');
    g.addColorStop(1, 'rgba(220, 38, 59, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#dc263b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(128, 128, 98, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(245, 247, 250, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(128, 128, 86, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#edf1f7';
    ctx.font = '700 84px "Oswald", "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#dc263b';
    ctx.shadowBlur = 14;
    ctx.fillText('SA', 128, 132);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createSkillIconBadgeTexture(iconName, iconUrl, accentHex, maxAniso) {
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 160;
    const ctx = c.getContext('2d');

    const drawFrame = (img = null) => {
      ctx.clearRect(0, 0, 160, 160);
      ctx.save();
      ctx.beginPath();
      ctx.arc(80, 80, 62, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(13, 16, 22, 0.95)';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = accentHex || '#3987FF';
      ctx.stroke();
      ctx.restore();

      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(80, 80, 48, 0, Math.PI * 2);
        ctx.clip();
        const scale = Math.min(82 / img.width, 82 / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, 80 - w / 2, 80 - h / 2, w, h);
        ctx.restore();
      } else {
        const inner = ICON_SVG_PATHS[iconName] || ICON_SVG_PATHS.code;
        const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" viewBox="0 0 24 24" fill="none" stroke="#EDF1F7" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
        const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
        const svgImg = new Image();
        svgImg.onload = () => {
          ctx.drawImage(svgImg, 38, 38, 84, 84);
          tex.needsUpdate = true;
        };
        svgImg.src = svgUrl;
      }
    };

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, maxAniso || 1);
    drawFrame(null);

    if (iconUrl && typeof iconUrl === 'string' && iconUrl.trim()) {
      const customImg = new Image();
      customImg.crossOrigin = 'anonymous';
      customImg.onload = () => {
        drawFrame(customImg);
        tex.needsUpdate = true;
      };
      customImg.src = iconUrl.trim();
    }

    return tex;
  }

  // Crisp, non-bloomed text sprite with strong dark plate & category-coloured outline
  function createTextLabelTexture(label, sub, accentHex, isHub, maxAniso) {
    const c = document.createElement('canvas');
    c.width = isHub ? 580 : 480;
    c.height = isHub ? 124 : 92;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);

    const fontMain = isHub
      ? '700 31px "Oswald", "Plus Jakarta Sans", sans-serif'
      : '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.font = fontMain;
    const displayLabel = isHub ? label.toUpperCase() : label;
    const textW = Math.min(c.width - 40, ctx.measureText(displayLabel).width + 48);
    const boxW = Math.max(isHub ? 240 : 148, textW);
    const boxH = isHub ? 82 : 54;
    const x = (c.width - boxW) / 2;
    const y = (c.height - boxH) / 2;
    const r = isHub ? 14 : 11;

    ctx.fillStyle = isHub ? 'rgba(13, 16, 22, 0.96)' : 'rgba(17, 20, 27, 0.94)';
    ctx.strokeStyle = accentHex || '#3987FF';
    ctx.lineWidth = isHub ? 3 : 2;

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + boxW - r, y);
    ctx.quadraticCurveTo(x + boxW, y, x + boxW, y + r);
    ctx.lineTo(x + boxW, y + boxH - r);
    ctx.quadraticCurveTo(x + boxW, y + boxH, x + boxW - r, y + boxH);
    ctx.lineTo(x + r, y + boxH);
    ctx.quadraticCurveTo(x, y + boxH, x, y + boxH - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Slightly damped Arctic White (#EAEEF5) keeps typography 100% crisp under UnrealBloomPass threshold
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (isHub && sub) {
      ctx.fillStyle = accentHex || '#3987FF';
      ctx.font = fontMain;
      ctx.fillText(displayLabel, c.width / 2, c.height / 2 - 13, boxW - 24);
      ctx.fillStyle = '#dce2ec';
      ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(sub, c.width / 2, c.height / 2 + 18, boxW - 24);
    } else {
      ctx.fillStyle = '#eaedf4';
      ctx.font = fontMain;
      ctx.fillText(displayLabel, c.width / 2, c.height / 2 + 1, boxW - 24);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, maxAniso || 1);
    return tex;
  }

  // Distinct 3D Object per Category Galaxy with Bright Coloured Node Outline Ring
  function createSkillObject3D(theme, accentHex, skillScale, glowMult, softwareMode) {
    const root = new THREE.Group();
    const accent = new THREE.Color(accentHex || '#3987FF');

    // Outer luminous category-coloured node outline ring
    const outlineMat = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 1.35 * glowMult,
      roughness: 0.2,
      metalness: 0.4
    });
    const outlineRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.032, 10, 48), outlineMat);
    outlineRing.rotation.x = Math.PI * 0.45;
    root.add(outlineRing);

    if (theme === 'web') {
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xe6f9fa,
        emissive: accent,
        emissiveIntensity: 0.28 * glowMult,
        roughness: 0.1,
        metalness: 0.08,
        transmission: softwareMode ? 0 : 0.65,
        transparent: softwareMode,
        opacity: softwareMode ? 0.55 : 1,
        ior: 1.45,
        clearcoat: 1.0
      });
      const outer = new THREE.Mesh(new THREE.SphereGeometry(0.58, 26, 22), glassMat);
      const coreMat = new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 1.15 * glowMult,
        wireframe: true
      });
      const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), coreMat);
      root.add(outer, inner);
      root.userData.spinTarget = inner;
      root.userData.mainMat = glassMat;
      root.userData.accentMat = coreMat;
    } else if (theme === 'cs') {
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x222634,
        emissive: accent,
        emissiveIntensity: 0.52 * glowMult,
        metalness: 0.72,
        roughness: 0.26,
        flatShading: true
      });
      const poly = new THREE.Mesh(new THREE.OctahedronGeometry(0.54, 0), coreMat);
      const edgeMat = new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.9 });
      const cage = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.7, 0)), edgeMat);
      root.add(poly, cage);
      root.userData.spinTarget = cage;
      root.userData.mainMat = coreMat;
      root.userData.edgeMat = edgeMat;
    } else if (theme === 'ai') {
      const knotMat = new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 1.2 * glowMult,
        metalness: 0.45,
        roughness: 0.22
      });
      const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.32, 0.1, 48, 10), knotMat);
      const shellMat = new THREE.MeshPhysicalMaterial({
        color: 0x17191e,
        emissive: accent,
        emissiveIntensity: 0.2 * glowMult,
        roughness: 0.16,
        transparent: true,
        opacity: 0.38,
        clearcoat: 1
      });
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.6, 22, 18), shellMat);
      root.add(shell, knot);
      root.userData.spinTarget = knot;
      root.userData.mainMat = knotMat;
    } else if (theme === 'cyber') {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.64);
      shape.lineTo(0.5, 0.34);
      shape.lineTo(0.42, -0.24);
      shape.lineTo(0, -0.64);
      shape.lineTo(-0.42, -0.24);
      shape.lineTo(-0.5, 0.34);
      shape.closePath();

      const shieldGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.035,
        bevelSegments: 2
      });
      shieldGeo.center();

      const armorMat = new THREE.MeshStandardMaterial({
        color: 0x1c2028,
        emissive: accent,
        emissiveIntensity: 0.55 * glowMult,
        metalness: 0.82,
        roughness: 0.24
      });
      const shield = new THREE.Mesh(shieldGeo, armorMat);
      root.add(shield);
      root.userData.spinTarget = shield;
      root.userData.mainMat = armorMat;
    } else if (theme === 'design') {
      const prismMat = new THREE.MeshPhysicalMaterial({
        color: 0xf5f7fa,
        emissive: accent,
        emissiveIntensity: 0.65 * glowMult,
        metalness: 0.35,
        roughness: 0.14,
        clearcoat: 1.0,
        iridescence: 0.85
      });
      const prism = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), prismMat);
      const haloMat = new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 1.15 * glowMult,
        metalness: 0.6,
        roughness: 0.2
      });
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.03, 10, 42), haloMat);
      halo.rotation.x = Math.PI * 0.38;
      halo.rotation.y = Math.PI * 0.2;
      root.add(prism, halo);
      root.userData.spinTarget = halo;
      root.userData.mainMat = prismMat;
      root.userData.accentMat = haloMat;
    } else {
      // Programming Languages: Brushed Metallic Planet + Electric Blue Orbital Ring
      const planetMat = new THREE.MeshStandardMaterial({
        color: 0x2c3648,
        emissive: accent,
        emissiveIntensity: 0.52 * glowMult,
        metalness: 0.86,
        roughness: 0.22
      });
      const planet = new THREE.Mesh(new THREE.SphereGeometry(0.54, 26, 22), planetMat);
      const bandMat = new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 1.25 * glowMult,
        roughness: 0.2
      });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.028, 10, 42), bandMat);
      band.rotation.x = Math.PI * 0.38;
      root.add(planet, band);
      root.userData.spinTarget = band;
      root.userData.mainMat = planetMat;
      root.userData.accentMat = bandMat;
    }

    root.scale.setScalar(skillScale);
    return root;
  }

  /* =========================================================================
     MOUNT SHARED CONSTELLATION SHELL (MODE BAR + LEGEND + 3D + CLEAN DIAGRAM)
     ========================================================================= */
  mount.innerHTML = `
    <div class="skills-universe-shell" id="skillsUniverseShell">
      <div class="su-topbar">
        <div class="su-topbar__brand">
          <span class="su-eyebrow">Skills Constellation</span>
          <span class="su-focus-readout" id="suFocusReadout">Overview · 6 Categories</span>
        </div>

        <div class="su-topbar__actions">
          <div class="su-mode-switch" id="suModeSwitch" role="tablist" aria-label="Skills visualization mode">
            <button type="button" class="su-mode-btn${activeMode === 'overview' ? ' is-active' : ''}" data-mode="overview" role="tab" aria-selected="${activeMode === 'overview'}">Overview</button>
            <button type="button" class="su-mode-btn${activeMode === 'galaxy' ? ' is-active' : ''}" data-mode="galaxy" role="tab" aria-selected="${activeMode === 'galaxy'}">3D Galaxy</button>
            <button type="button" class="su-mode-btn${activeMode === 'diagram' ? ' is-active' : ''}" data-mode="diagram" role="tab" aria-selected="${activeMode === 'diagram'}">Clean Diagram</button>
          </div>

          <div class="su-controls${activeMode === 'diagram' ? ' is-hidden' : ''}" id="suControls" role="toolbar" aria-label="3D camera controls">
            <button type="button" class="su-ctrl-btn" id="suZoomIn" title="Zoom In" aria-label="Zoom In">+</button>
            <button type="button" class="su-ctrl-btn" id="suZoomOut" title="Zoom Out" aria-label="Zoom Out">&minus;</button>
            <button type="button" class="su-ctrl-btn" id="suWheelToggle" aria-pressed="false" title="Toggle mouse wheel zoom">Wheel Zoom</button>
            <button type="button" class="su-ctrl-btn" id="suOrbitToggle" aria-pressed="${activeMode === 'galaxy'}" title="Toggle orbital rotation">Auto-Orbit</button>
            <button type="button" class="su-ctrl-btn" id="suResetView" title="Reset view to full constellation">Reset</button>
          </div>
        </div>
      </div>

      <div class="su-category-bar" id="suCategoryBar" role="tablist" aria-label="Category colour legend and filter"></div>

      <div class="su-viewport-wrap" id="suViewportWrap">
        <div class="su-stage${activeMode === 'diagram' ? ' is-hidden' : ''}" id="suStage">
          <span class="su-hud-corner su-hud-corner--tl" aria-hidden="true"></span>
          <span class="su-hud-corner su-hud-corner--tr" aria-hidden="true"></span>
          <span class="su-hud-corner su-hud-corner--bl" aria-hidden="true"></span>
          <span class="su-hud-corner su-hud-corner--br" aria-hidden="true"></span>
          <canvas class="su-canvas" id="suCanvas" tabindex="0" aria-label="Interactive 3D Skills Constellation canvas"></canvas>
          <div class="su-hint-bar" id="suHintBar" aria-hidden="true">
            Click any category or skill node to inspect · Drag to rotate · +/&minus; or pinch to zoom
          </div>
          <div class="su-tooltip" id="suTooltip" role="status" aria-hidden="true"></div>
        </div>

        <div class="su-diagram-stage${activeMode !== 'diagram' ? ' is-hidden' : ''}" id="suDiagramStage">
          <svg class="su-diagram-svg" id="suDiagramSvg" aria-hidden="true"></svg>
          <div class="su-diagram-core-wrap">
            <button type="button" class="su-diagram-core" id="suDiagramCoreBtn" title="Reset to Full Constellation">SA</button>
            <span class="su-diagram-core__caption">Core Engineering Constellation</span>
          </div>
          <div class="su-diagram-grid" id="suDiagramGrid"></div>
        </div>

        <div class="su-holo-backdrop" id="suHoloBackdrop"></div>
        <aside class="su-holo-panel" id="suHoloPanel" aria-label="Skill or category details" aria-hidden="true"></aside>
      </div>

      <div class="su-a11y-strip" id="suA11yStrip" aria-label="Keyboard quick skill explorer"></div>
    </div>
  `;

  const stageEl = document.getElementById('suStage');
  const canvasEl = document.getElementById('suCanvas');
  const diagramStageEl = document.getElementById('suDiagramStage');
  const diagramSvgEl = document.getElementById('suDiagramSvg');
  const diagramGridEl = document.getElementById('suDiagramGrid');
  const diagramCoreBtn = document.getElementById('suDiagramCoreBtn');
  const catBarEl = document.getElementById('suCategoryBar');
  const modeSwitchEl = document.getElementById('suModeSwitch');
  const controlsBarEl = document.getElementById('suControls');
  const focusReadoutEl = document.getElementById('suFocusReadout');
  const tooltipEl = document.getElementById('suTooltip');
  const holoBackdropEl = document.getElementById('suHoloBackdrop');
  const holoPanelEl = document.getElementById('suHoloPanel');
  const a11yStripEl = document.getElementById('suA11yStrip');
  const hintBarEl = document.getElementById('suHintBar');
  const wheelBtn = document.getElementById('suWheelToggle');
  const orbitBtn = document.getElementById('suOrbitToggle');

  /* =========================================================================
     CLEAN DIAGRAM MODE (2D COLOURFUL CONSTELLATION INFOGRAPHIC + SVG CURVES)
     ========================================================================= */
  let hoveredDiagramSkillId = null;

  function buildSkillRelationMap() {
    const map = new Map(); // skillId -> Set<skillId>
    const skills = dataState.skills || [];
    const byId = new Map(skills.map((s) => [String(s.id), s]));
    const byName = new Map(skills.map((s) => [s.name.toLowerCase(), s]));

    const link = (a, b) => {
      if (!a || !b || String(a.id) === String(b.id)) return;
      if (!map.has(String(a.id))) map.set(String(a.id), new Set());
      if (!map.has(String(b.id))) map.set(String(b.id), new Set());
      map.get(String(a.id)).add(String(b.id));
      map.get(String(b.id)).add(String(a.id));
    };

    skills.forEach((sk) => {
      const rels = Array.isArray(sk.relatedSkills) ? sk.relatedSkills : [];
      rels.forEach((ref) => {
        const peer = byId.get(String(ref)) || byName.get(String(ref).toLowerCase());
        if (peer) link(sk, peer);
      });
    });

    SYNERGY_PAIRS.forEach(([aName, bName]) => {
      const a = byName.get(aName.toLowerCase());
      const b = byName.get(bName.toLowerCase());
      if (a && b) link(a, b);
    });

    return map;
  }

  function renderCleanDiagram() {
    if (!diagramGridEl) return;
    const cats = dataState.categories || [];
    const skills = dataState.skills || [];
    const relMap = buildSkillRelationMap();
    const activeSkillRef = hoveredDiagramSkillId || selectedSkillId;
    const activePeers = activeSkillRef ? relMap.get(String(activeSkillRef)) || new Set() : new Set();

    diagramGridEl.innerHTML = cats
      .map((cat, idx) => {
        const accent = resolveCategoryColor(cat, idx);
        const catSkills = skills.filter((s) => Number(s.category_id) === Number(cat.id));
        const isFocusedCat = Number(focusedCategoryId) === Number(cat.id);
        const isDimmedCat = focusedCategoryId !== null && !isFocusedCat;

        return `
          <article class="su-diag-cat${isFocusedCat ? ' is-highlighted' : ''}${isDimmedCat ? ' is-dimmed' : ''}" data-diag-cat="${esc(cat.id)}" style="--cat-accent:${esc(accent)};">
            <button type="button" class="su-diag-cat__head" data-diag-cat-btn="${esc(cat.id)}">
              <span class="su-diag-cat__hub-node" data-anchor-cat="${esc(cat.id)}">
                ${cat.icon_url ? `<img src="${esc(cat.icon_url)}" alt="" style="width:20px;height:20px;object-fit:contain;">` : getSvgMarkup(cat.icon_name || 'code', 20)}
              </span>
              <span>
                <h3 class="su-diag-cat__title">${esc(cat.name)}</h3>
                <p class="su-diag-cat__sub">${esc(cat.subtitle || `${catSkills.length} Skills`)}</p>
              </span>
            </button>

            <div class="su-diag-skills">
              ${catSkills
                .map((sk) => {
                  const sid = String(sk.id);
                  const matchesFilter = activeFilter === 'all' || sk.level === activeFilter;
                  const isSel = String(selectedSkillId) === sid;
                  const isPeer = activePeers.has(sid);
                  const dimSkill = !matchesFilter || (activeSkillRef && !isSel && !isPeer && !isFocusedCat);
                  const statusLabel = sk.learning_status || (sk.level === 'learning' ? 'Learning' : 'Practicing');
                  const iconInner =
                    sk.icon_url && sk.icon_url.trim()
                      ? `<img src="${esc(sk.icon_url)}" alt="" />`
                      : getSvgMarkup(sk.icon_name || cat.icon_name || 'code', 15);

                  return `
                    <button
                      type="button"
                      class="su-diag-skill${isSel ? ' is-selected' : ''}${isPeer ? ' is-peer' : ''}${dimSkill ? ' is-dimmed' : ''}"
                      data-diag-skill="${esc(sid)}"
                      style="--cat-accent:${esc(accent)};"
                    >
                      <span class="su-diag-skill__left">
                        <span class="su-diag-skill__orb" data-anchor-skill="${esc(sid)}">${iconInner}</span>
                        <span class="su-diag-skill__name">${esc(sk.name)}</span>
                      </span>
                      <span class="su-diag-skill__stage">${esc(statusLabel)}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </article>
        `;
      })
      .join('');

    window.requestAnimationFrame(drawDiagramSvgConnections);
  }

  function drawDiagramSvgConnections() {
    if (!diagramSvgEl || !diagramStageEl || activeMode !== 'diagram') return;
    const stageRect = diagramStageEl.getBoundingClientRect();
    if (stageRect.width < 20 || stageRect.height < 20) return;

    const w = Math.round(stageRect.width);
    const h = Math.round(stageRect.height);
    diagramSvgEl.setAttribute('viewBox', `0 0 ${w} ${h}`);

    const coreRect = diagramCoreBtn?.getBoundingClientRect();
    if (!coreRect) return;
    const coreX = coreRect.left - stageRect.left + coreRect.width / 2;
    const coreY = coreRect.top - stageRect.top + coreRect.height / 2;

    const cats = dataState.categories || [];
    const relMap = buildSkillRelationMap();
    const activeSkillRef = hoveredDiagramSkillId || selectedSkillId;
    const parts = [];

    // 1. Curved SA Core -> Category Hub Connections
    cats.forEach((cat, idx) => {
      const anchor = diagramStageEl.querySelector(`[data-anchor-cat="${cat.id}"]`);
      if (!anchor) return;
      const ar = anchor.getBoundingClientRect();
      const tx = ar.left - stageRect.left + ar.width / 2;
      const ty = ar.top - stageRect.top + ar.height / 2;
      const accent = resolveCategoryColor(cat, idx);
      const isFocused = Number(focusedCategoryId) === Number(cat.id);
      const opacity = focusedCategoryId === null ? 0.42 : isFocused ? 0.92 : 0.14;
      const sw = isFocused ? 2.6 : 1.7;

      const c1x = coreX;
      const c1y = coreY + (ty - coreY) * 0.48;
      const c2x = tx;
      const c2y = coreY + (ty - coreY) * 0.25;
      const pathD = `M ${coreX.toFixed(1)} ${coreY.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
      const pid = `su-core-path-${cat.id}`;

      parts.push(`<path id="${pid}" class="su-diagram-edge" d="${pathD}" stroke="${esc(accent)}" stroke-width="${sw}" stroke-opacity="${opacity}" />`);
      if (!prefersReducedMotion && motionEnabled && (focusedCategoryId === null || isFocused)) {
        parts.push(
          `<circle r="3.4" fill="${esc(accent)}" opacity="${isFocused ? 0.95 : 0.72}"><animateMotion dur="${3.2 + (idx % 3) * 0.6}s" repeatCount="indefinite"><mpath href="#${pid}" /></animateMotion></circle>`
        );
      }
    });

    // 2. Highlighted Related-Skill Curved Arcs (on active category, hovered, or selected skill)
    const seenPairs = new Set();
    const activeCatId = focusedCategoryId;
    const skillsToLink = activeSkillRef
      ? [String(activeSkillRef)]
      : activeCatId !== null
        ? (dataState.skills || []).filter((s) => Number(s.category_id) === Number(activeCatId)).map((s) => String(s.id))
        : [];

    skillsToLink.forEach((sid) => {
      const aEl = diagramStageEl.querySelector(`[data-anchor-skill="${CSS.escape(sid)}"]`);
      if (!aEl) return;
      const aRect = aEl.getBoundingClientRect();
      const ax = aRect.left - stageRect.left + aRect.width / 2;
      const ay = aRect.top - stageRect.top + aRect.height / 2;

      const sk = (dataState.skills || []).find((s) => String(s.id) === sid);
      const catIdx = cats.findIndex((c) => Number(c.id) === Number(sk?.category_id));
      const cat = cats[catIdx] || {};
      const accent = resolveCategoryColor(cat, Math.max(0, catIdx));

      (relMap.get(sid) || new Set()).forEach((peerId) => {
        const key = [sid, peerId].sort().join('::');
        if (seenPairs.has(key)) return;
        seenPairs.add(key);

        const bEl = diagramStageEl.querySelector(`[data-anchor-skill="${CSS.escape(peerId)}"]`);
        if (!bEl) return;
        const bRect = bEl.getBoundingClientRect();
        const bx = bRect.left - stageRect.left + bRect.width / 2;
        const by = bRect.top - stageRect.top + bRect.height / 2;

        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2 - 26;
        const pathD = `M ${ax.toFixed(1)} ${ay.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
        const pid = `su-rel-${sid}-${peerId}`.replace(/[^a-zA-Z0-9_-]/g, '');

        parts.push(`<path id="${pid}" class="su-diagram-edge" d="${pathD}" stroke="${esc(accent)}" stroke-width="2.1" stroke-opacity="0.78" stroke-dasharray="5 4" />`);
        if (!prefersReducedMotion && motionEnabled) {
          parts.push(
            `<circle r="3" fill="#F5F7FA" opacity="0.9"><animateMotion dur="2.2s" repeatCount="indefinite"><mpath href="#${pid}" /></animateMotion></circle>`
          );
        }
      });
    });

    diagramSvgEl.innerHTML = parts.join('');
  }

  /* =========================================================================
     FALLBACK 2D MODE WHEN WEBGL IS UNAVAILABLE
     ========================================================================= */
  function activateWebGLFallback() {
    webglAvailable = false;
    activeMode = 'diagram';
    if (stageEl) stageEl.classList.add('is-hidden');
    if (controlsBarEl) controlsBarEl.classList.add('is-hidden');
    if (diagramStageEl) diagramStageEl.classList.remove('is-hidden');
    modeSwitchEl?.querySelectorAll('[data-mode]').forEach((btn) => {
      const m = btn.getAttribute('data-mode');
      if (m !== 'diagram') {
        btn.disabled = true;
        btn.title = 'WebGL unavailable on this device; Clean Diagram Mode is active';
      }
      btn.classList.toggle('is-active', m === 'diagram');
      btn.setAttribute('aria-selected', String(m === 'diagram'));
    });
    renderCleanDiagram();
  }

  /* =========================================================================
     THREE.JS RENDERER & SCENE SETUP (OVERVIEW + 3D GALAXY MODES)
     ========================================================================= */
  let renderer = null;
  let composer = null;
  let bloomPass = null;
  let isSoftwareGl = false;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    const gl = renderer.getContext();
    isSoftwareGl = detectSoftwareWebGL(gl);
    const mobilePerfCap = isMobileViewport() ? 1.5 : 2.0;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1.0 : mobilePerfCap));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } catch {
    activateWebGLFallback();
  }

  const maxAniso = renderer ? renderer.capabilities.getMaxAnisotropy() : 1;
  const scene = renderer ? new THREE.Scene() : null;
  const OVERVIEW_CAM = new THREE.Vector3(0, 23.2, 24.8);
  const GALAXY_CAM = new THREE.Vector3(0, 12.2, 26.8);
  const OVERVIEW_TARGET = new THREE.Vector3(0, 0, 0);

  let camera = null;
  let controls = null;
  let starsGroup = null;
  let starMat = null;
  let radarGroup = null;
  let radarSweepUniforms = null;
  let coreGroup = null;
  let innerCore = null;
  let outerShell = null;
  let gyroRing1 = null;
  let gyroRing2 = null;
  let saSprite = null;
  let coreHalo = null;
  let coreLight = null;
  let pointerLight = null;
  let galaxyRoot = null;
  let ringsGroup = null;
  let connectionsGroup = null;
  let boundaryGroup = null;
  let shockRing = null;
  let shockRingMat = null;
  let burstGeo = null;
  let burstMat = null;
  let burstPoints = null;
  let burstPos = null;
  const burstVel = [];
  const BURST_COUNT = 24;
  let glowSpriteTex = null;
  let saCoreTex = null;

  if (renderer && scene) {
    scene.background = new THREE.Color(0x08090c);
    scene.fog = new THREE.FogExp2(0x08090c, 0.0085);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.72;
    pmrem.dispose();

    const initW = Math.max(320, stageEl.clientWidth || 900);
    const initH = Math.max(320, stageEl.clientHeight || 560);

    camera = new THREE.PerspectiveCamera(45, initW / initH, 0.1, 160);
    camera.position.copy(activeMode === 'galaxy' ? GALAXY_CAM : OVERVIEW_CAM);

    controls = new OrbitControls(camera, canvasEl);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.enableZoom = false; // NEVER hijack normal page scrolling by default
    controls.minDistance = 8.5;
    controls.maxDistance = 42;
    controls.minPolarAngle = Math.PI * 0.1;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE
    };

    if (!isSoftwareGl) {
      const rt = new THREE.WebGLRenderTarget(initW, initH, {
        type: THREE.HalfFloatType,
        samples: 4
      });
      composer = new EffectComposer(renderer, rt);
      composer.addPass(new RenderPass(scene, camera));
      // Threshold 0.88 ensures neon rings/cores bloom softly while text labels remain 100% razor sharp
      bloomPass = new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.42, 0.36, 0.88);
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }
    renderer.setSize(initW, initH, false);
    if (composer) composer.setSize(initW, initH);

    // Balanced lighting
    const hemiLight = new THREE.HemisphereLight(0xf5f7fa, 0x17191e, 0.78);
    const rimDir = new THREE.DirectionalLight(0xcbd2dc, 1.18);
    rimDir.position.set(14, 24, 16);
    coreLight = new THREE.PointLight(0xdc263b, 3.8, 42, 1.4);
    pointerLight = new THREE.PointLight(0x3987ff, 2.4, 24, 1.5);
    pointerLight.position.set(0, 5, 8);
    scene.add(hemiLight, rimDir, coreLight, pointerLight);

    glowSpriteTex = createGlowSpriteTexture();
    saCoreTex = createSACoreTexture();

    // Starfield (reduced density on mobile for optimal frame pacing)
    starsGroup = new THREE.Group();
    const starCount = isMobileViewport() ? 180 : 420;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const r = 28 + Math.random() * 44;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) * 0.65;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starMat = new THREE.PointsMaterial({
      size: 0.4,
      map: glowSpriteTex,
      color: 0xe6ecf5,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    starsGroup.add(new THREE.Points(starGeo, starMat));
    scene.add(starsGroup);

    // Subtle Polar Grid & Rotating Scanner Sweep
    radarGroup = new THREE.Group();
    radarGroup.position.y = -3.8;
    const polarGrid = new THREE.PolarGridHelper(21.5, 12, 6, 72, 0x555b64, 0x1e232d);
    polarGrid.material.transparent = true;
    polarGrid.material.opacity = 0.28;
    radarGroup.add(polarGrid);

    radarSweepUniforms = {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xdc263b) }
    };
    const radarSweepMat = new THREE.ShaderMaterial({
      uniforms: radarSweepUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform vec3 uColor;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float dist = length(p);
          if (dist > 1.0 || dist < 0.08) discard;
          float ang = atan(p.y, p.x);
          float sweep = mod(ang - uTime * 0.55 + 6.2831853, 6.2831853);
          float wedge = smoothstep(0.85, 0.0, sweep);
          float edgeRing = smoothstep(0.025, 0.0, abs(dist - fract(uTime * 0.18)));
          float fade = (1.0 - dist) * 0.28;
          gl_FragColor = vec4(uColor, wedge * fade + edgeRing * 0.12);
        }
      `
    });
    const radarPlane = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), radarSweepMat);
    radarPlane.rotation.x = -Math.PI / 2;
    radarPlane.position.y = 0.03;
    radarGroup.add(radarPlane);
    scene.add(radarGroup);

    // Central Glowing SA Energy Core
    coreGroup = new THREE.Group();
    const innerCoreMat = new THREE.MeshStandardMaterial({
      color: 0xdc263b,
      emissive: 0xdc263b,
      emissiveIntensity: 1.45,
      roughness: 0.2
    });
    innerCore = new THREE.Mesh(new THREE.IcosahedronGeometry(1.18, 2), innerCoreMat);
    outerShell = new THREE.Mesh(
      new THREE.SphereGeometry(1.68, 28, 22),
      new THREE.MeshPhysicalMaterial({
        color: 0xf5f7fa,
        emissive: 0xdc263b,
        emissiveIntensity: 0.22,
        transmission: isSoftwareGl ? 0 : 0.62,
        transparent: isSoftwareGl,
        opacity: isSoftwareGl ? 0.35 : 1,
        roughness: 0.12,
        ior: 1.4,
        clearcoat: 1.0
      })
    );

    gyroRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.042, 12, 64),
      new THREE.MeshStandardMaterial({ color: 0xdc263b, emissive: 0xdc263b, emissiveIntensity: 1.25, metalness: 0.5, roughness: 0.25 })
    );
    gyroRing1.rotation.x = Math.PI * 0.36;

    gyroRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.78, 0.034, 12, 64),
      new THREE.MeshStandardMaterial({ color: 0x3987ff, emissive: 0x3987ff, emissiveIntensity: 0.95, metalness: 0.6, roughness: 0.22 })
    );
    gyroRing2.rotation.y = Math.PI * 0.42;
    gyroRing2.rotation.x = -Math.PI * 0.24;

    saSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: saCoreTex,
        transparent: true,
        depthWrite: false
      })
    );
    saSprite.scale.set(2.85, 2.85, 1);

    coreHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowSpriteTex,
        color: 0xdc263b,
        transparent: true,
        opacity: 0.56,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    coreHalo.scale.set(7.8, 7.8, 1);

    coreGroup.add(innerCore, outerShell, gyroRing1, gyroRing2, saSprite, coreHalo);
    scene.add(coreGroup);

    // Constellation Graph Groups
    galaxyRoot = new THREE.Group();
    ringsGroup = new THREE.Group();
    connectionsGroup = new THREE.Group();
    boundaryGroup = new THREE.Group();
    galaxyRoot.add(boundaryGroup, ringsGroup, connectionsGroup);
    scene.add(galaxyRoot);

    // Pre-allocated Selection FX Pool
    shockRingMat = new THREE.MeshBasicMaterial({
      color: 0xdc263b,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    shockRing = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.02, 36), shockRingMat);
    shockRing.visible = false;
    scene.add(shockRing);

    burstPos = new Float32Array(BURST_COUNT * 3);
    for (let i = 0; i < BURST_COUNT; i += 1) burstVel.push(new THREE.Vector3());
    burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
    burstMat = new THREE.PointsMaterial({
      size: 0.36,
      map: glowSpriteTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    burstPoints = new THREE.Points(burstGeo, burstMat);
    burstPoints.visible = false;
    scene.add(burstPoints);

    canvasEl.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      stopLoop();
    });
    canvasEl.addEventListener('webglcontextrestored', () => {
      if (isInView && activeMode !== 'diagram') startLoop();
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
  }

  function disposeObject3D(obj) {
    if (!obj) return;
    obj.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          if (m.map && m.map !== glowSpriteTex && m.map !== saCoreTex) m.map.dispose();
          if (m.emissiveMap && m.emissiveMap !== glowSpriteTex && m.emissiveMap !== saCoreTex) m.emissiveMap.dispose();
          m.dispose();
        });
      }
    });
  }

  let fxBurstLife = 0;
  function triggerSelectionBurst(worldPos, accentHex) {
    if (!scene || prefersReducedMotion || universeFx.particleBurstsEnabled === false || activeMode === 'diagram') return;
    const col = new THREE.Color(accentHex || '#dc263b');
    shockRingMat.color.copy(col);
    shockRing.position.copy(worldPos);
    shockRing.lookAt(camera.position);
    shockRing.scale.setScalar(0.5);
    shockRing.visible = true;
    shockRingMat.opacity = 0.95;

    burstMat.color.copy(col);
    burstPoints.visible = true;
    burstMat.opacity = 1.0;
    for (let i = 0; i < BURST_COUNT; i += 1) {
      burstPos[i * 3] = worldPos.x;
      burstPos[i * 3 + 1] = worldPos.y;
      burstPos[i * 3 + 2] = worldPos.z;
      const a = Math.random() * Math.PI * 2;
      const b = Math.acos(2 * Math.random() - 1);
      const sp = 2.4 + Math.random() * 2.6;
      burstVel[i].set(sp * Math.sin(b) * Math.cos(a), sp * Math.cos(b), sp * Math.sin(b) * Math.sin(a));
    }
    burstGeo.attributes.position.needsUpdate = true;
    fxBurstLife = 1.0;
  }

  // Runtime node registries
  let hubNodes = [];
  let skillNodes = [];
  let edgeRecords = [];
  let ringParticleRecords = [];

  let isCameraTransitioning = false;
  const camGoalPos = OVERVIEW_CAM.clone();
  const ctrlGoalTarget = OVERVIEW_TARGET.clone();

  if (controls) {
    controls.addEventListener('start', () => {
      isCameraTransitioning = false;
    });
  }

  function flyCameraTo(pos, target) {
    if (!camera || !controls) return;
    camGoalPos.copy(pos);
    ctrlGoalTarget.copy(target);
    isCameraTransitioning = true;
    if (prefersReducedMotion || isSoftwareGl) {
      camera.position.copy(camGoalPos);
      controls.target.copy(ctrlGoalTarget);
      controls.update();
      isCameraTransitioning = false;
    }
  }

  function resetCameraOverview(alsoClosePanel = true) {
    focusedCategoryId = null;
    if (alsoClosePanel) selectedSkillId = null;
    const presetCam = activeMode === 'galaxy' ? GALAXY_CAM : OVERVIEW_CAM;
    flyCameraTo(presetCam, OVERVIEW_TARGET);
    if (alsoClosePanel) closeHoloPanel(false);
    renderCategoryBar();
    renderA11yStrip();
    updateFocusReadout();
    syncNodeStates();
    if (activeMode === 'diagram') renderCleanDiagram();
  }

  function focusCategoryGalaxy(catId, openPanel = true) {
    const cats = dataState.categories || [];
    const catIdx = cats.findIndex((c) => Number(c.id) === Number(catId));
    const cat = cats[catIdx];
    if (!cat) return;

    focusedCategoryId = Number(catId);
    selectedSkillId = null;

    if (activeMode !== 'diagram' && camera) {
      const hub = hubNodes.find((h) => Number(h.cat.id) === Number(catId));
      if (hub) {
        const dirOut = hub.basePos.clone().setY(0).normalize();
        if (dirOut.lengthSq() < 0.01) dirOut.set(0, 0, 1);
        const target = hub.basePos.clone();
        const camPos = hub.basePos
          .clone()
          .addScaledVector(dirOut, activeMode === 'overview' ? 9.5 : 10.2)
          .add(new THREE.Vector3(0, activeMode === 'overview' ? 7.8 : 5.2, 0));
        flyCameraTo(camPos, target);
      }
    }

    if (openPanel) {
      openCategoryPanel(cat, resolveCategoryColor(cat, Math.max(0, catIdx)));
    }
    renderCategoryBar();
    renderA11yStrip();
    updateFocusReadout();
    syncNodeStates();
    if (activeMode === 'diagram') renderCleanDiagram();
  }

  function focusSkillPlanet(skillId) {
    const sk = (dataState.skills || []).find((s) => String(s.id) === String(skillId));
    if (!sk) return;
    selectedSkillId = String(sk.id);
    const cats = dataState.categories || [];
    const catIdx = cats.findIndex((c) => Number(c.id) === Number(sk.category_id));
    const cat = cats[catIdx] || { id: sk.category_id, name: 'Skill Track' };
    const accent = resolveCategoryColor(cat, Math.max(0, catIdx));

    const node = skillNodes.find((n) => String(n.skill.id) === String(skillId));
    if (activeMode !== 'diagram' && node && camera) {
      const target = node.meshGroup.position.clone();
      const dir = camera.position.clone().sub(controls.target).normalize();
      if (dir.lengthSq() < 0.01) dir.set(0, 0.45, 1).normalize();
      const camPos = target.clone().addScaledVector(dir, 9.2).add(new THREE.Vector3(0, 2.1, 0));
      flyCameraTo(camPos, target);
      triggerSelectionBurst(target, accent);
    }

    openSkillPanel(sk, cat, accent, node);
    renderCategoryBar();
    renderA11yStrip();
    updateFocusReadout();
    syncNodeStates();
    if (activeMode === 'diagram') renderCleanDiagram();
  }

  function updateFocusReadout() {
    if (!focusReadoutEl) return;
    const totalVisible = (dataState.skills || []).filter((s) => activeFilter === 'all' || s.level === activeFilter).length;
    const modeName = activeMode === 'overview' ? 'Overview' : activeMode === 'galaxy' ? '3D Galaxy' : 'Clean Diagram';
    if (focusedCategoryId != null) {
      const cat = (dataState.categories || []).find((c) => Number(c.id) === Number(focusedCategoryId));
      const catCount = (dataState.skills || []).filter(
        (s) => Number(s.category_id) === Number(focusedCategoryId) && (activeFilter === 'all' || s.level === activeFilter)
      ).length;
      focusReadoutEl.textContent = `${modeName} · ${cat ? cat.name : 'Category'} (${catCount})`;
    } else {
      focusReadoutEl.textContent = `${modeName} · ${totalVisible} Skills across ${(dataState.categories || []).length} Categories`;
    }
  }

  function renderCategoryBar() {
    if (!catBarEl) return;
    const cats = dataState.categories || [];
    const skills = dataState.skills || [];
    catBarEl.innerHTML = `
      <span class="su-legend-prefix">Legend:</span>
      <button type="button" class="su-cat-tab${focusedCategoryId === null ? ' is-active' : ''}" data-cat-id="all" role="tab" aria-selected="${focusedCategoryId === null}" style="--cat-color:#F5F7FA;">
        <span class="su-cat-tab__swatch"></span>
        <span>All Categories</span>
        <span class="su-cat-tab__count">${skills.length}</span>
      </button>
      ${cats
        .map((cat, idx) => {
          const count = skills.filter((s) => Number(s.category_id) === Number(cat.id)).length;
          const isActive = Number(focusedCategoryId) === Number(cat.id);
          const accent = resolveCategoryColor(cat, idx);
          return `
            <button type="button" class="su-cat-tab${isActive ? ' is-active' : ''}" data-cat-id="${esc(cat.id)}" role="tab" aria-selected="${isActive}" style="--cat-color:${esc(accent)};">
              <span class="su-cat-tab__swatch"></span>
              <span>${esc(cat.name)}</span>
              <span class="su-cat-tab__count">${count}</span>
            </button>
          `;
        })
        .join('')}
    `;
  }

  function renderA11yStrip() {
    if (!a11yStripEl) return;
    const cats = dataState.categories || [];
    const skills = dataState.skills || [];
    const visibleSkills = skills.filter((s) => focusedCategoryId === null || Number(s.category_id) === Number(focusedCategoryId));
    a11yStripEl.innerHTML = `
      <span class="su-a11y-label">Quick Explore:</span>
      ${visibleSkills
        .map((sk) => {
          const catIdx = cats.findIndex((c) => Number(c.id) === Number(sk.category_id));
          const cat = cats[catIdx] || {};
          const accent = resolveCategoryColor(cat, Math.max(0, catIdx));
          const isSel = String(sk.id) === String(selectedSkillId);
          const dim = activeFilter !== 'all' && sk.level !== activeFilter;
          return `<button type="button" class="su-node-pill${isSel ? ' is-selected' : ''}${dim ? ' is-dimmed' : ''}" data-jump-skill="${esc(sk.id)}" style="--node-accent:${esc(accent)};">${esc(sk.name)}</button>`;
        })
        .join('')}
    `;
  }

  function closeHoloPanel(clearSelection = true) {
    if (!holoPanelEl) return;
    holoPanelEl.classList.remove('is-open');
    holoPanelEl.setAttribute('aria-hidden', 'true');
    if (holoBackdropEl) holoBackdropEl.classList.remove('is-open');
    if (clearSelection) {
      selectedSkillId = null;
      syncNodeStates();
      renderA11yStrip();
      if (activeMode === 'diagram') renderCleanDiagram();
    }
  }

  if (holoBackdropEl) {
    holoBackdropEl.addEventListener('click', () => closeHoloPanel(true));
  }

  function openCategoryPanel(cat, accent) {
    if (!holoPanelEl || !cat) return;
    const cats = dataState.categories || [];
    const catSkills = (dataState.skills || []).filter((s) => Number(s.category_id) === Number(cat.id));
    const peerSlugs = Array.isArray(cat.connections) ? cat.connections : [];
    const peerCats = peerSlugs
      .map((slug) => {
        const idx = cats.findIndex((c) => c.slug === slug || String(c.id) === String(slug));
        return idx >= 0 ? { cat: cats[idx], accent: resolveCategoryColor(cats[idx], idx) } : null;
      })
      .filter(Boolean);

    const iconHtml =
      cat.icon_url && cat.icon_url.trim()
        ? `<img src="${esc(cat.icon_url)}" alt="" />`
        : getSvgMarkup(cat.icon_name || 'code', 24);

    holoPanelEl.style.setProperty('--panel-accent', accent);
    holoPanelEl.innerHTML = `
      <div class="su-holo-panel__head">
        <div class="su-holo-panel__identity">
          <div class="su-holo-panel__icon">${iconHtml}</div>
          <div>
            <span class="su-holo-panel__cat-btn" style="cursor:default;">Category Constellation</span>
            <h4 class="su-holo-panel__title">${esc(cat.name)}</h4>
          </div>
        </div>
        <button type="button" class="su-holo-panel__close" id="suPanelClose" aria-label="Close category panel">&times;</button>
      </div>

      <div class="su-holo-panel__meta">
        <span>${catSkills.length} Skills</span>
      </div>

      <p class="su-holo-panel__desc">${esc(cat.subtitle || 'Connected constellation category.')}</p>

      <div class="su-holo-section">
        <span class="su-holo-section__label">Skills in ${esc(cat.name)}</span>
        <div class="su-chip-list">
          ${catSkills
            .map(
              (sk) => `
            <button type="button" class="su-rel-chip" data-jump-skill="${esc(sk.id)}" style="--chip-accent:${esc(accent)};">
              <span class="su-rel-chip__dot"></span>
              <span>${esc(sk.name)}</span>
            </button>`
            )
            .join('')}
        </div>
      </div>

      ${
        peerCats.length
          ? `
        <div class="su-holo-section">
          <span class="su-holo-section__label">Connected Categories</span>
          <div class="su-chip-list">
            ${peerCats
              .map(
                ({ cat: pc, accent: pAcc }) => `
              <button type="button" class="su-rel-chip" data-jump-cat="${esc(pc.id)}" style="--chip-accent:${esc(pAcc)};">
                <span class="su-rel-chip__dot"></span>
                <span>${esc(pc.name)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>`
          : ''
      }

      <button type="button" class="su-panel-footer-btn" id="suBackToFullBtn">Return to Full Diagram</button>
    `;

    holoPanelEl.classList.add('is-open');
    holoPanelEl.setAttribute('aria-hidden', 'false');
    if (holoBackdropEl) holoBackdropEl.classList.add('is-open');

    document.getElementById('suPanelClose')?.addEventListener('click', () => closeHoloPanel(true));
    document.getElementById('suBackToFullBtn')?.addEventListener('click', () => resetCameraOverview(true));

    holoPanelEl.querySelectorAll('[data-jump-skill]').forEach((btn) => {
      btn.addEventListener('click', () => focusSkillPlanet(btn.getAttribute('data-jump-skill')));
    });
    holoPanelEl.querySelectorAll('[data-jump-cat]').forEach((btn) => {
      btn.addEventListener('click', () => focusCategoryGalaxy(Number(btn.getAttribute('data-jump-cat'))));
    });
  }

  function openSkillPanel(sk, cat, accent, node) {
    if (!holoPanelEl || !sk) return;
    const cats = dataState.categories || [];
    const skills = dataState.skills || [];
    const statusRaw = sk.learning_status || (sk.level === 'learning' ? 'Learning' : 'Practicing');

    // Resolve related skills with their own category color
    const relatedNames = Array.isArray(sk.relatedSkills) ? sk.relatedSkills : [];
    const connectedItems = [];
    const seen = new Set([String(sk.id)]);

    relatedNames.forEach((ref) => {
      const target = skills.find((cand) => String(cand.id) === String(ref) || cand.name.toLowerCase() === String(ref).toLowerCase());
      if (target && !seen.has(String(target.id))) {
        seen.add(String(target.id));
        const cIdx = cats.findIndex((c) => Number(c.id) === Number(target.category_id));
        connectedItems.push({ skill: target, accent: resolveCategoryColor(cats[cIdx] || {}, Math.max(0, cIdx)) });
      }
    });

    if (connectedItems.length < 2 && node) {
      node.connectedUids.forEach((uid) => {
        const peerNode = skillNodes.find((cand) => cand.uid === uid);
        if (peerNode && !seen.has(String(peerNode.skill.id)) && connectedItems.length < 5) {
          seen.add(String(peerNode.skill.id));
          connectedItems.push({ skill: peerNode.skill, accent: peerNode.accentHex });
        }
      });
    }

    const allProjects = Array.isArray(dataState.projects) ? dataState.projects : [];
    const explicitSlugs = new Set((Array.isArray(sk.projectExamples) ? sk.projectExamples : []).map((s) => String(s).toLowerCase()));
    const matchedProjects = allProjects.filter((p) => {
      if (explicitSlugs.has(String(p.slug || '').toLowerCase())) return true;
      const stack = Array.isArray(p.techStack) ? p.techStack : [];
      return stack.some((t) => String(t).toLowerCase() === sk.name.toLowerCase());
    });

    const iconHtml =
      sk.icon_url && sk.icon_url.trim()
        ? `<img src="${esc(sk.icon_url)}" alt="" />`
        : getSvgMarkup(sk.icon_name || cat.icon_name || 'code', 24);

    holoPanelEl.style.setProperty('--panel-accent', accent);
    holoPanelEl.innerHTML = `
      <div class="su-holo-panel__head">
        <div class="su-holo-panel__identity">
          <div class="su-holo-panel__icon">${iconHtml}</div>
          <div>
            <button type="button" class="su-holo-panel__cat-btn" id="suInspectParentCat">${esc(cat.name)}</button>
            <h4 class="su-holo-panel__title">${esc(sk.name)}</h4>
          </div>
        </div>
        <button type="button" class="su-holo-panel__close" id="suPanelClose" aria-label="Close skill panel">&times;</button>
      </div>

      <div class="su-holo-panel__meta">
        <span>Stage:</span>
        <span style="color:${esc(accent)};">${esc(statusRaw)}</span>
      </div>

      <p class="su-holo-panel__desc">${esc(sk.description || FALLBACK_DESC[sk.name] || `${cat.name} skill.`)}</p>

      ${
        connectedItems.length
          ? `
        <div class="su-holo-section">
          <span class="su-holo-section__label">Related Skills</span>
          <div class="su-chip-list">
            ${connectedItems
              .map(
                ({ skill: rel, accent: rAcc }) => `
              <button type="button" class="su-rel-chip" data-jump-skill="${esc(rel.id)}" style="--chip-accent:${esc(rAcc)};">
                <span class="su-rel-chip__dot"></span>
                <span>${esc(rel.name)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>`
          : ''
      }

      ${
        matchedProjects.length
          ? `
        <div class="su-holo-section">
          <span class="su-holo-section__label">Applied In Portfolio Projects</span>
          <div class="su-chip-list">
            ${matchedProjects
              .map(
                (p) => `
              <button type="button" class="su-proj-btn" data-open-project="${esc(p.slug)}">
                <span>${esc(p.title)}</span>
                <span>Inspect &rarr;</span>
              </button>`
              )
              .join('')}
          </div>
        </div>`
          : ''
      }
    `;

    holoPanelEl.classList.add('is-open');
    holoPanelEl.setAttribute('aria-hidden', 'false');
    if (holoBackdropEl) holoBackdropEl.classList.add('is-open');

    document.getElementById('suPanelClose')?.addEventListener('click', () => closeHoloPanel(true));
    document.getElementById('suInspectParentCat')?.addEventListener('click', () => {
      if (cat && cat.id) focusCategoryGalaxy(cat.id, true);
    });

    holoPanelEl.querySelectorAll('[data-jump-skill]').forEach((btn) => {
      btn.addEventListener('click', () => focusSkillPlanet(btn.getAttribute('data-jump-skill')));
    });

    holoPanelEl.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slug = btn.getAttribute('data-open-project');
        const trigger = document.querySelector(`[data-cms-project="${slug}"], [data-project="${slug}"]`);
        if (trigger) trigger.click();
      });
    });
  }

  /* =========================================================================
     REBUILD 3D CONSTELLATION (BALANCED SPACING + NON-OVERLAPPING LABELS)
     ========================================================================= */
  function rebuildUniverse() {
    if (!scene || !galaxyRoot) {
      renderCategoryBar();
      renderA11yStrip();
      updateFocusReadout();
      renderCleanDiagram();
      return;
    }

    while (boundaryGroup.children.length > 0) disposeObject3D(boundaryGroup.children.pop());
    while (ringsGroup.children.length > 0) disposeObject3D(ringsGroup.children.pop());
    while (connectionsGroup.children.length > 0) disposeObject3D(connectionsGroup.children.pop());
    hubNodes.forEach((h) => {
      disposeObject3D(h.group);
      galaxyRoot.remove(h.group);
    });
    skillNodes.forEach((s) => {
      disposeObject3D(s.meshGroup);
      galaxyRoot.remove(s.meshGroup);
    });

    hubNodes = [];
    skillNodes = [];
    edgeRecords = [];
    ringParticleRecords = [];

    const cats = dataState.categories || [];
    const skills = dataState.skills || [];
    const catCount = Math.max(1, cats.length);

    // 1. Place Category Hubs in spacious orbital constellation around SA Core
    const globalRingRadius = 13.8;
    if (catCount > 1) {
      const mainBelt = new THREE.Mesh(
        new THREE.TorusGeometry(globalRingRadius, 0.025, 8, 96),
        new THREE.MeshBasicMaterial({ color: 0x555b64, transparent: true, opacity: 0.25 })
      );
      mainBelt.rotation.x = Math.PI / 2;
      ringsGroup.add(mainBelt);

      const pCount = isMobileViewport() ? 14 : 28;
      const pPos = new Float32Array(pCount * 3);
      const pAngles = [];
      for (let p = 0; p < pCount; p += 1) {
        const pa = (p / pCount) * Math.PI * 2;
        pAngles.push(pa);
        pPos[p * 3] = Math.cos(pa) * globalRingRadius;
        pPos[p * 3 + 1] = 0;
        pPos[p * 3 + 2] = Math.sin(pa) * globalRingRadius;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pPts = new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({
          size: 0.3,
          map: glowSpriteTex,
          color: 0xf5f7fa,
          transparent: true,
          opacity: 0.7,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      ringsGroup.add(pPts);
      ringParticleRecords.push({ points: pPts, radius: globalRingRadius, speed: 0.14, angles: pAngles, yOffset: 0 });
    }

    cats.forEach((cat, idx) => {
      const theme = inferThemeFromCategory(cat, idx);
      const accentHex = resolveCategoryColor(cat, idx);
      const accentColor = new THREE.Color(accentHex);
      const orbR = Math.max(11.8, Number(cat.orbit_radius) || 13.8) + (activeMode === 'overview' ? 2.4 : 1.8);
      const deg = Number.isFinite(Number(cat.orbit_angle)) ? Number(cat.orbit_angle) : (idx / catCount) * 360;
      const rad = (deg * Math.PI) / 180;
      const elev = activeMode === 'galaxy' ? Math.sin(idx * 1.4) * 1.65 : Math.sin(idx * 1.4) * 0.35;
      const hubPos = new THREE.Vector3(Math.cos(rad) * orbR, elev, Math.sin(rad) * orbR);

      // Subtle Transparent Category Boundary Disc + Glowing Category Ring
      const zoneRadius = 4.6;
      const boundaryDisc = new THREE.Mesh(
        new THREE.CircleGeometry(zoneRadius, 48),
        new THREE.MeshBasicMaterial({
          color: accentColor,
          transparent: true,
          opacity: 0.065,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      boundaryDisc.rotation.x = -Math.PI / 2;
      boundaryDisc.position.set(hubPos.x, hubPos.y - 0.55, hubPos.z);
      boundaryGroup.add(boundaryDisc);

      const boundaryRim = new THREE.Mesh(
        new THREE.TorusGeometry(zoneRadius, 0.035, 10, 64),
        new THREE.MeshStandardMaterial({
          color: accentColor,
          emissive: accentColor,
          emissiveIntensity: 1.1,
          transparent: true,
          opacity: 0.72
        })
      );
      boundaryRim.rotation.x = Math.PI / 2;
      boundaryRim.position.set(hubPos.x, hubPos.y - 0.52, hubPos.z);
      ringsGroup.add(boundaryRim);

      // Hub Group (Central Category Beacon + Large Heading Banner)
      const hubGroup = new THREE.Group();
      hubGroup.position.copy(hubPos);

      const beaconMat = new THREE.MeshStandardMaterial({
        color: 0x17191e,
        emissive: accentColor,
        emissiveIntensity: 1.05,
        metalness: 0.75,
        roughness: 0.2
      });
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.76, 1), beaconMat);
      beacon.userData.hubId = Number(cat.id);

      const childCount = skills.filter((s) => Number(s.category_id) === Number(cat.id)).length;
      const labelTex = createTextLabelTexture(cat.name, `${childCount} Skills`, accentHex, true, maxAniso);
      const labelSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex, transparent: true, depthWrite: false }));
      labelSprite.position.set(0, 2.15, 0);
      labelSprite.scale.set(5.4, 1.15, 1);

      hubGroup.add(beacon, labelSprite);
      galaxyRoot.add(hubGroup);

      hubNodes.push({
        uid: `hub-${cat.id}`,
        cat,
        theme,
        accentHex,
        hubAngleRad: rad,
        group: hubGroup,
        pickMesh: beacon,
        labelSprite,
        boundaryDisc,
        boundaryRim,
        basePos: hubPos,
        beaconMat
      });
    });

    // 2. Place Individual Skill Planets around their Category Hub with balanced spacing (Zero Overlap!)
    hubNodes.forEach((hub, hIdx) => {
      const children = skills.filter((s) => Number(s.category_id) === Number(hub.cat.id));
      const count = Math.max(1, children.length);

      children.forEach((sk, sIdx) => {
        const sizeScale = Number.isFinite(Number(sk.planet_size)) && Number(sk.planet_size) > 0 ? Number(sk.planet_size) : 1.05;
        const glowMult = Number.isFinite(Number(sk.glow_intensity)) && Number(sk.glow_intensity) > 0 ? Number(sk.glow_intensity) : 1.08;

        // Fan nodes cleanly around hub so labels stay spaced apart & never overlap adjacent categories
        const evenlySpacedDeg = (sIdx / count) * 360 + (hIdx % 2) * 28;
        const angleDeg = evenlySpacedDeg;
        const rad = (angleDeg * Math.PI) / 180;
        const tierR = count >= 5 ? (sIdx % 2 === 0 ? 3.15 : 4.25) : 3.45;
        const yWave = activeMode === 'galaxy' ? Math.sin(rad * 2 + hIdx) * 0.95 : (sIdx % 2 === 0 ? 0.25 : -0.2);

        const basePos = new THREE.Vector3(
          hub.basePos.x + Math.cos(rad) * tierR,
          hub.basePos.y + yWave,
          hub.basePos.z + Math.sin(rad) * tierR
        );

        const skillGroup = new THREE.Group();
        skillGroup.position.copy(basePos);

        const object3d = createSkillObject3D(hub.theme, hub.accentHex, sizeScale * 0.84, glowMult, isSoftwareGl);
        skillGroup.add(object3d);

        // Generous hit sphere for effortless mouse & touch selection
        const pickMesh = new THREE.Mesh(
          new THREE.SphereGeometry(Math.max(0.95, 1.05 * sizeScale), 10, 10),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        pickMesh.userData.skillId = String(sk.id);
        skillGroup.add(pickMesh);

        // Soft outer neon glow sprite tinted in Category Colour
        const haloMat = new THREE.SpriteMaterial({
          map: glowSpriteTex,
          color: new THREE.Color(hub.accentHex),
          transparent: true,
          opacity: 0.46 * Math.min(1.4, glowMult),
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const haloSprite = new THREE.Sprite(haloMat);
        haloSprite.scale.setScalar(2.85 * sizeScale);
        skillGroup.add(haloSprite);

        // Icon Badge above Node
        const badgeTex = createSkillIconBadgeTexture(sk.icon_name || hub.cat.icon_name, sk.icon_url, hub.accentHex, maxAniso);
        const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthWrite: false });
        const badgeSprite = new THREE.Sprite(badgeMat);
        badgeSprite.position.set(0, 1.05 * sizeScale, 0);
        badgeSprite.scale.set(0.84, 0.84, 1);
        skillGroup.add(badgeSprite);

        // Crisp Readable Skill Name below/beside Node
        const lblTex = createTextLabelTexture(sk.name, '', hub.accentHex, false, maxAniso);
        const lblMat = new THREE.SpriteMaterial({ map: lblTex, transparent: true, opacity: 0.96, depthWrite: false });
        const labelSprite = new THREE.Sprite(lblMat);
        labelSprite.position.set(0, -1.08 * sizeScale, 0);
        labelSprite.scale.set(3.55, 0.68, 1);
        skillGroup.add(labelSprite);

        galaxyRoot.add(skillGroup);

        skillNodes.push({
          uid: `sk-${sk.id}`,
          skill: sk,
          cat: hub.cat,
          accentHex: hub.accentHex,
          hubUid: hub.uid,
          meshGroup: skillGroup,
          object3d,
          pickMesh,
          haloSprite,
          haloMat,
          badgeSprite,
          badgeMat,
          labelSprite,
          lblMat,
          basePos,
          phase: hIdx * 1.3 + sIdx * 0.85,
          sizeScale,
          glowMult,
          connectedUids: new Set([hub.uid])
        });
      });
    });

    // 3. Build Colourful Curved Bézier Connections + Animated Pulse Sprites
    const addEdge = (fromUid, toUid, posA, posB, kind, hexColor, baseOpacity, withPulse) => {
      const mid = posA.clone().add(posB).multiplyScalar(0.5);
      mid.y += kind === 'core' ? 1.15 : kind === 'synergy' ? 1.65 : 0.72;
      const curve = new THREE.QuadraticBezierCurve3(posA.clone(), mid, posB.clone());
      const pts = curve.getPoints(28);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const col = new THREE.Color(hexColor);
      const mat = new THREE.LineBasicMaterial({
        color: col,
        transparent: true,
        opacity: baseOpacity
      });
      const line = new THREE.Line(geo, mat);
      connectionsGroup.add(line);

      let pulseMesh = null;
      if (withPulse) {
        pulseMesh = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowSpriteTex,
            color: col,
            transparent: true,
            opacity: 0.92,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        );
        pulseMesh.scale.setScalar(0.48);
        connectionsGroup.add(pulseMesh);
      }

      edgeRecords.push({
        line,
        mat,
        baseOpacity,
        baseColor: col.clone(),
        fromUid,
        toUid,
        kind,
        curve,
        pulseMesh,
        pulseSpeed: 0.24 + (edgeRecords.length % 5) * 0.04,
        pulseOffset: (edgeRecords.length * 0.17) % 1
      });
    };

    // SA Core -> Category Hubs (each in its category's vibrant accent colour!)
    const origin = new THREE.Vector3(0, 0, 0);
    hubNodes.forEach((hub) => {
      addEdge('core', hub.uid, origin, hub.basePos, 'core', hub.accentHex, 0.58, true);
    });

    // Hub -> Child Skill Planets (curved spokes in category accent colour)
    skillNodes.forEach((node) => {
      const hub = hubNodes.find((h) => h.uid === node.hubUid);
      if (hub) {
        addEdge(hub.uid, node.uid, hub.basePos, node.basePos, 'primary', hub.accentHex, 0.48, false);
      }
    });

    // Skill <-> Related Skills (subtle cross-constellation synergy curves)
    const skillPairSeen = new Set();
    const linkSkills = (nodeA, nodeB) => {
      if (!nodeA || !nodeB || nodeA.uid === nodeB.uid) return;
      const key = [nodeA.uid, nodeB.uid].sort().join('::');
      if (skillPairSeen.has(key)) return;
      skillPairSeen.add(key);
      nodeA.connectedUids.add(nodeB.uid);
      nodeB.connectedUids.add(nodeA.uid);
      addEdge(nodeA.uid, nodeB.uid, nodeA.basePos, nodeB.basePos, 'synergy', nodeA.accentHex, 0.28, true);
    };

    skillNodes.forEach((node) => {
      const rels = Array.isArray(node.skill.relatedSkills) ? node.skill.relatedSkills : [];
      rels.forEach((ref) => {
        const peer = skillNodes.find(
          (cand) => String(cand.skill.id) === String(ref) || cand.skill.name.toLowerCase() === String(ref).toLowerCase()
        );
        if (peer) linkSkills(node, peer);
      });
    });

    SYNERGY_PAIRS.forEach(([aName, bName]) => {
      const nodeA = skillNodes.find((n) => n.skill.name.toLowerCase() === aName.toLowerCase());
      const nodeB = skillNodes.find((n) => n.skill.name.toLowerCase() === bName.toLowerCase());
      if (nodeA && nodeB) linkSkills(nodeA, nodeB);
    });

    renderCategoryBar();
    renderA11yStrip();
    updateFocusReadout();
    syncNodeStates();
    applyModeAndFxSettings();
    if (activeMode === 'diagram') renderCleanDiagram();
  }

  function applyModeAndFxSettings() {
    const in3d = activeMode !== 'diagram';
    if (stageEl) stageEl.classList.toggle('is-hidden', !in3d);
    if (diagramStageEl) diagramStageEl.classList.toggle('is-hidden', in3d);
    if (controlsBarEl) controlsBarEl.classList.toggle('is-hidden', !in3d);

    modeSwitchEl?.querySelectorAll('[data-mode]').forEach((btn) => {
      const active = btn.getAttribute('data-mode') === activeMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (hintBarEl) {
      hintBarEl.textContent =
        activeMode === 'overview'
          ? 'Overview Constellation: Click any category or skill node to inspect · Switch to 3D Galaxy or Clean Diagram anytime'
          : '3D Galaxy Mode: Drag to rotate · Click any planet or category hub to inspect · Pinch or +/- to zoom';
    }

    if (scene) {
      starsGroup.visible = universeFx.starsEnabled !== false;
      starMat.opacity = activeMode === 'galaxy' ? 0.72 : 0.36;
      scene.fog.density = activeMode === 'galaxy' ? 0.0135 : 0.0065;
      ringsGroup.visible = universeFx.orbitalRingsEnabled !== false;
      connectionsGroup.visible = universeFx.connectionsEnabled !== false;
      radarGroup.visible = activeMode === 'galaxy' && universeFx.radarGridEnabled !== false;
      boundaryGroup.visible = activeMode === 'overview' || focusedCategoryId !== null;
      if (bloomPass) {
        bloomPass.enabled = universeFx.bloomEnabled !== false;
      }
      if (orbitBtn) {
        const orbitOn = activeMode === 'galaxy' && universeFx.autoRotate !== false && motionEnabled;
        orbitBtn.setAttribute('aria-pressed', String(orbitOn));
      }
    }

    if (in3d && webglAvailable && isInView) {
      resizeViewport();
      startLoop();
    } else {
      stopLoop();
      if (!in3d) renderCleanDiagram();
    }
  }

  function syncNodeStates() {
    if (!scene) return;
    const activeSkillId = hoveredSkillId || selectedSkillId;
    const activeNode = activeSkillId ? skillNodes.find((n) => String(n.skill.id) === String(activeSkillId)) : null;

    skillNodes.forEach((node) => {
      const matchFilter = activeFilter === 'all' || node.skill.level === activeFilter;
      const matchCat = focusedCategoryId === null || Number(node.cat.id) === Number(focusedCategoryId);
      const isSelected = String(node.skill.id) === String(selectedSkillId);
      const isHovered = String(node.skill.id) === String(hoveredSkillId);
      const isPeer = activeNode ? activeNode.connectedUids.has(node.uid) : false;

      let dimmed = !matchFilter || !matchCat;
      if (!dimmed && (hoveredSkillId || selectedSkillId) && activeNode && !isSelected && !isHovered && !isPeer) {
        dimmed = true;
      }

      node.isSelected = isSelected;
      node.isHovered = isHovered;
      node.isDimmed = dimmed;

      node.badgeMat.opacity = dimmed ? 0.28 : 0.98;
      // Keep labels clearly visible in Overview & Galaxy without requiring hover!
      node.lblMat.opacity = dimmed ? 0.25 : 0.98;
      node.haloMat.opacity = isSelected || isHovered ? 0.96 : dimmed ? 0.12 : 0.48 * Math.min(1.4, node.glowMult);
    });

    hubNodes.forEach((hub) => {
      const activeHubMatch = focusedCategoryId === null || Number(hub.cat.id) === Number(focusedCategoryId);
      hub.labelSprite.material.opacity = activeHubMatch ? 1.0 : 0.3;
      hub.beaconMat.emissiveIntensity = activeHubMatch ? 1.15 : 0.28;
      if (hub.boundaryDisc) hub.boundaryDisc.material.opacity = activeHubMatch ? 0.08 : 0.02;
      if (hub.boundaryRim) hub.boundaryRim.material.opacity = activeHubMatch ? 0.78 : 0.16;
    });

    const activeUid = activeNode ? activeNode.uid : focusedCategoryId !== null ? `hub-${focusedCategoryId}` : null;
    edgeRecords.forEach((edge) => {
      const touchesActive = activeUid && (edge.fromUid === activeUid || edge.toUid === activeUid);
      const touchesFocusedHub =
        focusedCategoryId !== null &&
        skillNodes.some(
          (n) =>
            Number(n.cat.id) === Number(focusedCategoryId) &&
            (edge.fromUid === n.uid || edge.toUid === n.uid)
        );
      if (touchesActive || touchesFocusedHub) {
        edge.mat.opacity = 0.96;
        if (edge.pulseMesh) edge.pulseMesh.visible = true;
      } else {
        edge.mat.opacity = activeUid ? edge.baseOpacity * 0.24 : edge.baseOpacity;
        if (edge.pulseMesh) edge.pulseMesh.visible = !activeUid;
      }
    });
  }

  /* =========================================================================
     RAYCASTING & POINTER INTERACTIONS (3D CANVAS)
     ========================================================================= */
  if (canvasEl && scene && camera) {
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const pointerPlaneHit = new THREE.Vector3();
    const pointerMathPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    let pointerDownXY = { x: 0, y: 0 };

    const updatePointerNdc = (clientX, clientY) => {
      const rect = canvasEl.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      return rect;
    };

    canvasEl.addEventListener('pointermove', (e) => {
      if (activeMode === 'diagram') return;
      const rect = updatePointerNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(pointerMathPlane, pointerPlaneHit)) {
        pointerLight.position.set(
          THREE.MathUtils.clamp(pointerPlaneHit.x, -18, 18),
          4.2,
          THREE.MathUtils.clamp(pointerPlaneHit.z, -18, 18)
        );
      }

      const pickables = [...skillNodes.map((n) => n.pickMesh), ...hubNodes.map((h) => h.pickMesh)];
      const hits = raycaster.intersectObjects(pickables, false);
      const hitSkillId = hits.find((h) => h.object.userData.skillId)?.object.userData.skillId || null;

      if (hitSkillId !== hoveredSkillId) {
        hoveredSkillId = hitSkillId;
        syncNodeStates();
      }

      canvasEl.classList.toggle('is-hovering-planet', Boolean(hits.length));

      if (tooltipEl) {
        if (hitSkillId) {
          const node = skillNodes.find((n) => String(n.skill.id) === String(hitSkillId));
          if (node) {
            const st = node.skill.learning_status || (node.skill.level === 'learning' ? 'Learning' : 'Practicing');
            tooltipEl.style.setProperty('--tip-accent', node.accentHex);
            tooltipEl.innerHTML = `
              <span class="su-tooltip__cat">${esc(node.cat.name)}</span>
              <span class="su-tooltip__name">${esc(node.skill.name)}</span>
              <span class="su-tooltip__status">${esc(st)} &middot; Click to inspect</span>
            `;
            tooltipEl.style.left = `${Math.min(rect.width - 180, Math.max(16, e.clientX - rect.left))}px`;
            tooltipEl.style.top = `${Math.min(rect.height - 40, Math.max(40, e.clientY - rect.top))}px`;
            tooltipEl.classList.add('is-visible');
            tooltipEl.setAttribute('aria-hidden', 'false');
          }
        } else {
          tooltipEl.classList.remove('is-visible');
          tooltipEl.setAttribute('aria-hidden', 'true');
        }
      }
    });

    canvasEl.addEventListener('pointerleave', () => {
      hoveredSkillId = null;
      canvasEl.classList.remove('is-hovering-planet');
      if (tooltipEl) {
        tooltipEl.classList.remove('is-visible');
        tooltipEl.setAttribute('aria-hidden', 'true');
      }
      syncNodeStates();
    });

    canvasEl.addEventListener('pointerdown', (e) => {
      pointerDownXY = { x: e.clientX, y: e.clientY };
    });

    canvasEl.addEventListener('pointerup', (e) => {
      if (activeMode === 'diagram') return;
      const dist = Math.hypot(e.clientX - pointerDownXY.x, e.clientY - pointerDownXY.y);
      if (dist > 8) return;
      updatePointerNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const pickables = [...skillNodes.map((n) => n.pickMesh), ...hubNodes.map((h) => h.pickMesh)];
      const hits = raycaster.intersectObjects(pickables, false);
      if (!hits.length) return;
      const obj = hits[0].object;
      if (obj.userData.skillId) {
        focusSkillPlanet(obj.userData.skillId);
      } else if (obj.userData.hubId) {
        focusCategoryGalaxy(obj.userData.hubId, true);
      }
    });

    canvasEl.addEventListener('dblclick', (e) => {
      if (activeMode === 'diagram') return;
      updatePointerNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hubNodes.map((h) => h.pickMesh), false);
      if (hits.length && hits[0].object.userData.hubId) {
        focusCategoryGalaxy(hits[0].object.userData.hubId, true);
      } else {
        resetCameraOverview(true);
      }
    });
  }

  /* =========================================================================
     DOM UI LISTENERS (MODE SELECTOR, LEGEND, CLEAN DIAGRAM, CONTROLS, KEYS)
     ========================================================================= */
  function setMode(nextMode) {
    if (!['overview', 'galaxy', 'diagram'].includes(nextMode)) return;
    if (!webglAvailable && nextMode !== 'diagram') return;
    const prevMode = activeMode;
    activeMode = nextMode;
    updateFocusReadout();
    if (prevMode !== nextMode) {
      if (nextMode !== 'diagram') {
        rebuildUniverse();
        if (focusedCategoryId !== null) {
          focusCategoryGalaxy(focusedCategoryId, false);
        } else {
          flyCameraTo(nextMode === 'galaxy' ? GALAXY_CAM : OVERVIEW_CAM, OVERVIEW_TARGET);
        }
      }
      applyModeAndFxSettings();
    }
  }

  if (modeSwitchEl) {
    modeSwitchEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mode]');
      if (!btn || btn.disabled) return;
      setMode(btn.getAttribute('data-mode'));
    });
  }

  if (catBarEl) {
    catBarEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat-id]');
      if (!btn) return;
      const cid = btn.getAttribute('data-cat-id');
      if (cid === 'all' || Number(cid) === Number(focusedCategoryId)) {
        resetCameraOverview(true);
      } else {
        focusCategoryGalaxy(Number(cid), true);
      }
    });
  }

  if (diagramCoreBtn) {
    diagramCoreBtn.addEventListener('click', () => resetCameraOverview(true));
  }

  if (diagramGridEl) {
    diagramGridEl.addEventListener('click', (e) => {
      const skBtn = e.target.closest('[data-diag-skill]');
      if (skBtn) {
        focusSkillPlanet(skBtn.getAttribute('data-diag-skill'));
        return;
      }
      const catBtn = e.target.closest('[data-diag-cat-btn]');
      if (catBtn) {
        const cid = Number(catBtn.getAttribute('data-diag-cat-btn'));
        if (cid === Number(focusedCategoryId)) {
          resetCameraOverview(true);
        } else {
          focusCategoryGalaxy(cid, true);
        }
      }
    });

    diagramGridEl.addEventListener('pointerover', (e) => {
      const skBtn = e.target.closest('[data-diag-skill]');
      const sid = skBtn ? skBtn.getAttribute('data-diag-skill') : null;
      if (sid !== hoveredDiagramSkillId) {
        hoveredDiagramSkillId = sid;
        drawDiagramSvgConnections();
      }
    });
    diagramGridEl.addEventListener('pointerleave', () => {
      if (hoveredDiagramSkillId !== null) {
        hoveredDiagramSkillId = null;
        drawDiagramSvgConnections();
      }
    });
  }

  if (a11yStripEl) {
    a11yStripEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-jump-skill]');
      if (!btn) return;
      focusSkillPlanet(btn.getAttribute('data-jump-skill'));
    });
  }

  document.getElementById('suZoomIn')?.addEventListener('click', () => {
    if (!camera || !controls) return;
    const dir = controls.target.clone().sub(camera.position);
    const dist = dir.length();
    if (dist > controls.minDistance + 0.6) {
      flyCameraTo(camera.position.clone().addScaledVector(dir.normalize(), Math.min(3.5, dist - controls.minDistance)), controls.target);
    }
  });

  document.getElementById('suZoomOut')?.addEventListener('click', () => {
    if (!camera || !controls) return;
    const dir = camera.position.clone().sub(controls.target);
    const dist = dir.length();
    if (dist < controls.maxDistance - 0.6) {
      flyCameraTo(camera.position.clone().addScaledVector(dir.normalize(), Math.min(3.8, controls.maxDistance - dist)), controls.target);
    }
  });

  if (wheelBtn && controls) {
    wheelBtn.addEventListener('click', () => {
      wheelZoomEnabled = !wheelZoomEnabled;
      controls.enableZoom = wheelZoomEnabled;
      wheelBtn.setAttribute('aria-pressed', String(wheelZoomEnabled));
    });
  }

  if (orbitBtn) {
    orbitBtn.addEventListener('click', () => {
      universeFx.autoRotate = universeFx.autoRotate === false;
      if (activeMode === 'overview' && universeFx.autoRotate) {
        setMode('galaxy');
      } else {
        applyModeAndFxSettings();
      }
    });
  }

  document.getElementById('suResetView')?.addEventListener('click', () => {
    resetCameraOverview(true);
  });

  document.addEventListener('click', (e) => {
    const tab = e.target.closest && e.target.closest('#skills .filter-tab');
    if (!tab) return;
    activeFilter = tab.dataset.filter || 'all';
    updateFocusReadout();
    renderA11yStrip();
    syncNodeStates();
    if (activeMode === 'diagram') renderCleanDiagram();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && holoPanelEl?.classList.contains('is-open')) {
      closeHoloPanel(true);
    }
  });

  /* =========================================================================
     RESIZE, INTERSECTION OBSERVER & SOFTWARE-SAFE RENDER LOOP
     ========================================================================= */
  function resizeViewport() {
    if (activeMode === 'diagram') {
      drawDiagramSvgConnections();
      return;
    }
    if (!stageEl || !renderer || !camera) return;
    const w = Math.max(280, stageEl.clientWidth);
    const h = Math.max(280, stageEl.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (composer) composer.setSize(w, h);
    if (bloomPass) bloomPass.resolution.set(w, h);
  }

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(resizeViewport);
    ro.observe(stageEl);
    ro.observe(diagramStageEl);
  } else {
    window.addEventListener('resize', resizeViewport);
  }

  const _vecScratch = new THREE.Vector3();
  const _vecCamDir = new THREE.Vector3();
  let lastTime = performance.now();
  let elapsedSim = 0;
  let rafId = 0;
  let timerId = 0;

  function renderFrame() {
    if (!renderer || !scene || !camera) return;
    if (composer && !isSoftwareGl && universeFx.bloomEnabled !== false) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
  }

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      timerId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (!isInView || document.hidden || activeMode === 'diagram') {
        gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        timerId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        timerId = window.setTimeout(cb, 80);
      }
    };
    timerId = window.setTimeout(poll, 5);
  }

  function tick(now) {
    if (!isInView || document.hidden || !webglAvailable || activeMode === 'diagram') {
      rafId = 0;
      return;
    }

    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
    lastTime = now;
    const speedMult = motionEnabled ? Number(universeFx.orbitSpeed || 1.0) : 0;
    const simDt = rawDt * speedMult;
    elapsedSim += simDt;

    if (motionEnabled) {
      innerCore.rotation.y += simDt * 0.45;
      innerCore.rotation.x += simDt * 0.22;
      outerShell.rotation.y -= simDt * 0.16;
      gyroRing1.rotation.z += simDt * 0.5;
      gyroRing2.rotation.z -= simDt * 0.36;
      const pulse = 1 + Math.sin(elapsedSim * 2.4) * 0.055;
      coreHalo.scale.setScalar(7.4 * pulse);
      coreLight.intensity = 3.5 + Math.sin(elapsedSim * 2.4) * 0.7;
      radarSweepUniforms.uTime.value = elapsedSim;

      // Auto-orbit gently in 3D Galaxy mode; Overview stays upright and easy to read!
      if (
        activeMode === 'galaxy' &&
        universeFx.autoRotate !== false &&
        !isCameraTransitioning &&
        focusedCategoryId === null &&
        !selectedSkillId &&
        !isSoftwareGl
      ) {
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.42 * speedMult;
      } else {
        controls.autoRotate = false;
      }
    } else {
      controls.autoRotate = false;
    }

    if (motionEnabled && starsGroup.visible) {
      starsGroup.rotation.y += simDt * (activeMode === 'galaxy' ? 0.016 : 0.005);
    }

    if (motionEnabled && ringsGroup.visible) {
      for (let r = 0; r < ringParticleRecords.length; r += 1) {
        const rec = ringParticleRecords[r];
        const attr = rec.points.geometry.attributes.position;
        for (let i = 0; i < rec.angles.length; i += 1) {
          rec.angles[i] += simDt * rec.speed;
          const a = rec.angles[i];
          attr.setXYZ(i, Math.cos(a) * rec.radius, rec.yOffset, Math.sin(a) * rec.radius);
        }
        attr.needsUpdate = true;
      }
    }

    for (let i = 0; i < skillNodes.length; i += 1) {
      const node = skillNodes[i];
      const bobAmp = activeMode === 'galaxy' ? 0.2 : 0.08;
      const bobY = motionEnabled ? Math.sin(elapsedSim * 1.4 + node.phase) * bobAmp : 0;
      _vecScratch.copy(node.basePos);
      _vecScratch.y += bobY;

      if (node.isHovered || node.isSelected) {
        _vecCamDir.copy(camera.position).sub(node.basePos).normalize();
        _vecScratch.addScaledVector(_vecCamDir, 0.34);
        node.meshGroup.scale.setScalar(THREE.MathUtils.damp(node.meshGroup.scale.x, 1.18, 8, rawDt));
      } else {
        const sTarget = node.isDimmed ? 0.84 : 1.0;
        node.meshGroup.scale.setScalar(THREE.MathUtils.damp(node.meshGroup.scale.x, sTarget, 8, rawDt));
      }

      node.meshGroup.position.lerp(_vecScratch, 0.16);
      if (motionEnabled && node.object3d.userData.spinTarget) {
        node.object3d.userData.spinTarget.rotation.y += simDt * 0.65;
        node.object3d.userData.spinTarget.rotation.x += simDt * 0.22;
      }
    }

    if (motionEnabled && connectionsGroup.visible) {
      for (let e = 0; e < edgeRecords.length; e += 1) {
        const edge = edgeRecords[e];
        if (!edge.pulseMesh || !edge.pulseMesh.visible) continue;
        const u = (elapsedSim * edge.pulseSpeed + edge.pulseOffset) % 1;
        edge.curve.getPoint(u, _vecScratch);
        edge.pulseMesh.position.copy(_vecScratch);
      }
    }

    if (fxBurstLife > 0) {
      fxBurstLife = Math.max(0, fxBurstLife - rawDt * 1.55);
      const tInv = 1 - fxBurstLife;
      shockRing.scale.setScalar(0.5 + tInv * 3.8);
      shockRing.lookAt(camera.position);
      shockRingMat.opacity = fxBurstLife * 0.85;

      const bAttr = burstGeo.attributes.position;
      for (let b = 0; b < BURST_COUNT; b += 1) {
        bAttr.setXYZ(
          b,
          bAttr.getX(b) + burstVel[b].x * rawDt,
          bAttr.getY(b) + burstVel[b].y * rawDt,
          bAttr.getZ(b) + burstVel[b].z * rawDt
        );
      }
      bAttr.needsUpdate = true;
      burstMat.opacity = fxBurstLife;

      if (fxBurstLife <= 0) {
        shockRing.visible = false;
        burstPoints.visible = false;
      }
    }

    if (isCameraTransitioning) {
      const dampLambda = 4.4;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, dampLambda, rawDt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, dampLambda, rawDt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, dampLambda, rawDt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, ctrlGoalTarget.x, dampLambda, rawDt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, ctrlGoalTarget.y, dampLambda, rawDt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, ctrlGoalTarget.z, dampLambda, rawDt);
      if (camera.position.distanceToSquared(camGoalPos) < 0.012 && controls.target.distanceToSquared(ctrlGoalTarget) < 0.008) {
        isCameraTransitioning = false;
      }
    }

    controls.update();
    renderFrame();

    if (isSoftwareGl) {
      afterDraw(() => {
        if (isInView && !document.hidden && activeMode !== 'diagram') {
          rafId = window.requestAnimationFrame(tick);
        } else {
          rafId = 0;
        }
      });
    } else {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function startLoop() {
    if (!isInView || document.hidden || rafId || !webglAvailable || activeMode === 'diagram') return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (timerId) {
      window.clearTimeout(timerId);
      timerId = 0;
    }
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((entry) => entry.isIntersecting);
        if (isInView && activeMode !== 'diagram') {
          resizeViewport();
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.04 }
    );
    io.observe(mount);
  } else {
    isInView = true;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLoop();
    } else if (isInView && activeMode !== 'diagram') {
      startLoop();
    }
  });

  // Initial Build
  rebuildUniverse();
  if (isInView && activeMode !== 'diagram') {
    renderFrame();
    startLoop();
  }

  const api = {
    setData(categories, skills, projects, animations) {
      if (Array.isArray(categories) && categories.length && Array.isArray(skills)) {
        dataState = {
          categories,
          skills,
          projects: Array.isArray(projects) ? projects : dataState.projects
        };
      }
      if (animations && typeof animations === 'object') {
        if (animations.skillsUniverse) {
          universeFx = { ...DEFAULT_UNIVERSE_FX, ...animations.skillsUniverse };
        }
        if (typeof animations.characterMotion === 'boolean') {
          motionEnabled = !prefersReducedMotion && animations.characterMotion !== false;
        }
      }
      rebuildUniverse();
      if (isInView && activeMode !== 'diagram') renderFrame();
    },
    setFilter(filter) {
      activeFilter = filter || 'all';
      updateFocusReadout();
      renderA11yStrip();
      syncNodeStates();
      if (activeMode === 'diagram') renderCleanDiagram();
      else if (isInView) renderFrame();
    },
    setSettings(animations) {
      if (!animations || typeof animations !== 'object') return;
      if (animations.skillsUniverse) {
        universeFx = { ...DEFAULT_UNIVERSE_FX, ...animations.skillsUniverse };
      }
      if (typeof animations.characterMotion === 'boolean') {
        motionEnabled = !prefersReducedMotion && animations.characterMotion !== false;
      }
      applyModeAndFxSettings();
      if (isInView && activeMode !== 'diagram') renderFrame();
    },
    setMotionEnabled(flag) {
      motionEnabled = !prefersReducedMotion && flag !== false;
      applyModeAndFxSettings();
    },
    setMode,
    focusCategory: (id) => focusCategoryGalaxy(id, true),
    focusSkill: focusSkillPlanet,
    resetView: () => resetCameraOverview(true)
  };

  window.__SA_SKILL_CONSTELLATION__ = api;
  window.__SA_SKILL_UNIVERSE__ = api;
})();
