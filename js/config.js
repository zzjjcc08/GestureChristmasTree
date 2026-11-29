// 星钻圣诞树 · 四大珠宝色盘、高密极细星沙与银河涟漪星海坐标生成器

export const TREE_BASE_Y = -5.4;
export const TREE_HEIGHT = 16.0;
export const TREE_BASE_R = 5.35;

// 蓝白树身；主星独立金色，避免把雪花、照片和许愿效果染成金色。
export const THEMES = {
  silver: {
    name: '雪白星钻', sceneBg: '#020714',
    bgTop: '#020714', bgMid: '#07152b', bgBot: '#01030a',
    accent: '#9bd2ff', titleGlow: 'rgba(200, 232, 255, 0.48)',
    treeColors: ['#ffffff', '#409ef5', '#e7f5ff', '#72bdff', '#ffffff', '#287edb', '#99ceff'],
    seaCrest: '#f4fbff', seaMid: '#b4dcf6', seaDeep: '#193557',
    ribbonColor: '#70bbff', starTint: '#f8fcff', photoRim: '#ccecff',
  },
  champagne: {
    name: '冷白月光', sceneBg: '#020611',
    bgTop: '#020611', bgMid: '#0b1729', bgBot: '#01030a',
    accent: '#e3f4ff', titleGlow: 'rgba(200, 232, 255, 0.48)',
    treeColors: ['#ffffff', '#b0dcff', '#ecf8ff', '#85c7fa', '#ffffff', '#c5e7ff', '#e4f4ff'],
    seaCrest: '#f4fbff', seaMid: '#b4dcf6', seaDeep: '#193557',
    ribbonColor: '#70bbff', starTint: '#f8fcff', photoRim: '#e3f4ff',
  },
  rose: {
    name: '浅蓝冰晶', sceneBg: '#020817',
    bgTop: '#020817', bgMid: '#081b35', bgBot: '#01040c',
    accent: '#bde4ff', titleGlow: 'rgba(200, 232, 255, 0.48)',
    treeColors: ['#edf8ff', '#66b8fa', '#ffffff', '#9bd3ff', '#d7eeff', '#7ac3ff', '#ffffff'],
    seaCrest: '#f4fbff', seaMid: '#b4dcf6', seaDeep: '#193557',
    ribbonColor: '#70bbff', starTint: '#f8fcff', photoRim: '#bde4ff',
  },
  emerald: {
    name: '霜白银河', sceneBg: '#010713',
    bgTop: '#010713', bgMid: '#071a2d', bgBot: '#01030a',
    accent: '#d7f2ff', titleGlow: 'rgba(200, 232, 255, 0.48)',
    treeColors: ['#ffffff', '#9bdcff', '#e8faff', '#74c4f3', '#ffffff', '#bceaff', '#d9f2ff'],
    seaCrest: '#f4fbff', seaMid: '#b4dcf6', seaDeep: '#193557',
    ribbonColor: '#70bbff', starTint: '#f8fcff', photoRim: '#d7f2ff',
  },
};

export const VISUAL_CONFIG = {
  exposure: 1.02,
  bloom: { strength: 0.38, radius: 0.35, threshold: 0.82 },
};

