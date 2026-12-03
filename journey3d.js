import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

const DEFAULT_MILESTONES = [
  {
    id: 'about',
    num: '01',
    title: 'About Me',
    subtitle: 'B.Tech Computer Engineering',
    dateLabel: 'Foundation',
    location: 'PVPIT Pune',
    shortDesc: 'Curious Mind. Creative Builder. Lifelong Learner.',
    accentHex: 0xdc263b,
    iconName: 'user',
    imageUrl: '',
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
    dateLabel: 'Core Stack',
    location: 'PVPIT Pune',
    shortDesc: 'Languages, Web Craft & Core CS Foundations',
    accentHex: 0xb8c4d1,
    iconName: 'code',
    imageUrl: '',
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
    dateLabel: 'Active Builds',
    location: 'GitHub',
    shortDesc: 'Ideas Turned Into Interactive Products',
    accentHex: 0xdc263b,
    iconName: 'folder',
    imageUrl: '',
    summary:
      'Hands-on builds combining structured web architecture, AI-powered learning concepts, and responsive design systems.',
    highlights: [
      'Family Tree Showcase (HTML, CSS, JS) — Multi-generational lineage explorer preserving family history.',
      'AI Study Buddy (Python, Machine Learning, AI) — Intelligent learning companion concept for active recall and revision.',
      'Personal Developer Portfolio (HTML, CSS, JS) — Editorial grid-paper aesthetic + interactive 3D journey.'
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
    dateLabel: 'Ongoing',
    location: 'Pune, India',
    shortDesc: 'Project-Driven Engineering & UI/UX Practice',
    accentHex: 0xdc263b,
    iconName: 'briefcase',
    imageUrl: '',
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
    dateLabel: '2024 – Present',
    location: 'PVPIT Pune',
    shortDesc: 'Consistent Growth Across Core Domains',
    accentHex: 0xb8c4d1,
    iconName: 'award',
    imageUrl: '',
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
    dateLabel: 'Learning Tracks',
    location: 'PVPIT Pune',
    shortDesc: 'Structured CS & Emerging Tech Readiness',
    accentHex: 0xdc263b,
    iconName: 'certificate',
    imageUrl: '',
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
    dateLabel: 'Available',
    location: 'Pune, India',
    shortDesc: 'Open for Collaborations & Opportunities',
    accentHex: 0xdc263b,
    iconName: 'mail',
    imageUrl: '',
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

function parseAccentHex(raw, fallback = 0xdc263b) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/^#/, '');
    if (/^[0-9a-f]{6}$/i.test(cleaned)) {
      return Number.parseInt(cleaned, 16);
    }
  }
  return fallback;
}

function normalizeMilestoneList(list) {
  if (!Array.isArray(list) || list.length === 0) return DEFAULT_MILESTONES.slice();
  return list.map((item, idx) => {
    const highlights = Array.isArray(item.highlights)
      ? item.highlights.map(String).filter(Boolean)
      : [];
    const tags = Array.isArray(item.tags) ? item.tags.map(String).filter(Boolean) : [];
    const fallbackAccent = idx % 3 === 1 ? 0xb8c4d1 : 0xdc263b;
    return {
      id: String(item.slug || item.id || `milestone-${idx + 1}`),
      num: String(idx + 1).padStart(2, '0'),
      title: String(item.title || `Milestone ${idx + 1}`),
      subtitle: String(item.subtitle || item.date_label || item.dateLabel || ''),
      dateLabel: String(item.date_label || item.dateLabel || ''),
      location: String(item.location || ''),
      shortDesc: String(item.short_desc || item.shortDesc || item.summary || ''),
      accentHex: parseAccentHex(item.accent_hex ?? item.accentHex, fallbackAccent),
      iconName: String(item.icon_name || item.iconName || '').toLowerCase().trim(),
      imageUrl: String(item.image_url || item.imageUrl || '').trim(),
      summary: String(item.summary || item.short_desc || item.shortDesc || ''),
      highlights: highlights.length
        ? highlights
        : [String(item.summary || item.short_desc || item.title || '')],
      tags,
      sectionHref: String(item.section_href || item.sectionHref || '#journey'),
      sectionLabel: String(item.section_label || item.sectionLabel || 'Explore Section')
    };
  });
}

// Staircase dimensional constants (right-handed Y-up)
const STEP_DX = 3.25;
const STEP_DZ = -0.92;
const STEP_RISE = 0.80;
const BASE_TOP_Y = 1.78;
const DECK_W = 2.74;
const DECK_D = 2.40;
const DECK_THICK = 0.24;
const STAND_OFFSET_X = -0.62;
const STAND_OFFSET_Z = 0.42;

// Character articulated rig dimensions (sole bottom strictly at root local y = 0)
const THIGH_LEN = 0.25;
const SHIN_LEN = 0.22;
const FOOT_H = 0.09;
const HIP_NEUTRAL_Y = THIGH_LEN + SHIN_LEN + FOOT_H; // 0.56

const OVERVIEW_CAM = new THREE.Vector3(-4.6, 9.4, 20.8);
const OVERVIEW_TARGET = new THREE.Vector3(0.2, 3.2, -0.2);

const VIEW_PRESETS = {
  overview: { offset: new THREE.Vector3(-4.6, 5.8, 20.6) },
  side: { offset: new THREE.Vector3(0.0, 2.6, 17.6) },
  low: { offset: new THREE.Vector3(-6.2, -0.2, 11.4) },
  aerial: { offset: new THREE.Vector3(-1.4, 14.5, 11.8) }
};

const FOCUS_CAMERA_OFFSET = new THREE.Vector3(-2.5, 2.35, 8.6);

// Pre-allocated scratch math helpers (zero per-frame allocations)
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();
const _viewOffset = new THREE.Vector3();
const _trailPos = new THREE.Vector3();
const _trailTan = new THREE.Vector3();
const _trailSide = new THREE.Vector3();
const _trailUp = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);
const _jumpStart = new THREE.Vector3();
const _jumpEnd = new THREE.Vector3();
const _charPos = new THREE.Vector3();
const _trackAnchor = new THREE.Vector3();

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

/**
 * Builds a beveled rounded-rectangle slab whose top face is normalized to y = 0
 * and whose bottom extends down to y = -totalThickness.
 */
function createBeveledSlabGeometry(width, totalThickness, depth, cornerRadius = 0.14, bevel = 0.04) {
  const hw = Math.max(0.05, width / 2 - bevel);
  const hd = Math.max(0.05, depth / 2 - bevel);
  const r = Math.min(cornerRadius, hw * 0.48, hd * 0.48);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const coreDepth = Math.max(0.015, totalThickness - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: coreDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8
  });

  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  const maxY = geo.boundingBox ? geo.boundingBox.max.y : 0;
  geo.translate(0, -maxY, 0);
  geo.computeBoundingBox();
  geo.computeVertexNormals();
  return geo;
}

function createMonolithLabelTexture(milestone, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Deep charcoal metallic plaque background
  ctx.fillStyle = '#14161b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top bevel bar
  ctx.fillStyle = 'rgba(245, 247, 250, 0.045)';
  ctx.fillRect(0, 0, canvas.width, 66);

  // Crimson / Steel step index pill
  const isCrimson = milestone.accentHex !== 0xb8c4d1;
  ctx.fillStyle = isCrimson ? '#DC263B' : '#B8C4D1';
  ctx.fillRect(36, 36, 66, 34);

  ctx.fillStyle = isCrimson ? '#F5F7FA' : '#17191E';
  ctx.font = '700 22px "Oswald", Impact, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(milestone.num, 54, 53);

  // Optional Date badge on top right
  const badgeText = (milestone.dateLabel || 'STEP').toUpperCase();
  ctx.fillStyle = '#9AA2AE';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(badgeText, 116, 53, 360);

  // Main milestone title
  ctx.fillStyle = '#F5F7FA';
  ctx.font = '700 50px "Oswald", Impact, sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(milestone.title.toUpperCase(), 36, 102, 440);

  // Subtitle
  ctx.fillStyle = '#B8C4D1';
  ctx.font = '600 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(milestone.subtitle || '', 36, 174, 440);

  // Short tagline
  ctx.fillStyle = '#9AA2AE';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(milestone.shortDesc || '', 36, 218, 440);

  // Crimson illuminated accent hairline
  ctx.fillStyle = '#DC263B';
  ctx.fillRect(36, 286, 140, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso || 1);
  tex.needsUpdate = true;
  return tex;
}

function resolveIconVariant(index, iconName) {
  const map = {
    user: 0,
    code: 1,
    folder: 2,
    briefcase: 3,
    award: 4,
    certificate: 5,
    mail: 6,
    layers: 7,
    rocket: 8,
    shield: 9,
    cpu: 10,
    sparkles: 0
  };
  if (iconName && typeof map[iconName] === 'number') {
    return map[iconName];
  }
  return index % 7;
}

function createFloatingIcon(index, accentColor, iconName) {
  const group = new THREE.Group();
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xdc263b,
    emissive: 0xdc263b,
    emissiveIntensity: 0.5,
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
    color: 0x22252d,
    roughness: 0.35,
    metalness: 0.65
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.52,
    roughness: 0.2,
    metalness: 0.42
  });

  const variant = resolveIconVariant(index, iconName);

  if (variant === 0) {
    // Identity Core + Orbiting Ring
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), crimsonMat);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 16, 44), steelMat);
    ring1.rotation.x = Math.PI / 2.6;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 14, 36), darkMat);
    ring2.rotation.y = Math.PI / 3;
    const nodeA = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), steelMat);
    nodeA.position.set(0.62, 0, 0);
    const nodeB = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), crimsonMat);
    nodeB.position.set(-0.62, 0, 0);
    ring1.add(nodeA, nodeB);
    group.add(core, ring1, ring2);
  } else if (variant === 1) {
    // Code Brackets < />
    const leftTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.13), steelMat);
    leftTop.position.set(-0.42, 0.14, 0);
    leftTop.rotation.z = 0.62;
    const leftBot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.13), steelMat);
    leftBot.position.set(-0.42, -0.14, 0);
    leftBot.rotation.z = -0.62;

    const rightTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.13), steelMat);
    rightTop.position.set(0.42, 0.14, 0);
    rightTop.rotation.z = -0.62;
    const rightBot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.13), steelMat);
    rightBot.position.set(0.42, -0.14, 0);
    rightBot.rotation.z = 0.62;

    const slash = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 0.14), crimsonMat);
    slash.rotation.z = -0.32;

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.038, 12, 34), darkMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.36;
    group.add(leftTop, leftBot, rightTop, rightBot, slash, ring);
  } else if (variant === 2) {
    // Stacked App Plates
    for (let p = 0; p < 3; p += 1) {
      const mat = p === 1 ? crimsonMat : p === 0 ? steelMat : darkMat;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.86 - p * 0.1, 0.095, 0.66 - p * 0.07), mat);
      plate.position.set((p - 1) * 0.12, (p - 1) * 0.22, (p - 1) * 0.07);
      plate.rotation.y = 0.22 * p;
      group.add(plate);
    }
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), steelMat);
    orb.position.set(0.28, 0.42, 0.14);
    group.add(orb);
  } else if (variant === 3) {
    // Stylized Floating Developer Laptop
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.065, 0.6), darkMat);
    base.position.set(0, -0.16, 0.08);
    const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.2), steelMat);
    trackpad.position.set(0, -0.12, 0.2);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, -0.13, -0.22);
    lidPivot.rotation.x = -0.28;
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.58, 0.055), darkMat);
    screenFrame.position.set(0, 0.29, 0);
    const display = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.46, 0.02), crimsonMat);
    display.position.set(0, 0.29, 0.028);
    lidPivot.add(screenFrame, display);

    const floatingDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), steelMat);
    floatingDot.position.set(0.48, 0.44, 0.16);
    group.add(base, trackpad, lidPivot, floatingDot);
  } else if (variant === 4) {
    // Trophy Cup
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.16, 8), darkMat);
    plinth.position.y = -0.38;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.26, 12), steelMat);
    stem.position.y = -0.17;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.17, 0.42, 14), accentMat);
    cup.position.y = 0.16;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.036, 12, 24), steelMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.36;
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), crimsonMat);
    crown.position.y = 0.58;
    group.add(plinth, stem, cup, rim, crown);
  } else if (variant === 5) {
    // Hexagonal Crest Medallion
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.09, 6), steelMat);
    disc.rotation.x = Math.PI / 2;
    const innerSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.12, 18), crimsonMat);
    innerSeal.rotation.x = Math.PI / 2;
    const ribbonL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.055), crimsonMat);
    ribbonL.position.set(-0.16, -0.46, -0.02);
    ribbonL.rotation.z = 0.22;
    const ribbonR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.055), darkMat);
    ribbonR.position.set(0.16, -0.46, -0.02);
    ribbonR.rotation.z = -0.22;
    group.add(disc, innerSeal, ribbonL, ribbonR);
  } else if (variant === 6) {
    // Signal Beacon
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.31, 0), crimsonMat);
    const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.04, 14, 38), steelMat);
    orbit1.rotation.set(Math.PI / 3, Math.PI / 6, 0);
    const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.04, 14, 38), crimsonMat);
    orbit2.rotation.set(-Math.PI / 3, -Math.PI / 5, 0);
    const sat = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), steelMat);
    sat.position.set(0.56, 0, 0);
    orbit1.add(sat);
    group.add(core, orbit1, orbit2);
  } else if (variant === 7) {
    // Architectural Stacked Cubes (layers)
    for (let k = 0; k < 3; k += 1) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.56), k === 1 ? crimsonMat : steelMat);
      box.position.y = (k - 1) * 0.24;
      box.rotation.y = k * 0.35;
      group.add(box);
    }
  } else if (variant === 8) {
    // Launch Rocket
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.64, 14), steelMat);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 14), crimsonMat);
    nose.position.y = 0.46;
    const thr = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 12), crimsonMat);
    thr.rotation.x = Math.PI;
    thr.position.y = -0.42;
    group.add(body, nose, thr);
  } else if (variant === 9) {
    // Security Shield
    const outer = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), darkMat);
    outer.scale.set(0.95, 1.2, 0.35);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), crimsonMat);
    core.scale.set(0.9, 1.15, 0.45);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 12, 32), steelMat);
    group.add(outer, core, ring);
  } else {
    // AI / Compute Core (cpu)
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.14), darkMat);
    const die = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.18), crimsonMat);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.04, 12, 4), steelMat);
    frame.rotation.z = Math.PI / 4;
    group.add(chip, die, frame);
  }

  return group;
}

function createContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(4, 4, 7, 0.78)');
  grad.addColorStop(0.55, 'rgba(4, 4, 7, 0.36)');
  grad.addColorStop(1, 'rgba(4, 4, 7, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Articulated Cartoon Developer Rig
 * - Preserves hoodie, crimson accents, sneakers, glasses, spiky hair, mini laptop
 * - Adds hip -> knee -> ankle joints for exact sole-locked crouch & landing absorption
 * - Adds shoulder -> elbow arm joints for expressive jump & takeoff swing
 * - Adds floating/grounded dynamic contact shadow mesh
 */
function createDeveloperCharacter(contactTex, isSoftwareGl) {
  const root = new THREE.Group();
  const bodyRoot = new THREE.Group();
  root.add(bodyRoot);

  const shoeSoleMat = new THREE.MeshStandardMaterial({
    color: 0xf5f7fa,
    roughness: 0.65,
    metalness: 0.06
  });
  const shoeUpperMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c22,
    roughness: 0.4,
    metalness: 0.2
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x262934,
    roughness: 0.84,
    metalness: 0.05
  });
  const hoodieMat = new THREE.MeshStandardMaterial({
    color: 0x17191e,
    roughness: 0.78,
    metalness: 0.1
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xdc263b,
    emissive: 0xdc263b,
    emissiveIntensity: 0.42,
    roughness: 0.28,
    metalness: 0.35
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf1c29b,
    roughness: 0.58,
    metalness: 0.03
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x101116,
    roughness: 0.85,
    metalness: 0.06
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xb8c4d1,
    roughness: 0.2,
    metalness: 0.85
  });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x181a24,
    roughness: 0.08,
    metalness: 0.32,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });
  const laptopMat = new THREE.MeshStandardMaterial({
    color: 0xd0d8e3,
    roughness: 0.22,
    metalness: 0.86
  });
  const screenGlowMat = new THREE.MeshStandardMaterial({
    color: 0xdc263b,
    emissive: 0xdc263b,
    emissiveIntensity: 0.9,
    roughness: 0.2
  });

  // Dynamic contact shadow disc controlled independently in world Y
  let shadowDisc = null;
  if (contactTex) {
    shadowDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.92),
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        opacity: 0.86,
        depthWrite: false
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.01;
    root.add(shadowDisc);
  }

  // Build articulated leg (hip -> thigh -> knee -> shin -> ankle -> sneaker)
  // Vertical sum at angle=0: 0.25 + 0.22 + 0.09 = 0.56 === HIP_NEUTRAL_Y
  const buildLeg = (sideX) => {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(sideX, HIP_NEUTRAL_Y, 0);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.074, THIGH_LEN, 12),
      pantsMat
    );
    thigh.position.y = -THIGH_LEN / 2;
    thigh.castShadow = !isSoftwareGl;
    hipPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -THIGH_LEN, 0);
    hipPivot.add(kneePivot);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.073, 12, 10), pantsMat);
    kneePivot.add(kneeCap);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.073, 0.062, SHIN_LEN, 12),
      pantsMat
    );
    shin.position.y = -SHIN_LEN / 2;
    shin.castShadow = !isSoftwareGl;
    kneePivot.add(shin);

    const anklePivot = new THREE.Group();
    anklePivot.position.set(0, -SHIN_LEN, 0);
    kneePivot.add(anklePivot);

    const ankleCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.074, 0.036, 12),
      shoeSoleMat
    );
    ankleCollar.position.y = -0.01;
    anklePivot.add(ankleCollar);

    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.158, 0.068, 0.24), shoeUpperMat);
    shoeUpper.position.set(0, -0.032, 0.036);
    shoeUpper.castShadow = !isSoftwareGl;
    anklePivot.add(shoeUpper);

    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.076, 12, 10), shoeUpperMat);
    toeCap.scale.set(1.0, 0.52, 0.85);
    toeCap.position.set(0, -0.044, 0.145);
    anklePivot.add(toeCap);

    const crimsonStripe = new THREE.Mesh(new THREE.BoxGeometry(0.164, 0.024, 0.17), crimsonMat);
    crimsonStripe.position.set(0, -0.042, 0.025);
    anklePivot.add(crimsonStripe);

    // Bottom face of sole sits at -0.066 - 0.024 = -0.090 === -FOOT_H
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.048, 0.275), shoeSoleMat);
    sole.position.set(0, -0.066, 0.042);
    anklePivot.add(sole);

    return { hipPivot, kneePivot, anklePivot };
  };

  const leftLeg = buildLeg(-0.125);
  const rightLeg = buildLeg(0.125);
  bodyRoot.add(leftLeg.hipPivot, rightLeg.hipPivot);

  // Torso (charcoal hoodie + crimson core chevron + hood collar)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, HIP_NEUTRAL_Y, 0);
  bodyRoot.add(torsoPivot);

  const waistBand = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.205, 0.08, 14), shoeUpperMat);
  waistBand.position.y = 0.04;
  waistBand.scale.set(1.04, 1, 0.82);
  torsoPivot.add(waistBand);

  const hoodieBody = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.228, 0.48, 14), hoodieMat);
  hoodieBody.position.y = 0.28;
  hoodieBody.scale.set(1.06, 1, 0.82);
  hoodieBody.castShadow = !isSoftwareGl;
  torsoPivot.add(hoodieBody);

  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.13, 0.08), shoeUpperMat);
  pocket.position.set(0, 0.15, 0.16);
  torsoPivot.add(pocket);

  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), crimsonMat);
  crest.position.set(-0.08, 0.36, 0.19);
  torsoPivot.add(crest);

  const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.048, 10, 20), hoodieMat);
  hoodCollar.rotation.x = Math.PI * 0.42;
  hoodCollar.position.set(0, 0.52, -0.04);
  torsoPivot.add(hoodCollar);

  const hoodAccent = new THREE.Mesh(new THREE.TorusGeometry(0.162, 0.015, 8, 20), crimsonMat);
  hoodAccent.rotation.x = Math.PI * 0.42;
  hoodAccent.position.set(0, 0.525, -0.036);
  torsoPivot.add(hoodAccent);

  // Articulated Left Arm (shoulder -> upperArm -> elbowPivot -> forearm + hand)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.265, 0.45, 0);
  const leftUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.058, 0.2, 10), hoodieMat);
  leftUpperArm.position.y = -0.1;
  leftUpperArm.rotation.z = 0.08;
  leftUpperArm.castShadow = !isSoftwareGl;
  leftArmPivot.add(leftUpperArm);

  const leftElbowPivot = new THREE.Group();
  leftElbowPivot.position.set(-0.016, -0.195, 0);
  const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.18, 10), hoodieMat);
  leftForearm.position.y = -0.09;
  leftForearm.castShadow = !isSoftwareGl;
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), skinMat);
  leftHand.position.set(0, -0.19, 0.02);
  leftElbowPivot.add(leftForearm, leftHand);
  leftArmPivot.add(leftElbowPivot);
  torsoPivot.add(leftArmPivot);

  // Articulated Right Arm carrying Mini Laptop
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.265, 0.45, 0);
  const rightUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.058, 0.2, 10), hoodieMat);
  rightUpperArm.position.y = -0.1;
  rightUpperArm.rotation.z = -0.08;
  rightUpperArm.castShadow = !isSoftwareGl;
  rightArmPivot.add(rightUpperArm);

  const rightElbowPivot = new THREE.Group();
  rightElbowPivot.position.set(0.016, -0.195, 0);
  const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.18, 10), hoodieMat);
  rightForearm.position.y = -0.09;
  rightForearm.castShadow = !isSoftwareGl;
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), skinMat);
  rightHand.position.set(0, -0.19, 0.03);
  rightElbowPivot.add(rightForearm, rightHand);

  const miniLaptop = new THREE.Group();
  miniLaptop.position.set(-0.02, -0.17, 0.15);
  miniLaptop.rotation.set(0.24, -0.22, 0.06);
  const lpBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.16), laptopMat);
  const lpLid = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.018), laptopMat);
  lpLid.position.set(0, 0.075, -0.075);
  lpLid.rotation.x = -0.28;
  const lpGlow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.008), screenGlowMat);
  lpGlow.position.set(0, 0.075, -0.066);
  lpGlow.rotation.x = -0.28;
  miniLaptop.add(lpBase, lpLid, lpGlow);
  rightElbowPivot.add(miniLaptop);
  rightArmPivot.add(rightElbowPivot);
  torsoPivot.add(rightArmPivot);

  // Head pivot with stylized proportions, hair tufts & sleek glasses
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.56, 0.01);
  torsoPivot.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 10), skinMat);
  neck.position.y = 0.03;
  headPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 22, 18), skinMat);
  head.position.y = 0.24;
  head.scale.set(1.02, 0.98, 0.96);
  head.castShadow = !isSoftwareGl;
  headPivot.add(head);

  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.248, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCrown.position.set(0, 0.255, -0.015);
  hairCrown.rotation.x = -0.18;
  headPivot.add(hairCrown);

  for (let t = -1; t <= 1; t += 1) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.16, 6), hairMat);
    spike.position.set(t * 0.085, 0.43, 0.14 - Math.abs(t) * 0.02);
    spike.rotation.set(0.95, 0, -t * 0.35);
    headPivot.add(spike);
  }

  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.245, 0.22);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.072, 0.024), frameMat);
  frameL.position.x = -0.072;
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.072, 0.024), frameMat);
  frameR.position.x = 0.072;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.018, 0.02), crimsonMat);
  const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.052, 0.028), lensMat);
  lensL.position.x = -0.072;
  const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.052, 0.028), lensMat);
  lensR.position.x = 0.072;
  glassesGroup.add(frameL, frameR, bridge, lensL, lensR);
  headPivot.add(glassesGroup);

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.isCharacter = true;
    }
  });

  /**
   * Exact inverse kinematics helper keeping sneaker soles strictly flush on y = 0
   * when both legs bend symmetrically by squatAlpha (radians >= 0).
   */
  const applyGroundedSquatIK = (squatAlpha) => {
    const alpha = THREE.MathUtils.clamp(squatAlpha, 0, 0.92);
    const sinBeta = Math.min(0.96, (THIGH_LEN / SHIN_LEN) * Math.sin(alpha));
    const beta = Math.asin(sinBeta);
    const hipY = FOOT_H + THIGH_LEN * Math.cos(alpha) + SHIN_LEN * Math.cos(beta);

    leftLeg.hipPivot.position.y = hipY;
    rightLeg.hipPivot.position.y = hipY;
    leftLeg.hipPivot.rotation.x = -alpha;
    rightLeg.hipPivot.rotation.x = -alpha;

    leftLeg.kneePivot.rotation.x = alpha + beta;
    rightLeg.kneePivot.rotation.x = alpha + beta;

    leftLeg.anklePivot.rotation.x = -beta;
    rightLeg.anklePivot.rotation.x = -beta;

    torsoPivot.position.y = hipY;
  };

  return {
    root,
    bodyRoot,
    shadowDisc,
    torsoPivot,
    headPivot,
    leftArmPivot,
    leftElbowPivot,
    rightArmPivot,
    rightElbowPivot,
    leftLeg,
    rightLeg,
    applyGroundedSquatIK
  };
}