// Seconds: fall → ground pause → pull back → spiral rise → crown handoff.
export const INTRO_CONFIG = {
  emerge: 2.8,
  fall: 6,
  landing: 1.3,
  pullback: 3.6,
  rise: 8.8,
  settle: 1.8,
  startHeight: 44,
  startX: 13,
  curve: 3,
  departure: 0.75, // Seconds of smooth departure, then constant arc-length speed.
  entry: {
    // Build the luminous head/tail offscreen, then enter through the RIGHT edge.
    // A lower, wider start avoids clipping the top and looking like an aurora reveal.
    start: 1.25, join: 3.75, startPosition: [36, 49, 1],
    startVelocity: [-14, -3, -0.6], revealDuration: 0.18,
    jitterAmplitude: 0.11, jitterHz: 2.3,
  },
  cameraBrakeStart: 0.85, // Late camera braking keeps the accelerating star framed.
  cameraHorizontalFollow: 0.9, // Keeps the opening star inside portrait view too.
  cameraOpeningDrop: 9, // Start below the star, viewing a broad area of real sky.
  cameraGroundPosition: [0, 1, 24],
  cameraGroundTarget: [0, -4, 0],
  cameraFinalPosition: [0, 7.2, 30.2],
  cameraFinalTarget: [0, 4.7, 0],
  cameraFollow: {
    entryFollowStrength: 0.15, followBlendDuration: 1.1,
    positionSmoothTime: 0.45, targetSmoothTime: 0.30,
    velocitySmoothTime: 0.16, rotationSmoothTime: 0.12,
    maxPositionSpeed: 16, maxTargetSpeed: 20,
    leadTime: 0.25, maxLeadDistance: 2,
    // Fractions of the viewport, measured from the left/top. Not a hard lock.
    screenAnchor: [0.66, 0.30], entryAnchor: [0.86, 0.29],
    dollyAmount: 0.8, landingBlendDuration: 0.95,
    // Both landscape and portrait see the meteor cross the edge before pursuit.
    trackingStart: 3.1, trackingDuration: 1.1,
    deadZone: [0.035, 0.045], softZone: [0.14, 0.16],
    maxRotationSpeed: 0.65,
  },
  spiralOpen: 0.15,
  transition: { compress: 0.08, burst: 0, vortexStart: 0.85, vortexReady: 2.7, lift: 2.5, crown: 13.7, finish: 15.5 },
};

// World-space sky. Heights/widths are world units; angles and speeds are radians.
export const AURORA = {
  radius: 110, layers: 3, baseHeight: 35, layerRise: 1.4, height: 72,
  floorHeight: 32.5, floorFeather: 0.8, // Fixed world-space lower boundary.
  mint: '#58d7b1', blue: '#548ac9', violet: '#8f86c5',
  intensity: 0.65, violetMix: 0.12, beamContrast: 0.78,
  speed: 0.6, flowSpeed: 0.012, sway: 2,
  folds: 75, fine: 220, decay: 3.5, rim: 0.42,
  atmosphere: 0.008,
  lowArcDepth: 0, lowArcAngle: 0.3, lowArcWidth: 0.65,
};

export const TREE_STYLE = { veilWhite: '#bbdfff', veilBlue: '#388fe6', spiralFraction: 0.28, turns: 4.25, auxiliaryTurns: 3, strands: 3, tierDepth: 0.075 };

// Visual controls. Rates are per second; lengths are world units.
export const INTRO_VISUAL = {
  star: { size: 1.65, pulseHz: 1.25, pulseAmount: 0.14, rotation: 0.24, halo: 0.38, satellites: 64 },
  trail: { rate: 520, life: 1.25, spread: 0.48, twinkleHz: 1.8 },
  snow: {
    // Constant world motion throughout the intro and ready view; camera creates relative motion.
    speed: 1, wind: -0.08, sway: 0.25, flakeSize: 1.4, roundness: 28,
    depth: {
      nearFraction: 0.07, farFraction: 0.62,
      farZ: [-32, -8], middleZ: [-8, 14], nearZ: [14, 28],
      farSize: [2.8, 5], middleSize: [4.5, 8.5], nearSize: [9, 16],
      farOpacity: 0.6, middleOpacity: 1, nearOpacity: 0.62,
      nearSpeed: 1.12, farSpeed: 0.7, nearMaxPixels: 34,
      fadeStart: 0.8, fadeEnd: 3.5, softness: 0.55,
    },
  },
  groundSnow: { edgeVariation: 0.23, spread: 1.3, baseBrightness: 0.76, depositionTime: 5.5, relief: 0.2, settledFraction: 0.82, softFraction: 0.2, softSize: 15 },
  impact: { count: 12000, radius: 9, contactHeight: 0.22, kick: 14.5, horizontalSpeed: 21, gravity: 10.5, drag: 0.9, contraction: 0.3, highFraction: 0.26, highVortexDelay: 0.65, arms: 4, turns: 1.8, rotation: 0.52 },
};

// Falling star only: independent layers; seconds, world units, radians/second.
export const STAR_STYLE = { core: '#ffd46b', halo: '#e9a93b', particle: '#ffc24a', glint: '#ffe9a8' };