function createDigitalStardustTrail(scene, monolithEntries, pixelRatio, isCompactDevice) {
  const curvePoints = monolithEntries.map((entry) => {
    const { x, z } = entry.unit.position;
    return new THREE.Vector3(x, entry.monoH + 0.44, z);
  });
  const journeyCurve = new THREE.CatmullRomCurve3(curvePoints, false, 'centripetal', 0.45);

  const group = new THREE.Group();
  scene.add(group);

  // Subtle path constellation motes along the ascending staircase spline (restrained so steps stay sharp)
  const PATH_COUNT = isCompactDevice ? 96 : 152;
  const pathGeo = new THREE.BufferGeometry();
  const pathPositions = new Float32Array(PATH_COUNT * 3);
  const pathCurveT = new Float32Array(PATH_COUNT);
  const pathSizes = new Float32Array(PATH_COUNT);
  const pathSeeds = new Float32Array(PATH_COUNT);
  const pathColorMix = new Float32Array(PATH_COUNT);

  for (let i = 0; i < PATH_COUNT; i += 1) {
    const u = i / Math.max(1, PATH_COUNT - 1);
    journeyCurve.getPointAt(u, _trailPos);
    journeyCurve.getTangentAt(u, _trailTan).normalize();
    _trailSide.crossVectors(_trailTan, _worldUp).normalize();
    _trailUp.crossVectors(_trailSide, _trailTan).normalize();

    const angle = i * 2.3999632;
    const radial = 0.18 + ((i * 37) % 100) / 100 * 0.42;
    const ox = Math.cos(angle) * radial;
    const oy = Math.abs(Math.sin(angle)) * radial * 0.55 + 0.14;

    pathPositions[i * 3] = _trailPos.x + _trailSide.x * ox + _trailUp.x * oy;
    pathPositions[i * 3 + 1] = _trailPos.y + _trailSide.y * ox + _trailUp.y * oy;
    pathPositions[i * 3 + 2] = _trailPos.z + _trailSide.z * ox + _trailUp.z * oy;

    pathCurveT[i] = u;
    pathSizes[i] = 8 + ((i * 17) % 9);
    pathSeeds[i] = (i * 1.6180339) % (Math.PI * 2);
    pathColorMix[i] = (i * 0.381966) % 1.0;
  }

  pathGeo.setAttribute('position', new THREE.BufferAttribute(pathPositions, 3));
  pathGeo.setAttribute('aCurveT', new THREE.BufferAttribute(pathCurveT, 1));
  pathGeo.setAttribute('aSize', new THREE.BufferAttribute(pathSizes, 1));
  pathGeo.setAttribute('aSeed', new THREE.BufferAttribute(pathSeeds, 1));
  pathGeo.setAttribute('aColorMix', new THREE.BufferAttribute(pathColorMix, 1));

  const pathMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScale: { value: 165.0 }
    },
    vertexShader: `
      attribute float aCurveT;
      attribute float aSize;
      attribute float aSeed;
      attribute float aColorMix;

      uniform float uTime;
      uniform float uProgress;
      uniform float uPixelRatio;
      uniform float uScale;

      varying float vAlpha;
      varying float vColorMix;
      varying float vSeed;
      varying float vFocus;

      void main() {
        float traversed = smoothstep(uProgress + 0.08, uProgress - 0.12, aCurveT);
        float headBeacon = exp(-pow((aCurveT - uProgress) * 8.0, 2.0));
        float wave = 0.5 + 0.5 * sin(uTime * 1.6 - aCurveT * 12.0 + aSeed);

        vAlpha = mix(0.10, 0.46, traversed) + headBeacon * 0.28;
        vAlpha *= mix(0.84, 1.0, wave);
        vColorMix = aColorMix;
        vSeed = aSeed;
        vFocus = headBeacon;

        vec3 displaced = position;
        displaced.y += sin(uTime * 1.2 + aSeed * 3.0) * 0.035 * (0.35 + traversed * 0.65);

        vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
        float sizeBoost = 0.78 + traversed * 0.28 + headBeacon * 0.45;
        gl_PointSize = clamp(aSize * sizeBoost * uPixelRatio * (uScale / max(1.0, -mvPosition.z)) * 0.13, 1.8, 26.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying float vAlpha;
      varying float vColorMix;
      varying float vSeed;
      varying float vFocus;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        float halo = exp(-d * d * 18.0);
        float core = exp(-d * d * 68.0);
        float shape = halo * 0.65 + core;

        vec3 crimson = vec3(0.863, 0.149, 0.231);
        vec3 ember   = vec3(0.980, 0.380, 0.420);
        vec3 steel   = vec3(0.722, 0.769, 0.820);
        vec3 arctic  = vec3(0.961, 0.969, 0.980);

        vec3 baseTint = vColorMix < 0.52
          ? mix(crimson, ember, vColorMix / 0.52)
          : mix(steel, arctic, (vColorMix - 0.52) / 0.48);

        vec3 finalColor = mix(baseTint, arctic, clamp(core * 0.7 + vFocus * 0.2, 0.0, 1.0));
        float twinkle = 0.82 + 0.18 * sin(uTime * 4.8 + vSeed * 9.0);
        float alpha = clamp(shape * vAlpha * twinkle, 0.0, 1.0);

        gl_FragColor = vec4(finalColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const pathPoints = new THREE.Points(pathGeo, pathMat);
  pathPoints.frustumCulled = false;
  group.add(pathPoints);

  // Layer 2: Dynamic burst/wake particle pool for Takeoff, Airborne Jump Trail & Landing Impact
  const POOL_COUNT = isCompactDevice ? 140 : 220;
  const trailGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(POOL_COUNT * 3);
  const velocities = new Float32Array(POOL_COUNT * 3);
  const ages = new Float32Array(POOL_COUNT);
  const maxLives = new Float32Array(POOL_COUNT);
  const lifeRatios = new Float32Array(POOL_COUNT);
  const sizes = new Float32Array(POOL_COUNT);
  const colorMix = new Float32Array(POOL_COUNT);
  const seeds = new Float32Array(POOL_COUNT);

  lifeRatios.fill(-1);

  trailGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  trailGeo.setAttribute('aLife', new THREE.BufferAttribute(lifeRatios, 1));
  trailGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  trailGeo.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));
  trailGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const trailMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScale: { value: 195.0 }
    },
    vertexShader: `
      attribute float aLife;
      attribute float aSize;
      attribute float aColorMix;
      attribute float aSeed;

      uniform float uPixelRatio;
      uniform float uScale;

      varying float vLife;
      varying float vColorMix;
      varying float vSeed;

      void main() {
        vLife = aLife;
        vColorMix = aColorMix;
        vSeed = aSeed;

        if (aLife < 0.0 || aLife >= 1.0) {
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }

        float envelope = smoothstep(0.0, 0.12, aLife) * (1.0 - smoothstep(0.5, 1.0, aLife));
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aSize * (0.65 + 0.5 * envelope) * uPixelRatio * (uScale / max(1.0, -mvPosition.z)) * 0.14, 0.0, 36.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;

      varying float vLife;
      varying float vColorMix;
      varying float vSeed;

      void main() {
        if (vLife < 0.0 || vLife >= 1.0) discard;

        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        float fadeIn = smoothstep(0.0, 0.10, vLife);
        float fadeOut = pow(1.0 - vLife, 1.65);
        float envelope = fadeIn * fadeOut;

        float halo = exp(-d * d * 16.0);
        float core = exp(-d * d * 64.0);
        float intensity = halo * 0.62 + core;

        vec3 crimson = vec3(0.863, 0.149, 0.231);
        vec3 ember   = vec3(1.000, 0.420, 0.460);
        vec3 steel   = vec3(0.722, 0.769, 0.820);
        vec3 arctic  = vec3(0.961, 0.969, 0.980);

        vec3 tint = vColorMix < 0.62
          ? mix(crimson, ember, vColorMix / 0.62)
          : mix(steel, arctic, (vColorMix - 0.62) / 0.38);

        vec3 finalColor = mix(tint, arctic, core * 0.72);
        float twinkle = 0.78 + 0.22 * sin(uTime * 6.5 + vSeed * 12.0);
        float alpha = clamp(intensity * envelope * twinkle * 0.88, 0.0, 1.0);

        gl_FragColor = vec4(finalColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const trailPoints = new THREE.Points(trailGeo, trailMat);
  trailPoints.frustumCulled = false;
  group.add(trailPoints);

  let writeIdx = 0;
  let smoothedProgress = 0;
  let needsAttrSync = false;

  const emitPoint = (px, py, pz, vx, vy, vz, life, size, tintRatio) => {
    const idx3 = writeIdx * 3;
    positions[idx3] = px;
    positions[idx3 + 1] = py;
    positions[idx3 + 2] = pz;

    velocities[idx3] = vx;
    velocities[idx3 + 1] = vy;
    velocities[idx3 + 2] = vz;

    ages[writeIdx] = 0;
    maxLives[writeIdx] = life;
    lifeRatios[writeIdx] = 0.001;
    sizes[writeIdx] = size;
    colorMix[writeIdx] = tintRatio;
    seeds[writeIdx] = Math.random() * Math.PI * 2;

    writeIdx = (writeIdx + 1) % POOL_COUNT;
    needsAttrSync = true;
  };

  return {
    emitJumpWake(worldPos, count = 2) {
      for (let i = 0; i < count; i += 1) {
        emitPoint(
          worldPos.x + (Math.random() - 0.5) * 0.22,
          worldPos.y + 0.14 + Math.random() * 0.22,
          worldPos.z + (Math.random() - 0.5) * 0.22,
          (Math.random() - 0.5) * 0.45,
          0.18 + Math.random() * 0.36,
          (Math.random() - 0.5) * 0.45,
          0.65 + Math.random() * 0.45,
          12 + Math.random() * 12,
          Math.random() * 0.72
        );
      }
    },
    emitStepBurst(worldPos, isLanding = true) {
      const count = isLanding ? (isCompactDevice ? 12 : 20) : (isCompactDevice ? 7 : 12);
      for (let i = 0; i < count; i += 1) {
        const ang = (i / count) * Math.PI * 2 + Math.random() * 0.35;
        const radialSpeed = isLanding ? 0.65 + Math.random() * 0.9 : 0.35 + Math.random() * 0.5;
        emitPoint(
          worldPos.x + Math.cos(ang) * 0.14,
          worldPos.y + 0.04,
          worldPos.z + Math.sin(ang) * 0.14,
          Math.cos(ang) * radialSpeed,
          isLanding ? 0.22 + Math.random() * 0.48 : 0.35 + Math.random() * 0.55,
          Math.sin(ang) * radialSpeed,
          0.55 + Math.random() * 0.45,
          14 + Math.random() * 14,
          i % 3 === 0 ? 0.82 : Math.random() * 0.55
        );
      }
    },
    update(dt, elapsed, targetProgress) {
      smoothedProgress = THREE.MathUtils.damp(smoothedProgress, targetProgress, 7.5, dt);
      pathMat.uniforms.uTime.value = elapsed;
      pathMat.uniforms.uProgress.value = smoothedProgress;
      trailMat.uniforms.uTime.value = elapsed;

      let anyActive = false;
      for (let i = 0; i < POOL_COUNT; i += 1) {
        if (lifeRatios[i] < 0) continue;
        anyActive = true;
        ages[i] += dt;
        const ratio = ages[i] / maxLives[i];
        if (ratio >= 1) {
          lifeRatios[i] = -1;
          continue;
        }
        lifeRatios[i] = ratio;

        const idx3 = i * 3;
        const drag = 1 - Math.min(0.45, dt * 1.6);
        velocities[idx3] *= drag;
        velocities[idx3 + 1] = velocities[idx3 + 1] * drag - dt * 0.15;
        velocities[idx3 + 2] *= drag;

        positions[idx3] += velocities[idx3] * dt;
        positions[idx3 + 1] += velocities[idx3 + 1] * dt;
        positions[idx3 + 2] += velocities[idx3 + 2] * dt;
      }

      if (anyActive || needsAttrSync) {
        needsAttrSync = false;
        trailGeo.attributes.position.needsUpdate = true;
        trailGeo.attributes.aLife.needsUpdate = true;
        trailGeo.attributes.aSize.needsUpdate = true;
        trailGeo.attributes.aColorMix.needsUpdate = true;
        trailGeo.attributes.aSeed.needsUpdate = true;
      }
    },
    setStaticProgress(progress) {
      smoothedProgress = THREE.MathUtils.clamp(progress, 0, 1);
      pathMat.uniforms.uProgress.value = smoothedProgress;
      pathMat.uniforms.uTime.value = 0;
    },
    setPixelRatio(dpr) {
      pathMat.uniforms.uPixelRatio.value = dpr;
      trailMat.uniforms.uPixelRatio.value = dpr;
    },
    setVisible(visible) {
      group.visible = Boolean(visible);
    },
    dispose() {
      if (group.parent) {
        group.parent.remove(group);
      }
      pathGeo.dispose();
      pathMat.dispose();
      trailGeo.dispose();
      trailMat.dispose();
    }
  };
}

function createJourneyAudio() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return {
      isEnabled: () => false,
      setEnabled: () => false,
      playFocusCue: () => {},
      playStepLandCue: () => {},
      playDrawerClose: () => {},
      playHoverTick: () => {},
      dispose: () => {}
    };
  }

  const SCALE_FREQS = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99, 880.0];

  let ctx = null;
  let busInput = null;
  let enabled = true;
  let unlocked = false;
  let lastHoverAt = 0;

  const ensureContext = (allowCreate) => {
    if (!enabled) return null;
    if (!ctx) {
      if (!allowCreate) return null;
      try {
        ctx = new AudioCtx();
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -20;
        compressor.knee.value = 18;
        compressor.ratio.value = 3.5;

        const warmthFilter = ctx.createBiquadFilter();
        warmthFilter.type = 'lowpass';
        warmthFilter.frequency.value = 3200;
        warmthFilter.Q.value = 0.55;

        const masterGain = ctx.createGain();
        masterGain.gain.value = 0.78;

        const delayNode = ctx.createDelay(0.5);
        delayNode.delayTime.value = 0.135;

        const echoFilter = ctx.createBiquadFilter();
        echoFilter.type = 'lowpass';
        echoFilter.frequency.value = 1750;

        const fbGain = ctx.createGain();
        fbGain.gain.value = 0.2;

        const wetGain = ctx.createGain();
        wetGain.gain.value = 0.22;

        warmthFilter.connect(masterGain);
        warmthFilter.connect(delayNode);
        delayNode.connect(echoFilter);
        echoFilter.connect(fbGain);
        fbGain.connect(delayNode);
        echoFilter.connect(wetGain);
        wetGain.connect(masterGain);

        masterGain.connect(compressor);
        compressor.connect(ctx.destination);
        busInput = warmthFilter;
      } catch {
        return null;
      }
    }

    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          unlocked = true;
        })
        .catch(() => {});
    } else if (ctx.state === 'running') {
      unlocked = true;
    }

    return ctx;
  };

  const scheduleTone = (audioCtx, freq, startTime, duration, peakGain, type = 'sine', endFreq = null) => {
    if (!busInput) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(busInput);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  };

  return {
    isEnabled: () => enabled,
    setEnabled(nextEnabled) {
      enabled = Boolean(nextEnabled);
      if (enabled) ensureContext(true);
      return enabled;
    },
    playFocusCue(milestoneIndex, withDrawerBloom = false) {
      const audioCtx = ensureContext(true);
      if (!audioCtx || !busInput) return;
      const idx = Math.max(0, Math.min(SCALE_FREQS.length - 1, milestoneIndex | 0));
      const rootFreq = SCALE_FREQS[idx];
      const now = audioCtx.currentTime + 0.01;
      scheduleTone(audioCtx, rootFreq, now, 0.68, 0.09, 'sine');
      scheduleTone(audioCtx, rootFreq * 0.5, now, 0.5, 0.03, 'triangle');
      scheduleTone(audioCtx, rootFreq * 1.5, now + 0.045, 0.44, 0.042, 'sine');
      if (withDrawerBloom) {
        scheduleTone(audioCtx, rootFreq * 2.0, now + 0.08, 0.52, 0.024, 'sine');
      }
    },
    playStepLandCue(milestoneIndex) {
      if (!unlocked || !enabled) return;
      const audioCtx = ensureContext(false);
      if (!audioCtx || audioCtx.state !== 'running' || !busInput) return;
      const idx = Math.max(0, Math.min(SCALE_FREQS.length - 1, milestoneIndex | 0));
      const freq = SCALE_FREQS[idx];
      const now = audioCtx.currentTime;
      // Soft grounded thud + gentle step note
      scheduleTone(audioCtx, 130, now, 0.09, 0.042, 'sine', 64);
      scheduleTone(audioCtx, freq, now + 0.01, 0.24, 0.032, 'sine');
    },
    playDrawerClose() {
      const audioCtx = ensureContext(false);
      if (!audioCtx || !unlocked || !busInput) return;
      const now = audioCtx.currentTime;
      scheduleTone(audioCtx, 440.0, now, 0.2, 0.032, 'sine', 293.66);
    },
    playHoverTick(milestoneIndex) {
      if (!unlocked || !enabled) return;
      const perfNow = performance.now();
      if (perfNow - lastHoverAt < 95) return;
      lastHoverAt = perfNow;
      const audioCtx = ensureContext(false);
      if (!audioCtx || audioCtx.state !== 'running' || !busInput) return;
      const idx = Math.max(0, Math.min(SCALE_FREQS.length - 1, milestoneIndex | 0));
      scheduleTone(audioCtx, SCALE_FREQS[idx] * 2.0, audioCtx.currentTime, 0.08, 0.016, 'sine');
    },
    dispose() {
      if (ctx && typeof ctx.close === 'function') {
        ctx.close().catch(() => {});
      }
      ctx = null;
      busInput = null;
      unlocked = false;
    }
  };
}