export const FALLING_STAR = {
  innerCount: 180, outerCount: 260, trailCapacity: 5400,
  coreSize: 1.5, coreOpacity: 0.78, pulseHz: 1.15, pulseAmount: 0.065,
  rotationSpeed: 0.3, wobble: 0.16, orbitSpeed: 1.15, drift: 0.17,
  innerRadius: 0.42, outerRadius: 1.35, particleSize: 1.0,
  haloStrength: 0.16, twinkleHz: 2.2,
  emissionRate: 1500, trailLife: 1.8, scatterRange: 2.4, scatterFraction: 0.28,
  velocityStretch: 0.16, ribbonSpread: 0.32, driftStrength: 0.9,
};

export const PHOTO_COUNT = 19;

export function getPhotoList() {
  const list = [];
  for (let i = 1; i <= PHOTO_COUNT; i++) {
    list.push({
      id: `photo-${i}`,
      index: i,
      title: `回忆 #${i}`,
      url: `./photos/(${i}).jpg`,
      fallbackUrl: `./photos/(${i}).png`,
    });
  }
  return list;
}

// 生成 32000 颗极细碎钻的 4 种目标形态 + 开场螺旋生长时间权重 births
export function buildTreeSandPositions(count) {
  const tree = new Float32Array(count * 3);
  const ring = new Float32Array(count * 3);
  const galaxy = new Float32Array(count * 3);
  const nebula = new Float32Array(count * 3);
  const births = new Float32Array(count);
  const heights = new Float32Array(count);
  const isAccent = new Float32Array(count);

  const spiralCount = Math.floor(count * TREE_STYLE.spiralFraction);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    let h, rTree, angleTree;

    if (i < spiralCount) {
      // 16%：紧贴树身盘旋 5.5 圈的细密星沙光带
      const strand = i % TREE_STYLE.strands;
      const s = Math.floor(i / TREE_STYLE.strands) / Math.ceil(spiralCount / TREE_STYLE.strands);
      h = s * 0.985;
      const coneR = (1 - h) * TREE_BASE_R + 0.08;
      angleTree = h * Math.PI * 2 * TREE_STYLE.turns + strand*Math.PI*2/TREE_STYLE.strands + (Math.random() - 0.5) * 0.13;
      rTree = coneR * (1.02 + (Math.random() - 0.5) * 0.07);
      isAccent[i] = Math.random() < 0.16 ? 1.0 : 0.48;
    } else {
      // 84%：按圆锥表面积均匀采样的极细碎钻（外亮壳 + 内深核，层次立体不糊白）
      h = 1.0 - Math.pow(Math.random(), 0.56);
      const coneR = (1 - h) * TREE_BASE_R + 0.05;
      const isShell = Math.random() < 0.78;
      const tierWave = 1.0 + TREE_STYLE.tierDepth * Math.sin(h * Math.PI * 23.0);
      const shell = isShell ? (0.85 + Math.random() * 0.17) : (Math.sqrt(Math.random()) * 0.82);
      rTree = coneR * shell * tierWave;
      angleTree = Math.random() * Math.PI * 2;
      isAccent[i] = (isShell && Math.random() < 0.065) ? 1.0 : (isShell ? 0.25 : 0.05);
    }

    const yTree = TREE_BASE_Y + h * TREE_HEIGHT;
    tree[i3] = Math.cos(angleTree) * rTree;
    tree[i3 + 1] = yTree;
    tree[i3 + 2] = Math.sin(angleTree) * rTree;
    heights[i] = h;
    births[i] = Math.max(0.0, Math.min(0.99, h + (Math.random() - 0.5) * 0.042));

    // 2. 璀璨星环：双层倾斜土星钻环 + 星核
    if (i < count * 0.16) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(2 * Math.random() - 1);
      const rc = 0.9 + 1.8 * Math.cbrt(Math.random());
      ring[i3] = rc * Math.sin(v) * Math.cos(u);
      ring[i3 + 1] = rc * Math.cos(v) + 1.8;
      ring[i3 + 2] = rc * Math.sin(v) * Math.sin(u);
    } else {
      const a = Math.random() * Math.PI * 2;
      const band = Math.random() < 0.52 ? (4.8 + Math.random() * 2.2) : (7.6 + Math.random() * 2.8);
      const thick = (Math.random() - 0.5) * 0.45;
      const tilt = 0.42;
      const rx = Math.cos(a) * band;
      const rz = Math.sin(a) * band;
      ring[i3] = rx;
      ring[i3 + 1] = thick * Math.cos(tilt) - rz * Math.sin(tilt) + 1.8;
      ring[i3 + 2] = thick * Math.sin(tilt) + rz * Math.cos(tilt);
    }

    // 3. 银河漩涡：四悬臂星系
    const arm = i % 4;
    const radG = 0.6 + Math.pow(Math.random(), 0.72) * 11.2;
    const spin = radG * 0.58 + (arm * Math.PI) / 2;
    const sc = 0.3 + radG * 0.12;
    galaxy[i3] = Math.cos(spin) * radG + (Math.random() - 0.5) * sc;
    galaxy[i3 + 1] = (Math.random() - 0.5) * (1.7 * Math.exp(-radG * 0.22) + 0.28) + 1.5;
    galaxy[i3 + 2] = Math.sin(spin) * radG + (Math.random() - 0.5) * sc;

    // 4. 散落星云：悬浮璀璨穹顶
    const uN = Math.random() * Math.PI * 2;
    const vN = Math.acos(2 * Math.random() - 1);
    const rN = 3.5 + Math.pow(Math.random(), 0.68) * 9.5;
    nebula[i3] = rN * Math.sin(vN) * Math.cos(uN);
    nebula[i3 + 1] = rN * Math.cos(vN) * 0.78 + 1.8;
    nebula[i3 + 2] = rN * Math.sin(vN) * Math.sin(uN);
  }

  return { tree, ring, galaxy, nebula, births, heights, isAccent };
}