function initJourney3D() {
  const stageEl = document.getElementById('journey3dStage');
  const canvasWrap = document.getElementById('journey3dCanvasWrap');
  const hoverTag = document.getElementById('journey3dHoverTag');
  const hudEl = document.getElementById('journey3dHud');
  const dockToggleBtn = document.getElementById('journey3dDockToggle');
  const audioToggleBtn = document.getElementById('journey3dAudioToggle');
  const prevBtn = document.getElementById('journey3dPrev');
  const nextBtn = document.getElementById('journey3dNext');
  const panSlider = document.getElementById('journey3dPanSlider');
  const zoomInBtn = document.getElementById('journey3dZoomIn');
  const zoomOutBtn = document.getElementById('journey3dZoomOut');
  const zoomValueEl = document.getElementById('journey3dZoomValue');
  const wheelZoomToggleBtn = document.getElementById('journey3dWheelZoomToggle');
  const viewButtons = [...document.querySelectorAll('.journey3d-view-btn')];
  const tourBtn = document.getElementById('journey3dTourBtn');
  const stepsContainer = document.querySelector('.journey3d-steps');
  const fallbackGridEl = document.querySelector('.journey3d-fallback-grid');
  const eyebrowEl = document.querySelector('.journey3d-eyebrow');

  const activeReadoutBtn = document.getElementById('journey3dActiveReadout');
  const activeNumEl = document.getElementById('journeyActiveNum');
  const activeTitleEl = document.getElementById('journeyActiveTitle');
  const activeMetaEl = document.getElementById('journeyActiveMeta');

  const drawerEl = document.getElementById('journey3dDrawer');
  const drawerCloseBtn = document.getElementById('journey3dDrawerClose');
  const drawerIdxEl = document.getElementById('journeyDrawerIndex');
  const drawerDateEl = document.getElementById('journeyDrawerDate');
  const drawerTitleEl = document.getElementById('journeyDrawerTitle');
  const drawerSubEl = document.getElementById('journeyDrawerSubtitle');
  const drawerMediaEl = document.getElementById('journeyDrawerMedia');
  const drawerImageEl = document.getElementById('journeyDrawerImage');
  const drawerSummaryEl = document.getElementById('journeyDrawerSummary');
  const drawerHighlightsEl = document.getElementById('journeyDrawerHighlights');
  const drawerMetaEl = document.getElementById('journeyDrawerMeta');
  const drawerJumpEl = document.getElementById('journeyDrawerJump');
  const drawerNextEl = document.getElementById('journeyDrawerNext');

  if (!stageEl || !canvasWrap) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const webglProbe = detectSoftwareWebGL();
  const journeyAudio = createJourneyAudio();

  const pendingBridge = window.__SA_PENDING_JOURNEY__ || {};
  let currentMilestones = normalizeMilestoneList(pendingBridge.milestones);
  let activeIndex = -1; // -1 = dynamic scroll/overview tracking; >= 0 = explicitly focused milestone
  let highlightedStepIndex = 0; // Active milestone step currently stood on or highlighted
  let hoveredIndex = -1;

  const escapeHtml = (str) =>
    String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');

  const getStepButtons = () => [...document.querySelectorAll('.journey3d-step-btn')];
  const getFallbackCards = () => [...document.querySelectorAll('.journey3d-fallback-card')];

  const syncActiveReadout = (idx) => {
    const safeIdx = Math.max(0, Math.min(currentMilestones.length - 1, idx));
    const m = currentMilestones[safeIdx];
    if (!m) return;
    if (activeNumEl) activeNumEl.textContent = `STEP ${m.num}`;
    if (activeTitleEl) activeTitleEl.textContent = m.title;
    if (activeMetaEl) {
      const parts = [m.dateLabel, m.shortDesc || m.subtitle].filter(Boolean);
      activeMetaEl.textContent = parts.join(' • ');
    }
    if (activeReadoutBtn) {
      activeReadoutBtn.dataset.milestone = String(safeIdx);
    }
  };

  const renderMilestoneHud = () => {
    const totalStr = String(currentMilestones.length).padStart(2, '0');
    if (eyebrowEl) {
      const spans = eyebrowEl.querySelectorAll('span');
      if (spans.length >= 3) {
        spans[2].textContent = `${totalStr} Milestones`;
      }
    }
    const displayActive = activeIndex >= 0 ? activeIndex : highlightedStepIndex;
    if (stepsContainer) {
      stepsContainer.innerHTML = currentMilestones
        .map(
          (m, idx) => `
          <button type="button" class="journey3d-step-btn${idx === displayActive ? ' is-active' : ''}" data-milestone="${idx}" aria-pressed="${idx === displayActive ? 'true' : 'false'}">
            <span class="journey3d-step-num">${escapeHtml(m.num)}</span>
            <span class="journey3d-step-label">${escapeHtml(m.title)}</span>
          </button>`
        )
        .join('');
    }
    if (fallbackGridEl) {
      fallbackGridEl.innerHTML = currentMilestones
        .map(
          (m, idx) => `
          <button type="button" class="journey3d-fallback-card${idx === displayActive ? ' is-active' : ''}" data-milestone="${idx}" role="listitem">
            <span class="journey3d-fallback-num">${escapeHtml(m.num)}${m.dateLabel ? ` • ${escapeHtml(m.dateLabel)}` : ''}</span>
            <span class="journey3d-fallback-title">${escapeHtml(m.title)}</span>
            <span class="journey3d-fallback-desc">${escapeHtml(m.shortDesc || m.summary)}</span>
          </button>`
        )
        .join('');
    }
    syncActiveReadout(displayActive);
  };

  const syncAudioToggle = () => {
    if (!audioToggleBtn) return;
    const isOn = journeyAudio.isEnabled();
    audioToggleBtn.classList.toggle('is-active', isOn);
    audioToggleBtn.classList.toggle('is-muted', !isOn);
    audioToggleBtn.setAttribute('aria-pressed', String(isOn));
    audioToggleBtn.setAttribute('aria-label', isOn ? 'Mute journey audio cues' : 'Enable journey audio cues');
  };

  if (audioToggleBtn) {
    syncAudioToggle();
    audioToggleBtn.addEventListener('click', () => {
      const nextState = journeyAudio.setEnabled(!journeyAudio.isEnabled());
      syncAudioToggle();
      if (nextState) {
        journeyAudio.playFocusCue(highlightedStepIndex, false);
      }
    });
  }

  const syncStepButtons = (idx) => {
    highlightedStepIndex = Math.max(0, Math.min(currentMilestones.length - 1, idx));
    getStepButtons().forEach((btn, i) => {
      const isAct = i === highlightedStepIndex;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
    getFallbackCards().forEach((card, i) => {
      card.classList.toggle('is-active', i === highlightedStepIndex);
    });
    syncActiveReadout(highlightedStepIndex);
  };

  const openMilestoneDrawer = (idx) => {
    const m = currentMilestones[idx];
    if (!m || !drawerEl) return;

    const totalStr = String(currentMilestones.length).padStart(2, '0');
    if (drawerIdxEl) drawerIdxEl.textContent = `Milestone ${m.num} / ${totalStr}`;
    if (drawerDateEl) {
      const dateStr = [m.dateLabel, m.location].filter(Boolean).join(' • ');
      if (dateStr) {
        drawerDateEl.textContent = dateStr;
        drawerDateEl.hidden = false;
      } else {
        drawerDateEl.hidden = true;
      }
    }
    if (drawerTitleEl) drawerTitleEl.textContent = m.title;
    if (drawerSubEl) drawerSubEl.textContent = m.subtitle;

    if (drawerMediaEl && drawerImageEl) {
      if (m.imageUrl) {
        drawerImageEl.src = m.imageUrl;
        drawerImageEl.alt = m.title;
        drawerMediaEl.hidden = false;
      } else {
        drawerImageEl.removeAttribute('src');
        drawerImageEl.alt = '';
        drawerMediaEl.hidden = true;
      }
    }

    if (drawerSummaryEl) drawerSummaryEl.textContent = m.summary;
    if (drawerHighlightsEl) {
      drawerHighlightsEl.innerHTML = m.highlights
        .map((line) => `<li class="journey3d-drawer__highlight">${escapeHtml(line)}</li>`)
        .join('');
    }
    if (drawerMetaEl) {
      drawerMetaEl.innerHTML = m.tags.map((t) => `<span>${escapeHtml(t)}</span>`).join('');
    }
    if (drawerJumpEl) {
      drawerJumpEl.setAttribute('href', m.sectionHref);
      drawerJumpEl.textContent = m.sectionLabel;
    }

    drawerEl.classList.add('is-open');
    drawerEl.setAttribute('aria-hidden', 'false');
  };

  const closeMilestoneDrawer = (playCue = false) => {
    if (!drawerEl) return;
    const wasOpen = drawerEl.classList.contains('is-open');
    drawerEl.classList.remove('is-open');
    drawerEl.setAttribute('aria-hidden', 'true');
    if (playCue && wasOpen) {
      journeyAudio.playDrawerClose();
    }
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
    renderMilestoneHud();
    if (fallbackGridEl) {
      fallbackGridEl.addEventListener('click', (e) => {
        const card = e.target.closest('.journey3d-fallback-card');
        if (!card) return;
        const idx = Number.parseInt(card.dataset.milestone || '-1', 10);
        if (Number.isNaN(idx) || idx < 0 || idx >= currentMilestones.length) return;
        const wasOpen = drawerEl ? drawerEl.classList.contains('is-open') : false;
        activeIndex = idx;
        syncStepButtons(idx);
        openMilestoneDrawer(idx);
        journeyAudio.playFocusCue(idx, !wasOpen);
      });
    }
    if (activeReadoutBtn) {
      activeReadoutBtn.addEventListener('click', () => {
        openMilestoneDrawer(highlightedStepIndex);
      });
    }
    if (drawerCloseBtn) {
      drawerCloseBtn.addEventListener('click', () => closeMilestoneDrawer(true));
    }
    if (drawerNextEl) {
      drawerNextEl.addEventListener('click', () => {
        if (!currentMilestones.length) return;
        const wasOpen = drawerEl ? drawerEl.classList.contains('is-open') : false;
        const next = (Math.max(0, activeIndex) + 1) % currentMilestones.length;
        activeIndex = next;
        syncStepButtons(next);
        openMilestoneDrawer(next);
        journeyAudio.playFocusCue(next, !wasOpen);
      });
    }
    window.__SA_JOURNEY3D__ = {
      setMilestones(list) {
        currentMilestones = normalizeMilestoneList(list);
        activeIndex = -1;
        highlightedStepIndex = 0;
        renderMilestoneHud();
        closeMilestoneDrawer(false);
      },
      setSettings(anim) {
        if (anim && typeof anim.journeyAudioCues === 'boolean') {
          journeyAudio.setEnabled(anim.journeyAudioCues);
          syncAudioToggle();
        }
      }
    };
    if (pendingBridge.settings) {
      window.__SA_JOURNEY3D__.setSettings(pendingBridge.settings);
    }
  };

  if (!webglProbe.supported) {
    activateFallback();
    return;
  }

  /* ===== THREE.JS SCENE & RENDERER SETUP ===== */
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
  renderer.toneMappingExposure = 1.16;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  canvasWrap.innerHTML = '';
  canvasWrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08090c);
  scene.fog = new THREE.FogExp2(0x08090c, 0.016);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.78;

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
  controls.enableZoom = false;
  controls.minDistance = 5.8;
  controls.maxDistance = 42;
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
  let panProgress = 0.0;
  let zoomFactor = 1.0;
  let wheelZoomEnabled = false;
  let responsiveViewScale = 1.0;
  let isCompactDevice = width < 900;
  let manualFocusLock = false;

  const syncZoomReadout = () => {
    if (zoomValueEl) zoomValueEl.textContent = `${Math.round(zoomFactor * 100)}%`;
  };

  const syncPanSlider = () => {
    if (panSlider) panSlider.value = (panProgress * 100).toFixed(1);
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
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -14, 14);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.8, 9.5);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -6.5, 6.5);
    panProgress = THREE.MathUtils.clamp((controls.target.x + 9.8) / 19.6, 0, 1);
    syncPanSlider();
  });

  /* ===== STUDIO & CRIMSON RIM LIGHTING ===== */
  const hemiLight = new THREE.HemisphereLight(0xdce6f2, 0x17191e, 0.72);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4ee, 2.35);
  keyLight.position.set(10, 18, 13);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 52;
    keyLight.shadow.camera.left = -18;
    keyLight.shadow.camera.right = 18;
    keyLight.shadow.camera.top = 15;
    keyLight.shadow.camera.bottom = -11;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 3;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xdc263b, 1.95);
  rimLight.position.set(-13, 10, -11);
  scene.add(rimLight);

  const steelFill = new THREE.DirectionalLight(0xb8c4d1, 1.05);
  steelFill.position.set(-10, 7, 13);
  scene.add(steelFill);

  const crimsonPool = new THREE.PointLight(0xdc263b, 5.2, 20, 1.6);
  crimsonPool.position.set(-6, 3.0, 2.5);
  scene.add(crimsonPool);

  /* ===== REFLECTIVE OBSIDIAN FLOOR ===== */
  const floorSize = 90;
  let reflector = null;
  if (!isSoftwareGl) {
    reflector = new Reflector(new THREE.PlaneGeometry(floorSize, floorSize), {
      clipBias: 0.003,
      textureWidth: Math.min(1024, Math.floor(width * maxDpr * 0.75)),
      textureHeight: Math.min(1024, Math.floor(height * maxDpr * 0.75)),
      color: 0x2f333d
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.y = 0;
    scene.add(reflector);
  }

  const glossOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(floorSize, floorSize),
    new THREE.MeshStandardMaterial({
      color: 0x08090c,
      transparent: !isSoftwareGl,
      opacity: isSoftwareGl ? 1 : 0.72,
      roughness: 0.2,
      metalness: 0.34
    })
  );
  glossOverlay.rotation.x = -Math.PI / 2;
  glossOverlay.position.y = 0.004;
  glossOverlay.receiveShadow = !isSoftwareGl;
  scene.add(glossOverlay);

  // Subtle architectural floor rings
  const frontPad = new THREE.Mesh(
    new THREE.CircleGeometry(0.82, 36),
    new THREE.MeshStandardMaterial({
      color: 0xdc263b,
      emissive: 0xdc263b,
      emissiveIntensity: 1.15,
      roughness: 0.22
    })
  );
  frontPad.rotation.x = -Math.PI / 2;
  frontPad.position.set(-12.2, 0.015, 5.2);
  scene.add(frontPad);

  const haloRing = new THREE.Mesh(
    new THREE.RingGeometry(1.12, 1.28, 48),
    new THREE.MeshStandardMaterial({
      color: 0xdc263b,
      emissive: 0xdc263b,
      emissiveIntensity: 1.05,
      side: THREE.DoubleSide
    })
  );
  haloRing.rotation.x = -Math.PI / 2;
  haloRing.position.set(-8.6, 0.016, 4.8);
  scene.add(haloRing);

  const rightRing = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.02, 4),
    new THREE.MeshStandardMaterial({
      color: 0xb8c4d1,
      emissive: 0xb8c4d1,
      emissiveIntensity: 0.75,
      side: THREE.DoubleSide
    })
  );
  rightRing.rotation.x = -Math.PI / 2;
  rightRing.rotation.z = Math.PI / 4;
  rightRing.position.set(10.8, 0.016, 2.2);
  scene.add(rightRing);

  /* ===== FLOATING BEVELED STAIRCASE & SHARED MATERIALS ===== */
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const staircaseGroup = new THREE.Group();
  scene.add(staircaseGroup);

  const monolithEntries = [];
  const clickableMeshes = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x17191e, // Deep Charcoal
    roughness: 0.44,
    metalness: 0.38
  });
  const topDeckMat = new THREE.MeshPhysicalMaterial({
    color: 0x242832, // Premium Dark Metallic Graphite
    roughness: 0.26,
    metalness: 0.64,
    clearcoat: 0.48,
    clearcoatRoughness: 0.2
  });
  const shelfMat = new THREE.MeshStandardMaterial({
    color: 0x2b303a,
    roughness: 0.34,
    metalness: 0.54
  });
  const standoffMat = new THREE.MeshStandardMaterial({
    color: 0x555b64, // Graphite Grey
    roughness: 0.25,
    metalness: 0.85
  });
  const padRingMat = new THREE.MeshStandardMaterial({
    color: 0x9aa2ae,
    roughness: 0.3,
    metalness: 0.72,
    side: THREE.DoubleSide
  });
  const padInnerMat = new THREE.MeshStandardMaterial({
    color: 0x15181e,
    roughness: 0.42,
    metalness: 0.35
  });
  const stairTreadMat = new THREE.MeshPhysicalMaterial({
    color: 0x282d38,
    roughness: 0.26,
    metalness: 0.62,
    clearcoat: 0.4,
    clearcoatRoughness: 0.22
  });
  const stairNoseMat = new THREE.MeshStandardMaterial({
    color: 0xb8c4d1,
    roughness: 0.24,
    metalness: 0.72
  });
  const stairGlowMat = new THREE.MeshStandardMaterial({
    color: 0xdc263b,
    emissive: 0xdc263b,
    emissiveIntensity: 0.68,
    roughness: 0.24
  });
  const stringerMat = new THREE.MeshStandardMaterial({
    color: 0x181b22,
    roughness: 0.36,
    metalness: 0.75
  });

  let stardustTrail = null;
  let stardustEnabled = true;
  let charMotionEnabled = !prefersReducedMotion;
  const contactTex = createContactShadowTexture();
  const devCharacter = createDeveloperCharacter(contactTex, isSoftwareGl);
  scene.add(devCharacter.root);

  /* ===== 5-PHASE JUMP & LANDING STATE MACHINE ===== */
  // Phases: 'READY' | 'TAKEOFF' | 'JUMP' | 'LANDING' | 'SETTLE'
  const jumpState = {
    phase: 'READY',
    phaseTimer: 0,
    settledStep: 0,
    desiredStep: 0,
    fromStep: 0,
    toStep: 0,
    squatAlpha: 0,
    isMultiHop: false
  };

  const sharedMats = new Set([
    bodyMat,
    topDeckMat,
    shelfMat,
    standoffMat,
    padRingMat,
    padInnerMat,
    stairTreadMat,
    stairNoseMat,
    stairGlowMat,
    stringerMat
  ]);

  const disposeObjectTree = (root) => {
    root.traverse((obj) => {
      if (obj.geometry && typeof obj.geometry.dispose === 'function') {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m && !sharedMats.has(m)) {
            if (m.map && m.map !== contactTex && typeof m.map.dispose === 'function') {
              m.map.dispose();
            }
            if (typeof m.dispose === 'function') {
              m.dispose();
            }
          }
        });
      }
    });
    while (root.children.length > 0) {
      root.remove(root.children[0]);
    }
  };

  const placeCharacterOnStep = (stepIdx) => {
    if (!monolithEntries.length) return;
    const clamped = Math.max(0, Math.min(monolithEntries.length - 1, stepIdx));
    const entry = monolithEntries[clamped];
    devCharacter.root.position.copy(entry.standPos);
    devCharacter.applyGroundedSquatIK(0);
    if (devCharacter.shadowDisc) {
      devCharacter.shadowDisc.position.y = 0.01;
      devCharacter.shadowDisc.scale.setScalar(1);
      devCharacter.shadowDisc.material.opacity = 0.86;
    }
  };

  const rebuildStaircase = () => {
    disposeObjectTree(staircaseGroup);
    monolithEntries.length = 0;
    clickableMeshes.length = 0;
    if (stardustTrail) {
      stardustTrail.dispose();
      stardustTrail = null;
    }

    const stepCount = currentMilestones.length;
    const denom = Math.max(1, stepCount - 1);
    const halfSpan = (stepCount - 1) / 2;

    // Pre-build reusable beveled geometries for floating decks and intermediate treads
    const deckGeo = createBeveledSlabGeometry(DECK_W, DECK_THICK, DECK_D, 0.16, 0.045);
    const edgeGlowGeo = createBeveledSlabGeometry(DECK_W + 0.05, 0.055, DECK_D + 0.05, 0.17, 0.012);
    const subTreadGeo = createBeveledSlabGeometry(0.44, 0.11, 1.26, 0.06, 0.022);
    const subGlowGeo = createBeveledSlabGeometry(0.46, 0.032, 1.22, 0.05, 0.008);

    const monoW = 2.34;
    const monoD = 2.02;
    const floatGap = 0.10;

    for (let i = 0; i < stepCount; i += 1) {
      const milestone = currentMilestones[i];
      const progress = i / denom;

      const monoH = BASE_TOP_Y + i * STEP_RISE;
      const posX = (i - halfSpan) * STEP_DX;
      const posZ = (halfSpan - i) * (-STEP_DZ);

      const unit = new THREE.Group();
      unit.position.set(posX, 0, posZ);

      // Soft floor shadow under pillar
      if (contactTex) {
        const monoShadow = new THREE.Mesh(
          new THREE.PlaneGeometry(DECK_W * 1.4, DECK_D * 1.4),
          new THREE.MeshBasicMaterial({
            map: contactTex,
            transparent: true,
            opacity: 0.72,
            depthWrite: false
          })
        );
        monoShadow.rotation.x = -Math.PI / 2;
        monoShadow.position.y = 0.008;
        unit.add(monoShadow);
      }

      // Lower recessed graphite support column (leaving visible floating gap under top deck)
      const pillarH = Math.max(0.6, monoH - DECK_THICK - floatGap);
      const pillarGeo = createBeveledSlabGeometry(monoW, pillarH, monoD, 0.12, 0.03);
      const pillar = new THREE.Mesh(pillarGeo, bodyMat);
      pillar.position.y = pillarH;
      pillar.castShadow = !isSoftwareGl;
      pillar.receiveShadow = !isSoftwareGl;
      pillar.userData.milestoneIdx = i;
      unit.add(pillar);
      clickableMeshes.push(pillar);

      // Brushed steel cantilever standoffs inside floating gap
      const standoffH = floatGap + 0.04;
      const standoffOffsets = [
        [-monoW * 0.34, -monoD * 0.34],
        [monoW * 0.34, -monoD * 0.34],
        [-monoW * 0.34, monoD * 0.34],
        [monoW * 0.34, monoD * 0.34]
      ];
      standoffOffsets.forEach(([sx, sz]) => {
        const pin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.065, 0.08, standoffH, 10),
          standoffMat
        );
        pin.position.set(sx, pillarH + standoffH / 2 - 0.01, sz);
        unit.add(pin);
      });

      // Beveled Floating Step Tread (exact top surface strictly at local y = monoH)
      const topPlate = new THREE.Mesh(deckGeo.clone(), topDeckMat);
      topPlate.position.y = monoH;
      topPlate.castShadow = !isSoftwareGl;
      topPlate.receiveShadow = !isSoftwareGl;
      topPlate.userData.milestoneIdx = i;
      unit.add(topPlate);
      clickableMeshes.push(topPlate);

      // Subtle crimson illuminated perimeter trim tucked right under the floating tread overhang
      const trimMat = new THREE.MeshStandardMaterial({
        color: 0xdc263b,
        emissive: 0xdc263b,
        emissiveIntensity: 0.45,
        roughness: 0.22
      });
      const underGlow = new THREE.Mesh(edgeGlowGeo.clone(), trimMat);
      underGlow.position.y = monoH - DECK_THICK + 0.025;
      unit.add(underGlow);

      // Floor anchor accent collar
      const bottomBarMat = new THREE.MeshStandardMaterial({
        color: milestone.accentHex,
        emissive: milestone.accentHex,
        emissiveIntensity: 0.55,
        roughness: 0.25
      });
      const bottomBar = new THREE.Mesh(
        createBeveledSlabGeometry(monoW + 0.14, 0.09, monoD + 0.14, 0.12, 0.02),
        bottomBarMat
      );
      bottomBar.position.y = 0.19;
      unit.add(bottomBar);

      // Crisp Standing Target Pad + Expanding Landing Energy Ring on top deck surface
      const padInner = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), padInnerMat);
      padInner.rotation.x = -Math.PI / 2;
      padInner.position.set(STAND_OFFSET_X, monoH + 0.003, STAND_OFFSET_Z);
      unit.add(padInner);

      const padRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.39, 36), padRingMat);
      padRing.rotation.x = -Math.PI / 2;
      padRing.position.set(STAND_OFFSET_X, monoH + 0.004, STAND_OFFSET_Z);
      unit.add(padRing);

      const landingRingMat = new THREE.MeshBasicMaterial({
        color: 0xdc263b,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const landingRing = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.37, 40), landingRingMat);
      landingRing.rotation.x = -Math.PI / 2;
      landingRing.position.set(STAND_OFFSET_X, monoH + 0.007, STAND_OFFSET_Z);
      unit.add(landingRing);

      // Front milestone plaque mounted cleanly on lower pedestal face
      const labelTex = createMonolithLabelTexture(milestone, maxAniso);
      if (labelTex) {
        const plaqueMat = new THREE.MeshStandardMaterial({
          map: labelTex,
          roughness: 0.4,
          metalness: 0.16
        });
        const plaqueH = Math.min(1.22, pillarH * 0.72);
        const plaqueW = monoW * 0.9;
        const plaque = new THREE.Mesh(new THREE.PlaneGeometry(plaqueW, plaqueH), plaqueMat);
        plaque.position.set(0, pillarH - plaqueH * 0.52 - 0.1, monoD / 2 + 0.015);
        plaque.userData.milestoneIdx = i;
        unit.add(plaque);
        clickableMeshes.push(plaque);
      }

      // Subtle architectural side shelf prop
      const shelfCount = i >= 1 ? 2 : 1;
      for (let s = 0; s < shelfCount; s += 1) {
        const shelfY = Math.max(0.45, pillarH * (0.34 + s * 0.28));
        const shelfX = s % 2 === 0 ? 0.52 : -0.44;
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.44), shelfMat);
        shelf.position.set(shelfX, shelfY, monoD / 2 + 0.2);
        unit.add(shelf);

        const propColor = s === 0 ? 0xdc263b : 0xb8c4d1;
        const propMat = new THREE.MeshStandardMaterial({
          color: propColor,
          emissive: propColor,
          emissiveIntensity: 0.55,
          roughness: 0.24,
          metalness: 0.52
        });
        const propGeo =
          (i + s) % 2 === 0
            ? new THREE.CylinderGeometry(0.095, 0.06, 0.18, 10)
            : new THREE.OctahedronGeometry(0.1, 0);
        const prop = new THREE.Mesh(propGeo, propMat);
        prop.position.set(shelfX, shelfY + 0.13, monoD / 2 + 0.2);
        unit.add(prop);
      }

      // Floating 3D Milestone Icon hovering back-right above the deck (clear of developer character)
      const iconGroup = createFloatingIcon(i, milestone.accentHex, milestone.iconName);
      const iconBaseY = monoH + 1.42;
      iconGroup.position.set(0.5, iconBaseY, -0.26);
      iconGroup.traverse((obj) => {
        if (obj.isMesh) {
          obj.userData.milestoneIdx = i;
          clickableMeshes.push(obj);
        }
      });
      unit.add(iconGroup);

      // Connecting intermediate floating beveled stair treads + central floating stringer spine
      if (i < stepCount - 1) {
        const nextH = BASE_TOP_Y + (i + 1) * STEP_RISE;
        const nextX = (i + 1 - halfSpan) * STEP_DX;
        const nextZ = (halfSpan - (i + 1)) * (-STEP_DZ);

        const startPt = new THREE.Vector3(posX + DECK_W / 2 - 0.12, monoH, posZ);
        const endPt = new THREE.Vector3(nextX - DECK_W / 2 + 0.12, nextH, nextZ);

        const bridgeVec = new THREE.Vector3().subVectors(endPt, startPt);
        const bridgeLen = bridgeVec.length();
        const yaw = Math.atan2(-bridgeVec.z, bridgeVec.x);

        // Sleek floating spine beam underneath intermediate steps
        const stringerPivot = new THREE.Group();
        stringerPivot.position.lerpVectors(startPt, endPt, 0.5);
        stringerPivot.position.y -= 0.18;
        stringerPivot.rotation.y = yaw;
        const pitch = Math.atan2(bridgeVec.y, Math.hypot(bridgeVec.x, bridgeVec.z));
        stringerPivot.rotation.z = pitch;
        const stringer = new THREE.Mesh(
          new THREE.BoxGeometry(bridgeLen + 0.35, 0.09, 0.26),
          stringerMat
        );
        stringerPivot.add(stringer);
        staircaseGroup.add(stringerPivot);

        const flights = 4;
        for (let t = 0; t < flights; t += 1) {
          const frac = (t + 0.5) / flights;
          const sx = THREE.MathUtils.lerp(startPt.x, endPt.x, frac);
          const sy = THREE.MathUtils.lerp(startPt.y, endPt.y, frac);
          const sz = THREE.MathUtils.lerp(startPt.z, endPt.z, frac);

          const stepPivot = new THREE.Group();
          stepPivot.position.set(sx, sy, sz);
          stepPivot.rotation.y = yaw;

          const tread = new THREE.Mesh(subTreadGeo.clone(), stairTreadMat);
          tread.castShadow = !isSoftwareGl;
          tread.receiveShadow = !isSoftwareGl;

          const nosing = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.025, 1.18), stairNoseMat);
          nosing.position.set(0.18, -0.008, 0);

          const riserGlow = new THREE.Mesh(subGlowGeo.clone(), stairGlowMat);
          riserGlow.position.y = -0.095;

          stepPivot.add(tread, nosing, riserGlow);
          staircaseGroup.add(stepPivot);
        }
      }

      staircaseGroup.add(unit);

      const standPos = new THREE.Vector3(posX + STAND_OFFSET_X, monoH, posZ + STAND_OFFSET_Z);
      const focusTarget = new THREE.Vector3(posX, monoH * 0.78 + 0.35, posZ);
      const focusCam = focusTarget.clone().add(FOCUS_CAMERA_OFFSET);

      monolithEntries.push({
        index: i,
        milestone,
        unit,
        monoH,
        standPos,
        trimMat,
        bottomBarMat,
        landingRing,
        landingRingMat,
        landingPulseTimer: 0,
        iconGroup,
        iconBaseY,
        focusCam,
        focusTarget,
        progress
      });
    }

    // Dispose template geometries after cloning into meshes
    deckGeo.dispose();
    edgeGlowGeo.dispose();
    subTreadGeo.dispose();
    subGlowGeo.dispose();

    stardustTrail = createDigitalStardustTrail(scene, monolithEntries, maxDpr, isCompactDevice);
    stardustTrail.setVisible(stardustEnabled);
    clickableMeshes.push(devCharacter.root);

    // Reset jump state safely within new milestone bounds
    const safeStart = Math.max(0, Math.min(monolithEntries.length - 1, highlightedStepIndex));
    jumpState.phase = 'READY';
    jumpState.phaseTimer = 0;
    jumpState.settledStep = safeStart;
    jumpState.desiredStep = safeStart;
    jumpState.fromStep = safeStart;
    jumpState.toStep = safeStart;
    jumpState.squatAlpha = 0;

    placeCharacterOnStep(safeStart);
    _trackAnchor.copy(monolithEntries[safeStart]?.standPos || OVERVIEW_TARGET);
    renderMilestoneHud();
  };

  rebuildStaircase();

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
    manualFocusLock = false;
    syncViewButtons(activeView);
    panProgress = THREE.MathUtils.clamp(nextProgress, 0, 1);
    syncPanSlider();
    needsCameraGlide = true;

    const targetIdx = Math.round(panProgress * Math.max(0, monolithEntries.length - 1));
    jumpState.desiredStep = targetIdx;
    syncStepButtons(targetIdx);

    if (prefersReducedMotion) {
      jumpState.settledStep = targetIdx;
      placeCharacterOnStep(targetIdx);
      const preset = VIEW_PRESETS[activeView] || VIEW_PRESETS.overview;
      const span = Math.max(1, monolithEntries.length - 1) * STEP_DX * 0.48;
      const tx = THREE.MathUtils.lerp(-span, span, panProgress);
      const ty = THREE.MathUtils.lerp(1.7, 1.7 + (monolithEntries.length - 1) * 0.52, panProgress);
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
        manualFocusLock = false;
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
    manualFocusLock = false;
    zoomFactor = 1.0;
    syncZoomReadout();
    syncViewButtons(viewKey);
    closeMilestoneDrawer();
    needsCameraGlide = true;

    if (prefersReducedMotion) {
      const preset = VIEW_PRESETS[viewKey];
      const entry = monolithEntries[highlightedStepIndex] || monolithEntries[0];
      if (entry) controls.target.copy(entry.focusTarget);
      _viewOffset.copy(preset.offset).multiplyScalar(responsiveViewScale / zoomFactor);
      camera.position.copy(controls.target).add(_viewOffset);
      controls.update();
      needsCameraGlide = false;
    }
  };

  const selectMilestone = (idx, openDrawer = true) => {
    tourActive = false;
    syncViewButtons(activeView);

    if (idx < 0 || idx >= currentMilestones.length) {
      activeIndex = -1;
      manualFocusLock = false;
      closeMilestoneDrawer(true);
      needsCameraGlide = true;
      return;
    }

    const wasDrawerOpen = drawerEl ? drawerEl.classList.contains('is-open') : false;

    activeIndex = idx;
    manualFocusLock = true;
    jumpState.desiredStep = idx;
    panProgress = currentMilestones.length > 1 ? idx / (currentMilestones.length - 1) : 0.5;
    zoomFactor = 1.0;
    syncZoomReadout();
    syncPanSlider();
    syncStepButtons(idx);
    needsCameraGlide = true;

    if (openDrawer) {
      openMilestoneDrawer(idx);
    }
    journeyAudio.playFocusCue(idx, openDrawer && !wasDrawerOpen);

    if (prefersReducedMotion || !charMotionEnabled) {
      jumpState.phase = 'READY';
      jumpState.settledStep = idx;
      jumpState.fromStep = idx;
      jumpState.toStep = idx;
      placeCharacterOnStep(idx);
      const focused = monolithEntries[idx];
      if (focused) {
        controls.target.copy(focused.focusTarget);
        _viewOffset.copy(FOCUS_CAMERA_OFFSET).multiplyScalar(responsiveViewScale / zoomFactor);
        camera.position.copy(controls.target).add(_viewOffset);
        controls.update();
      }
      needsCameraGlide = false;
    }
  };

  if (stepsContainer) {
    stepsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.journey3d-step-btn');
      if (!btn) return;
      const idx = Number.parseInt(btn.dataset.milestone || '-1', 10);
      if (!Number.isNaN(idx) && idx >= 0) selectMilestone(idx, true);
    });
  }

  if (activeReadoutBtn) {
    activeReadoutBtn.addEventListener('click', () => {
      selectMilestone(highlightedStepIndex, true);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (!currentMilestones.length) return;
      const cur = activeIndex >= 0 ? activeIndex : highlightedStepIndex;
      const next = cur <= 0 ? currentMilestones.length - 1 : cur - 1;
      selectMilestone(next, true);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (!currentMilestones.length) return;
      const cur = activeIndex >= 0 ? activeIndex : highlightedStepIndex;
      const next = (cur + 1) % currentMilestones.length;
      selectMilestone(next, true);
    });
  }

  if (panSlider) {
    panSlider.addEventListener('input', (e) => {
      const val = Number.parseFloat(e.target.value);
      applyPanProgress((Number.isNaN(val) ? 50 : val) / 100);
    });
  }

  if (zoomInBtn) zoomInBtn.addEventListener('click', () => applyZoom(1.18));
  if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => applyZoom(1 / 1.18));

  if (wheelZoomToggleBtn) {
    wheelZoomToggleBtn.addEventListener('click', () => {
      wheelZoomEnabled = !wheelZoomEnabled;
      wheelZoomToggleBtn.classList.toggle('is-active', wheelZoomEnabled);
      wheelZoomToggleBtn.setAttribute('aria-pressed', String(wheelZoomEnabled));
    });
  }

  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setDynamicView(btn.dataset.view || 'overview');
    });
  });

  if (tourBtn && prefersReducedMotion) {
    tourBtn.disabled = true;
    tourBtn.title = 'Disabled when Reduced Motion is active';
  }

  if (drawerCloseBtn) {
    drawerCloseBtn.addEventListener('click', () => {
      closeMilestoneDrawer(true);
      activeIndex = -1;
      manualFocusLock = false;
      tourActive = !prefersReducedMotion;
      syncViewButtons(activeView);
      needsCameraGlide = !tourActive;
    });
  }

  if (drawerNextEl) {
    drawerNextEl.addEventListener('click', () => {
      if (!currentMilestones.length) return;
      const base = activeIndex >= 0 ? activeIndex : highlightedStepIndex;
      const next = (base + 1) % currentMilestones.length;
      selectMilestone(next, true);
    });
  }

  stageEl.addEventListener(
    'wheel',
    (e) => {
      if (e.target && e.target.closest && e.target.closest('.journey3d-drawer')) return;
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);

      if (e.ctrlKey || wheelZoomEnabled) {
        if (absY > 0.5) {
          e.preventDefault();
          applyZoom(e.deltaY < 0 ? 1.09 : 1 / 1.09);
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
    const hits = raycaster.intersectObjects(clickableMeshes, true);

    if (hits.length > 0) {
      const hitObj = hits[0].object;
      const idx = hitObj.userData.isCharacter
        ? jumpState.settledStep
        : typeof hitObj.userData.milestoneIdx === 'number'
          ? hitObj.userData.milestoneIdx
          : -1;
      if (idx >= 0 && monolithEntries[idx]) {
        if (hoveredIndex !== idx) {
          journeyAudio.playHoverTick(idx);
        }
        hoveredIndex = idx;
        renderer.domElement.style.cursor = 'pointer';

        if (hoverTag) {
          const entry = monolithEntries[idx];
          _projVec.set(entry.unit.position.x, entry.iconBaseY + 0.92, entry.unit.position.z);
          _projVec.project(camera);
          const w = canvasWrap.clientWidth;
          const h = canvasWrap.clientHeight;
          const sx = (_projVec.x * 0.5 + 0.5) * w;
          const sy = (-_projVec.y * 0.5 + 0.5) * h;
          hoverTag.textContent = `${entry.milestone.num} · ${entry.milestone.title}`;
          hoverTag.style.left = `${Math.max(70, Math.min(w - 70, sx))}px`;
          hoverTag.style.top = `${Math.max(46, Math.min(h - 96, sy))}px`;
          hoverTag.classList.add('is-visible');
        }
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
    if (dx * dx + dy * dy > 36) return;

    updatePointerNdc(e.clientX, e.clientY);
    raycaster.setFromCamera(_pointerNdc, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, true);
    if (hits.length > 0) {
      const hitObj = hits[0].object;
      const idx = hitObj.userData.isCharacter
        ? jumpState.settledStep
        : typeof hitObj.userData.milestoneIdx === 'number'
          ? hitObj.userData.milestoneIdx
          : -1;
      if (idx >= 0) selectMilestone(idx, true);
    }
  });

  stageEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (currentMilestones.length) {
        const cur = activeIndex >= 0 ? activeIndex : highlightedStepIndex;
        selectMilestone((cur + 1) % currentMilestones.length, true);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (currentMilestones.length) {
        const cur = activeIndex >= 0 ? activeIndex : highlightedStepIndex;
        selectMilestone(cur <= 0 ? currentMilestones.length - 1 : cur - 1, true);
      }
    } else if (e.key === '=' || e.key === '+') {
      e.preventDefault();
      applyZoom(1.16);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      applyZoom(1 / 1.16);
    } else if (e.key === 'Escape') {
      closeMilestoneDrawer(true);
      activeIndex = -1;
      manualFocusLock = false;
      tourActive = !prefersReducedMotion;
      syncViewButtons(activeView);
      needsCameraGlide = !tourActive;
    }
  });

  /* ===== NATURAL SCROLL SYNCHRONIZATION ===== */
  let scrollProgress = 0.0;
  let lastWindowScrollY = window.scrollY || 0;

  const updateSectionScroll = (fromUserScroll = false) => {
    const rect = stageEl.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    // Map section pass across viewport cleanly to [0..1]
    const raw = (vh * 0.72 - rect.top) / Math.max(1, rect.height * 0.65 + vh * 0.32);
    scrollProgress = THREE.MathUtils.clamp(raw, 0, 1);

    if (!manualFocusLock && currentMilestones.length > 1) {
      const scrollStepIdx = Math.round(scrollProgress * (currentMilestones.length - 1));
      const curScrollY = window.scrollY || 0;
      const moved = Math.abs(curScrollY - lastWindowScrollY) > 1;
      if (fromUserScroll && moved) {
        lastWindowScrollY = curScrollY;
        if (scrollStepIdx !== jumpState.desiredStep) {
          jumpState.desiredStep = scrollStepIdx;
          panProgress = scrollStepIdx / (currentMilestones.length - 1);
          syncPanSlider();
          syncStepButtons(scrollStepIdx);
        }
      }
    }

    if (prefersReducedMotion && stardustTrail) {
      const staticProg =
        highlightedStepIndex / Math.max(1, currentMilestones.length - 1);
      stardustTrail.setStaticProgress(staticProg);
      if (!manualFocusLock && currentMilestones.length > 1) {
        const snapIdx = Math.round(scrollProgress * (currentMilestones.length - 1));
        jumpState.settledStep = snapIdx;
        jumpState.desiredStep = snapIdx;
        placeCharacterOnStep(snapIdx);
        syncStepButtons(snapIdx);
      }
    }
  };

  window.addEventListener('scroll', () => updateSectionScroll(true), { passive: true });
  updateSectionScroll(false);

  /* ===== RESIZE OBSERVER ===== */
  const handleResize = () => {
    const w = canvasWrap.clientWidth;
    const h = canvasWrap.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    isCompactDevice = w < 900;
    if (w < 680) {
      responsiveViewScale = 1.38;
      camera.fov = 48;
    } else if (w < 1024) {
      responsiveViewScale = 1.16;
      camera.fov = 44;
    } else {
      responsiveViewScale = 1.0;
      camera.fov = 42;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (stardustTrail) {
      stardustTrail.setPixelRatio(renderer.getPixelRatio());
    }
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

  function updateCharacterJumpAnimation(dt, elapsed) {
    const count = monolithEntries.length;
    if (!count) return;

    const maxIdx = count - 1;
    const desired = THREE.MathUtils.clamp(jumpState.desiredStep, 0, maxIdx);

    if (prefersReducedMotion || !charMotionEnabled) {
      jumpState.phase = 'READY';
      jumpState.settledStep = desired;
      jumpState.fromStep = desired;
      jumpState.toStep = desired;
      placeCharacterOnStep(desired);
      devCharacter.root.rotation.y = 0.22;
      devCharacter.torsoPivot.rotation.set(0, 0, 0);
      devCharacter.headPivot.rotation.set(0, 0, 0);
      devCharacter.leftArmPivot.rotation.set(0, 0, 0);
      devCharacter.leftElbowPivot.rotation.set(0, 0, 0);
      devCharacter.rightArmPivot.rotation.set(-0.34, 0, 0);
      devCharacter.rightElbowPivot.rotation.set(-0.22, 0, 0);
      return;
    }

    const hopsRemaining = Math.abs(desired - jumpState.settledStep);
    jumpState.isMultiHop = hopsRemaining > 1;
    const speedScale = jumpState.isMultiHop ? 1.55 : 1.0;

    // 1. State Machine Transitions
    if (jumpState.phase === 'READY') {
      const settledEntry = monolithEntries[jumpState.settledStep] || monolithEntries[0];
      devCharacter.root.position.copy(settledEntry.standPos);
      jumpState.squatAlpha = THREE.MathUtils.damp(jumpState.squatAlpha, 0, 14, dt);
      devCharacter.applyGroundedSquatIK(jumpState.squatAlpha);

      // Subtle breathing & idle look
      const breath = Math.sin(elapsed * 2.4) * 0.014;
      devCharacter.torsoPivot.rotation.x = Math.sin(elapsed * 1.9) * 0.024;
      devCharacter.headPivot.rotation.y = Math.sin(elapsed * 1.15) * 0.13;
      devCharacter.headPivot.rotation.x = Math.sin(elapsed * 2.1) * 0.032;
      devCharacter.leftArmPivot.rotation.x = Math.sin(elapsed * 2.4) * 0.04;
      devCharacter.leftElbowPivot.rotation.x = -0.18;
      devCharacter.rightArmPivot.rotation.x = -0.38 + breath * 1.6;
      devCharacter.rightElbowPivot.rotation.x = -0.24;
      devCharacter.bodyRoot.position.y = Math.max(0, breath * 0.35);

      // Turn smoothly toward audience in Ready idle
      let yawDelta = 0.22 - devCharacter.root.rotation.y;
      while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
      while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
      devCharacter.root.rotation.y += yawDelta * Math.min(1, dt * 6.5);

      if (devCharacter.shadowDisc) {
        devCharacter.shadowDisc.position.y = 0.01;
        devCharacter.shadowDisc.scale.setScalar(1.0);
        devCharacter.shadowDisc.material.opacity = 0.86;
      }

      if (desired !== jumpState.settledStep) {
        jumpState.phase = 'TAKEOFF';
        jumpState.phaseTimer = 0;
        jumpState.fromStep = jumpState.settledStep;
        jumpState.toStep = THREE.MathUtils.clamp(
          jumpState.settledStep + Math.sign(desired - jumpState.settledStep),
          0,
          maxIdx
        );
      }
    } else if (jumpState.phase === 'TAKEOFF') {
      const duration = 0.21 / speedScale;
      jumpState.phaseTimer += dt;
      const u = THREE.MathUtils.clamp(jumpState.phaseTimer / duration, 0, 1);
      // Smooth ease-out crouch anticipation
      const crouchCurve = Math.sin(u * Math.PI * 0.5);
      const fromEntry = monolithEntries[jumpState.fromStep];
      const toEntry = monolithEntries[jumpState.toStep];

      devCharacter.root.position.copy(fromEntry.standPos);
      devCharacter.bodyRoot.position.y = 0;
      jumpState.squatAlpha = crouchCurve * 0.56;
      devCharacter.applyGroundedSquatIK(jumpState.squatAlpha);

      // Rotate toward target platform before pushing off
      const targetYaw = Math.atan2(
        toEntry.standPos.x - fromEntry.standPos.x,
        toEntry.standPos.z - fromEntry.standPos.z
      );
      let yawDelta = targetYaw - devCharacter.root.rotation.y;
      while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
      while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
      devCharacter.root.rotation.y += yawDelta * Math.min(1, dt * 16);

      // Torso leans forward, arms coil back/down
      devCharacter.torsoPivot.rotation.x = crouchCurve * 0.24;
      devCharacter.headPivot.rotation.x = -crouchCurve * 0.14;
      devCharacter.headPivot.rotation.y = THREE.MathUtils.damp(devCharacter.headPivot.rotation.y, 0, 14, dt);
      devCharacter.leftArmPivot.rotation.x = crouchCurve * 0.62;
      devCharacter.leftElbowPivot.rotation.x = -0.35 * crouchCurve;
      devCharacter.rightArmPivot.rotation.x = -0.22 + crouchCurve * 0.42;
      devCharacter.rightElbowPivot.rotation.x = -0.28;

      if (u >= 1) {
        jumpState.phase = 'JUMP';
        jumpState.phaseTimer = 0;
        if (stardustTrail && stardustEnabled) {
          stardustTrail.emitStepBurst(fromEntry.standPos, false);
        }
      }
    } else if (jumpState.phase === 'JUMP') {
      const duration = 0.52 / speedScale;
      jumpState.phaseTimer += dt;
      const u = THREE.MathUtils.clamp(jumpState.phaseTimer / duration, 0, 1);

      const fromEntry = monolithEntries[jumpState.fromStep];
      const toEntry = monolithEntries[jumpState.toStep];
      _jumpStart.copy(fromEntry.standPos);
      _jumpEnd.copy(toEntry.standPos);

      // Horizontal progress (smooth ease in-out)
      const hEase = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
      const cx = THREE.MathUtils.lerp(_jumpStart.x, _jumpEnd.x, hEase);
      const cz = THREE.MathUtils.lerp(_jumpStart.z, _jumpEnd.z, hEase);

      // Quadratic Bezier vertical trajectory strictly clearing max(y0, y1) + apexClearance
      const apexClearance = 1.28;
      const yCtrl = Math.max(_jumpStart.y, _jumpEnd.y) + apexClearance;
      const invU = 1 - u;
      const cy = invU * invU * _jumpStart.y + 2 * invU * u * yCtrl + u * u * _jumpEnd.y;

      devCharacter.root.position.set(cx, cy, cz);
      devCharacter.bodyRoot.position.y = 0;

      // Face flight direction
      const flightYaw = Math.atan2(_jumpEnd.x - _jumpStart.x, _jumpEnd.z - _jumpStart.z);
      let yawDelta = flightYaw - devCharacter.root.rotation.y;
      while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
      while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
      devCharacter.root.rotation.y += yawDelta * Math.min(1, dt * 14);

      // Natural mid-air body tilt & limb pose:
      // Takeoff spring -> mid-air tuck -> pre-landing extension at u -> 1
      const airArc = Math.sin(u * Math.PI);
      const preLandAlpha = u < 0.35
        ? THREE.MathUtils.lerp(0.54, 0.28, u / 0.35)
        : u < 0.72
          ? 0.28 + Math.sin(((u - 0.35) / 0.37) * Math.PI) * 0.24
          : THREE.MathUtils.lerp(0.28, 0.16, (u - 0.72) / 0.28);

      // Asymmetric knee tuck near apex, converging cleanly to pre-landing posture
      const splitWave = airArc * (1 - Math.max(0, (u - 0.68) / 0.32));
      const leftAlpha = preLandAlpha + splitWave * 0.22;
      const rightAlpha = Math.max(0.06, preLandAlpha - splitWave * 0.12);

      const sinBL = Math.min(0.96, (THIGH_LEN / SHIN_LEN) * Math.sin(leftAlpha));
      const betaL = Math.asin(sinBL);
      const sinBR = Math.min(0.96, (THIGH_LEN / SHIN_LEN) * Math.sin(rightAlpha));
      const betaR = Math.asin(sinBR);

      const avgHipY =
        FOOT_H +
        0.5 * (THIGH_LEN * Math.cos(leftAlpha) + SHIN_LEN * Math.cos(betaL) + THIGH_LEN * Math.cos(rightAlpha) + SHIN_LEN * Math.cos(betaR));

      devCharacter.leftLeg.hipPivot.position.y = avgHipY;
      devCharacter.rightLeg.hipPivot.position.y = avgHipY;
      devCharacter.leftLeg.hipPivot.rotation.x = -leftAlpha;
      devCharacter.leftLeg.kneePivot.rotation.x = leftAlpha + betaL;
      devCharacter.leftLeg.anklePivot.rotation.x = -betaL * 0.4;

      devCharacter.rightLeg.hipPivot.rotation.x = -rightAlpha;
      devCharacter.rightLeg.kneePivot.rotation.x = rightAlpha + betaR;
      devCharacter.rightLeg.anklePivot.rotation.x = -betaR * 0.4;
      devCharacter.torsoPivot.position.y = avgHipY;

      // Forward body pitch during climb/flight, uprightening before landing
      devCharacter.torsoPivot.rotation.x = 0.24 * airArc + 0.08 * (1 - u);
      devCharacter.headPivot.rotation.x = -0.1 * airArc;
      devCharacter.leftArmPivot.rotation.x = -0.95 * airArc + 0.25 * (1 - airArc);
      devCharacter.leftElbowPivot.rotation.x = -0.45 * airArc;
      devCharacter.rightArmPivot.rotation.x = -0.58 * airArc - 0.22;
      devCharacter.rightElbowPivot.rotation.x = -0.35;

      // Dynamic contact shadow tracks platform below without floating in empty air
      if (devCharacter.shadowDisc) {
        const refGroundY = u < 0.5 ? _jumpStart.y : _jumpEnd.y;
        const clearance = Math.max(0, cy - refGroundY);
        const gapFade = Math.max(0.18, 1 - Math.sin(u * Math.PI) * 0.72);
        devCharacter.shadowDisc.position.y = refGroundY - cy + 0.01;
        const s = Math.max(0.42, 1 - clearance * 0.28);
        devCharacter.shadowDisc.scale.setScalar(s);
        devCharacter.shadowDisc.material.opacity = 0.78 * gapFade;
      }

      // Emit subtle jump light trail behind character
      if (stardustTrail && stardustEnabled && Math.random() < 0.72) {
        _charPos.set(cx, cy, cz);
        stardustTrail.emitJumpWake(_charPos, 1);
      }

      if (u >= 1) {
        jumpState.phase = 'LANDING';
        jumpState.phaseTimer = 0;
        jumpState.settledStep = jumpState.toStep;
        devCharacter.root.position.copy(_jumpEnd);
        devCharacter.applyGroundedSquatIK(0.16);
        // Trigger landing energy ring & particle burst + sound chime
        toEntry.landingPulseTimer = 0.6;
        if (stardustTrail && stardustEnabled) {
          stardustTrail.emitStepBurst(_jumpEnd, true);
        }
        journeyAudio.playStepLandCue(jumpState.toStep);
      }
    } else if (jumpState.phase === 'LANDING') {
      const duration = 0.28 / speedScale;
      jumpState.phaseTimer += dt;
      const u = THREE.MathUtils.clamp(jumpState.phaseTimer / duration, 0, 1);

      const landedEntry = monolithEntries[jumpState.settledStep];
      devCharacter.root.position.copy(landedEntry.standPos);
      devCharacter.bodyRoot.position.y = 0;

      // Fast impact compression peaking at u=0.28 then smooth recovery to 0
      const impact =
        u < 0.28
          ? THREE.MathUtils.lerp(0.16, 0.54, Math.sin((u / 0.28) * Math.PI * 0.5))
          : THREE.MathUtils.lerp(0.54, 0.0, 1 - Math.pow(1 - (u - 0.28) / 0.72, 2.2));

      jumpState.squatAlpha = impact;
      devCharacter.applyGroundedSquatIK(impact);

      devCharacter.torsoPivot.rotation.x = impact * 0.28;
      devCharacter.headPivot.rotation.x = -impact * 0.14;
      devCharacter.leftArmPivot.rotation.x = THREE.MathUtils.lerp(-0.32, 0.05, u);
      devCharacter.leftElbowPivot.rotation.x = -0.22;
      devCharacter.rightArmPivot.rotation.x = THREE.MathUtils.lerp(-0.48, -0.36, u);
      devCharacter.rightElbowPivot.rotation.x = -0.24;

      if (devCharacter.shadowDisc) {
        devCharacter.shadowDisc.position.y = 0.01;
        devCharacter.shadowDisc.scale.setScalar(1.0 + impact * 0.22);
        devCharacter.shadowDisc.material.opacity = 0.88;
      }

      if (u >= 1) {
        jumpState.phase = 'SETTLE';
        jumpState.phaseTimer = 0;
      }
    } else if (jumpState.phase === 'SETTLE') {
      const duration = jumpState.isMultiHop ? 0.06 : 0.18;
      jumpState.phaseTimer += dt;
      const settledEntry = monolithEntries[jumpState.settledStep];
      devCharacter.root.position.copy(settledEntry.standPos);
      jumpState.squatAlpha = THREE.MathUtils.damp(jumpState.squatAlpha, 0, 16, dt);
      devCharacter.applyGroundedSquatIK(jumpState.squatAlpha);
      devCharacter.torsoPivot.rotation.x = THREE.MathUtils.damp(devCharacter.torsoPivot.rotation.x, 0, 14, dt);
      devCharacter.headPivot.rotation.x = THREE.MathUtils.damp(devCharacter.headPivot.rotation.x, 0, 14, dt);

      if (jumpState.phaseTimer >= duration) {
        jumpState.phase = 'READY';
        jumpState.phaseTimer = 0;
      }
    }
  }

  function animate(now) {
    if (!isVisible || contextLost) {
      rafId = 0;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const elapsed = now * 0.001;

    // 1. Update Character Jump & Landing Animation
    updateCharacterJumpAnimation(dt, elapsed);

    const activeOrSettledIdx = activeIndex >= 0 ? activeIndex : jumpState.settledStep;

    // 2. Update Floating Icons, Crimson Step Trim Glow & Landing Energy Rings
    for (let i = 0; i < monolithEntries.length; i += 1) {
      const entry = monolithEntries[i];
      const isAct = i === activeOrSettledIdx;
      const isHov = i === hoveredIndex;

      if (!prefersReducedMotion) {
        entry.iconGroup.position.y = entry.iconBaseY + Math.sin(elapsed * 1.65 + i * 0.85) * 0.13;
        entry.iconGroup.rotation.y = elapsed * 0.55 + i * 0.5;
      } else {
        entry.iconGroup.position.y = entry.iconBaseY;
      }

      const targetScale = isAct ? 1.22 : isHov ? 1.12 : 1.0;
      const nextScale = THREE.MathUtils.damp(entry.iconGroup.scale.x, targetScale, 8, dt);
      entry.iconGroup.scale.setScalar(nextScale);

      const pulseBoost = entry.landingPulseTimer > 0 ? (entry.landingPulseTimer / 0.6) * 1.4 : 0;
      const activeBreath = isAct && !prefersReducedMotion ? Math.sin(elapsed * 3.0) * 0.22 : 0;
      const targetEmissive = (isAct ? 1.9 : isHov ? 1.45 : 0.42) + pulseBoost + activeBreath;
      entry.trimMat.emissiveIntensity = THREE.MathUtils.damp(
        entry.trimMat.emissiveIntensity,
        targetEmissive,
        10,
        dt
      );

      // Expanding soft crimson landing energy ring
      if (entry.landingPulseTimer > 0) {
        entry.landingPulseTimer = Math.max(0, entry.landingPulseTimer - dt);
        const p = 1 - entry.landingPulseTimer / 0.6;
        const ringScale = 0.9 + p * 2.4;
        entry.landingRing.scale.setScalar(ringScale);
        entry.landingRingMat.opacity = (1 - p) * 0.85;
      } else if (entry.landingRingMat.opacity > 0) {
        entry.landingRingMat.opacity = 0;
      }
    }

    // Move crimson under-glow light smoothly with developer character
    crimsonPool.position.x = THREE.MathUtils.damp(
      crimsonPool.position.x,
      devCharacter.root.position.x,
      3.5,
      dt
    );
    crimsonPool.position.y = THREE.MathUtils.damp(
      crimsonPool.position.y,
      devCharacter.root.position.y + 0.8,
      3.5,
      dt
    );

    // 3. Cinematic Damped Camera Tracking
    if (!userDragging) {
      const charTrackEntry = monolithEntries[jumpState.settledStep] || monolithEntries[0];
      if (charTrackEntry) {
        _trackAnchor.lerp(devCharacter.root.position, Math.min(1, dt * 4.5));
      }

      if (tourActive && !prefersReducedMotion && activeIndex < 0) {
        tourPhase += dt;
        const stepProgress =
          monolithEntries.length > 1 ? jumpState.settledStep / (monolithEntries.length - 1) : 0.5;
        const tx = THREE.MathUtils.lerp(-6.5, 6.5, stepProgress) * 0.55 + _trackAnchor.x * 0.45;
        const ty = THREE.MathUtils.clamp(_trackAnchor.y + 0.6, 2.0, 7.2);
        const tz = _trackAnchor.z * 0.65;
        _targetGoal.set(tx, ty, tz);

        const swingX = Math.sin(tourPhase * 0.42) * 4.6;
        const swingY = 4.4 + Math.cos(tourPhase * 0.34) * 1.6;
        const swingZ = 14.8 + Math.cos(tourPhase * 0.42) * 2.6;
        _viewOffset.set(swingX, swingY, swingZ).multiplyScalar(responsiveViewScale / zoomFactor);
        _camGoal.copy(_targetGoal).add(_viewOffset);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 3.0, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 3.0, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 3.0, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 3.4, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 3.4, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 3.4, dt);
      } else if (activeIndex >= 0 && needsCameraGlide) {
        const focused = monolithEntries[activeIndex];
        if (focused) {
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
        }
      } else if (activeIndex === -1 && needsCameraGlide) {
        const preset = VIEW_PRESETS[activeView] || VIEW_PRESETS.overview;
        const focusEntry = monolithEntries[jumpState.desiredStep] || monolithEntries[0];
        if (focusEntry) {
          _targetGoal.copy(focusEntry.focusTarget);
        } else {
          _targetGoal.copy(OVERVIEW_TARGET);
        }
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
        // Gentle damped follow camera tracking character position across preset view
        const preset = VIEW_PRESETS[activeView] || VIEW_PRESETS.overview;
        _targetGoal.set(_trackAnchor.x * 0.72, Math.max(2.0, _trackAnchor.y * 0.85), _trackAnchor.z * 0.72);
        _viewOffset.copy(preset.offset).multiplyScalar(responsiveViewScale / zoomFactor);
        _camGoal.copy(_targetGoal).add(_viewOffset);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 2.8, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 2.8, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 2.8, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 3.0, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 3.0, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 3.0, dt);
      }
    }

    const trailTarget =
      monolithEntries.length > 1
        ? jumpState.settledStep / (monolithEntries.length - 1)
        : 0.5;
    if (stardustTrail && stardustEnabled) {
      if (prefersReducedMotion) {
        stardustTrail.setStaticProgress(trailTarget);
      } else {
        stardustTrail.update(dt, elapsed, trailTarget);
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

  window.__SA_JOURNEY3D__ = {
    setMilestones(list) {
      currentMilestones = normalizeMilestoneList(list);
      if (activeIndex >= currentMilestones.length) {
        activeIndex = -1;
        manualFocusLock = false;
        closeMilestoneDrawer(false);
      }
      if (highlightedStepIndex >= currentMilestones.length) {
        highlightedStepIndex = Math.max(0, currentMilestones.length - 1);
      }
      hoveredIndex = -1;
      rebuildStaircase();
      if (activeIndex >= 0 && drawerEl && drawerEl.classList.contains('is-open')) {
        openMilestoneDrawer(activeIndex);
      }
    },
    setSettings(anim) {
      if (!anim) return;
      stardustEnabled = anim.stardustTrail !== false && anim.particleField !== false;
      charMotionEnabled = anim.characterMotion !== false;
      if (stardustTrail) {
        stardustTrail.setVisible(stardustEnabled);
      }
      if (typeof anim.journeyAudioCues === 'boolean') {
        journeyAudio.setEnabled(anim.journeyAudioCues);
        syncAudioToggle();
      }
      if (typeof anim.journeyAutoTour === 'boolean' && !prefersReducedMotion) {
        tourActive = anim.journeyAutoTour && activeIndex < 0;
        syncViewButtons(activeView);
      }
    }
  };

  if (pendingBridge.settings) {
    window.__SA_JOURNEY3D__.setSettings(pendingBridge.settings);
  }

  rafId = window.requestAnimationFrame(animate);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initJourney3D);
} else {
  initJourney3D();
}