// 生成脚下浩瀚螺旋银河涟漪星海（26000 颗细沙，波峰晶亮、波谷深邃）
export function buildGalaxySea(count) {
  const positions = new Float32Array(count * 3);
  const radii = new Float32Array(count);
  const crestWeights = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const angle = Math.random() * Math.PI * 2;
    // 中心略密、外圈延展至 27 单位铺满宽屏底部
    let r = 1.15 + Math.pow(Math.random(), 0.74) * 25.5;
    // 将粒子自然聚拢到双臂螺旋涟漪波峰上，在波谷留出深蓝夜空暗纹
    const rawPhase = r * 1.52 - angle * 2.0;
    r += Math.cos(rawPhase) * 0.58;
    r = Math.max(0.95, r);

    const wavePhase = r * 1.52 - angle * 2.0;
    const crest = 0.5 + 0.5 * Math.sin(wavePhase);
    const y = TREE_BASE_Y - 0.18 + Math.sin(wavePhase) * 0.22 + (Math.random() - 0.5) * 0.12;

    positions[i3] = Math.cos(angle) * r;
    positions[i3 + 1] = y;
    positions[i3 + 2] = Math.sin(angle) * r;
    radii[i] = r;
    crestWeights[i] = crest;
    phases[i] = Math.random() * Math.PI * 2;
  }

  return { positions, radii, crestWeights, phases };
}

// 本地手记与心愿持久化
const NOTE_KEY = 'xinzuan_photo_notes_v1';
const WISH_KEY = 'xinzuan_wishes_v1';

export function loadPhotoNotes() {
  try { return JSON.parse(localStorage.getItem(NOTE_KEY) || '{}'); } catch { return {}; }
}
export function savePhotoNote(id, text) {
  const all = loadPhotoNotes();
  all[id] = text;
  localStorage.setItem(NOTE_KEY, JSON.stringify(all));
}
export function loadWishes() {
  try { return JSON.parse(localStorage.getItem(WISH_KEY) || '[]'); } catch { return []; }
}
export function saveWish(text) {
  const list = loadWishes();
  list.unshift({ text, at: new Date().toLocaleDateString('zh-CN') });
  localStorage.setItem(WISH_KEY, JSON.stringify(list.slice(0, 30)));
  return list.slice(0, 30);
}
