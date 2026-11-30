// 星钻圣诞树 · 四大珠宝色盘、高密极细星沙与银河涟漪星海坐标生成器

export const TREE_BASE_Y = -5.4;
export const TREE_HEIGHT = 16.0;
export const TREE_BASE_R = 5.35;

export const WINTER_LANDSCAPE = {
  groundRadius: 165, groundSegments: 144, groundDrop: 0.68,
  clearingRadius: 14, hillHeight: 3.1,
  snowShadow: '#172f4a', snowLight: '#7592ad', clearingLight: '#273e57',
  forestInnerRadius: 58, forestOuterRadius: 97, forestCount: 430,
  pineHeight: [3.0, 10.6], pineDark: '#03060b', pineEdge: '#0a121b',
  distantForest: { inner: 94, outer: 119, count: 380, height: [2.7, 7.6], dark: '#0a1019', light: '#192330' },
  horizonHaze: '#213750', horizonHazeStrength: 0.55,
};

// 地面粒子雪：世界单位/秒。数量修改后刷新；运动由 GPU 计算。
export const GROUND_SNOW = {
  seed: 20261130, desktopCount: 72000, mobileCount: 28000, mobileWidth: 768,
  nearRadius: 42, radius: 145, distantDensity: 0.025,
  thickness: 0.9, relief: 0.24, grainDepth: 0.28,
  white: '#f0faff', blue: '#afd9f4', opacity: 0.74,
  size: [0.08, 0.21], maxPixels: 14, brightness: 0.8,
  twinkleHz: 0.65, twinkleStrength: 0.22, breatheAmplitude: 0.012,
  impactRadius: 10.5, radialSpeed: 23, kick: 17, gravity: 11.5,
  airDrag: 0.65, groundFriction: 2.1, craterDepth: 0.55,
  vortexBlend: 1.6, distantFadeStart: 75, distantFadeEnd: 145,
  baseMetalness: 0, baseRoughness: 0.98, baseLight: 1.1,
};

// 蓝白树身；主星独立金色，避免把雪花、照片和许愿效果染成金色。
export const THEMES = {
  silver: {
    name: '雪白星钻', sceneBg: '#020714',
    bgTop: '#020714', bgMid: '#07152b', bgBot: '#01030a',
    accent: '#9bd2ff', titleGlow: 'rgba(200, 232, 255, 0.48)',
    treeColors: ['#ffffff', '#409ef5', '#e7f5ff', '#72bdff', '#ffffff', '#287edb', '#99ceff'],
    seaCrest: '#f4fbff', seaMid: '#b4dcf6', seaDeep: '#193557',
    ribbonColor: '#70bbff', starTint: '#f8fcff', photoRim: '#ccecff',
    needleDeep: '#183866', needle: '#6a99de', needleTip: '#d6e6ff', bulb: '#ffc98a', bulbCool: '#9ac8ff',
  },
  champagne: {
    name: '冷白月光', sceneBg: '#020611',
    bgTop: '#020611', bgMid: '#0b1729', bgBot: '#01030a',
    accent: '#e3f4ff', titleGlow: 'rgba(200, 232, 255, 0.48)',
    treeColors: ['#ffffff', '#b0dcff', '#ecf8ff', '#85c7fa', '#ffffff', '#c5e7ff', '#e4f4ff'],
    seaCrest: '#f4fbff', seaMid: '#b4dcf6', seaDeep: '#193557',
    ribbonColor: '#70bbff', starTint: '#f8fcff', photoRim: '#e3f4ff',
    needleDeep: '#22406c', needle: '#8fb4e6', needleTip: '#eef5ff', bulb: '#ffd9a8', bulbCool: '#cfe4ff',
  },
  rose: {
    name: '浅蓝冰晶', sceneBg: '#020817',
    bgTop: '#020817', bgMid: '#081b35', bgBot: '#01040c',
    accent: '#bde4ff', titleGlow: 'rgba(200, 232, 255, 0.48)',
    treeColors: ['#edf8ff', '#66b8fa', '#ffffff', '#9bd3ff', '#d7eeff', '#7ac3ff', '#ffffff'],
    seaCrest: '#f4fbff', seaMid: '#b4dcf6', seaDeep: '#193557',
    ribbonColor: '#70bbff', starTint: '#f8fcff', photoRim: '#bde4ff',
    needleDeep: '#143a70', needle: '#5aa0ec', needleTip: '#cfe6ff', bulb: '#ffc98a', bulbCool: '#8fd0ff',
  },
  emerald: {
    name: '霜白银河', sceneBg: '#010713',
    bgTop: '#010713', bgMid: '#071a2d', bgBot: '#01030a',
    accent: '#d7f2ff', titleGlow: 'rgba(200, 232, 255, 0.48)',
    treeColors: ['#ffffff', '#9bdcff', '#e8faff', '#74c4f3', '#ffffff', '#bceaff', '#d9f2ff'],
    seaCrest: '#f4fbff', seaMid: '#b4dcf6', seaDeep: '#193557',
    ribbonColor: '#70bbff', starTint: '#f8fcff', photoRim: '#d7f2ff',
    needleDeep: '#17405e', needle: '#74b4dc', needleTip: '#dff3ff', bulb: '#ffcf96', bulbCool: '#a8e4ff',
  },
};

export const VISUAL_CONFIG = {
  exposure: 1.02,
  bloom: { strength: 0.38, radius: 0.35, threshold: 0.82 },
  seaAlpha: 0.5, // 脚下星海整体亮度：1 为原版亮度，调低让树成为主角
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
  // 下落主轨迹：从右上方斜向落到树底。startX 越大越斜；curve 为负时越落越陡（像被重力拉弯）。
  startX: 30,
  curve: -4,
  departure: 0.75, // Seconds of smooth departure, then constant arc-length speed.
  entry: {
    // 流星入场：start 秒起在画外起飞，以 startVelocity（世界单位/秒）高速斜向飞入，
    // 平滑减速，在 join 秒并入下落主轨迹。起点由速度自动反推，整段是一条不打弯的弧线。
    // 16:9 下约 2.2 秒从右上角入画；竖屏约 2.9 秒从右侧上部入画。
    start: 1.2, join: 3.6, startVelocity: [-34, -19, -1.2], revealDuration: 0.18,
    jitterAmplitude: 0, jitterHz: 2.3, // 抖动默认关闭：连续光带拖尾下抖动会让尾巴发皱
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
    // screenAnchor：跟随时主星在画面中的位置；entryAnchor：入场定格画面里流星对角线的落点。
    // 竖屏画面窄，entryAnchorPortrait 把落点抬高，让流星从更靠上的位置入画。
    screenAnchor: [0.6, 0.4], entryAnchor: [0.64, 0.45], entryAnchorPortrait: [0.6, 0.27],
    dollyAmount: 0.8, landingBlendDuration: 1.6,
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
  floorHeight: 32.5, floorFeather: 9.5, // Fixed world-space lower boundary.
  mint: '#58d7b1', blue: '#548ac9', violet: '#8f86c5',
  intensity: 0.65, violetMix: 0.12, beamContrast: 0.78,
  speed: 0.6, flowSpeed: 0.012, sway: 2,
  folds: 75, fine: 220, decay: 3.5, rim: 0.14,
  atmosphere: 0.008,
  lowArcDepth: 0, lowArcAngle: 0.3, lowArcWidth: 0.65,
};

// 树身 = 枝叶（TREE_FOLIAGE）+ 挂在枝梢的霜晶碎钻 + 一条沿领航星轨迹的螺旋光带。
// spiralFraction：36000 颗碎钻里有多少排在螺旋光带上；spiralRadius：光带与领航星轨迹相对树身轮廓的半径倍数；
// sandAlpha / veilAlpha：碎钻与外圈轻纱的整体亮度。
export const TREE_STYLE = { veilWhite: '#bbdfff', veilBlue: '#388fe6', spiralFraction: 0.045, spiralRadius: 1.12, turns: 4.25, auxiliaryTurns: 3, strands: 1, tierDepth: 0.075,
  sandAlpha: 0.14, veilAlpha: 0.16, ribbonOpacity: 0.9, auxiliaryRibbonOpacity: 0 };

// 枝叶：分层下垂的枝条上散布细针叶。数量在加载时分配，改后刷新生效。
export const TREE_FOLIAGE = {
  seed: 20261225,
  tiers: 30, skirt: 0.1, tierJitter: 0.5, droop: [0.24, 0.44], trunkGap: 0.3, spread: 0.4, contrast: 0.9,
  needles: 220000, needleLength: [0.05, 0.12], needleAlpha: 0.062,
  dots: 46000, dotAlpha: 0.22, haze: 24000,
  // 小灯：沿螺旋排布的几股灯串；bulbCoolShare 为冷色灯占比，bulbGain 为亮度。
  bulbStrands: 3, bulbsPerStrand: 230, bulbCoolShare: 0.22, bulbGain: 1.6,
};

// Visual controls. Rates are per second; lengths are world units.
export const INTRO_VISUAL = {
  star: { size: 1.65, pulseHz: 1.25, pulseAmount: 0.14, rotation: 0.24, halo: 0.38, satellites: 64 },
  trail: { rate: 520, life: 1.25, spread: 0.48, twinkleHz: 1.8 },
  snow: {
    // Constant world motion throughout the intro and ready view; camera creates relative motion.
    speed: 1, wind: -0.08, sway: 0.25, flakeSize: 1.4, roundness: 28,
    // 雪域水平中心与加宽倍数：覆盖流星从右上方飞入时镜头看到的范围。
    centerX: 9, widthScale: 1.4,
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

// 主星（流星）配色：hot 白热核心，core/halo 金色柔光，ember 尾端余烬，particle/glint 火花与树顶星。
export const STAR_STYLE = { hot: '#fff7e6', core: '#ffd46b', halo: '#e9a93b', ember: '#ff8f3a', particle: '#ffc24a', glint: '#ffe9a8' };

// 主星外观。尺寸为世界单位，时间为秒。入场、下落、螺旋上升共用同一颗星。
export const FALLING_STAR = {
  headSize: 1,                                   // 头部整体缩放
  coreSize: 0.62, glowSize: 1.9, glowOpacity: 0.85, haloSize: 4.6, haloOpacity: 0.3,
  flareSize: 3.6, flareOpacity: 0.6,             // 细十字星芒：长度固定，不伸缩
  breathe: 0.05,                                 // 亮度呼吸幅度（只改亮度，不改大小）
  tailDuration: 0.8, tailSegments: 56, tailWidth: 0.42, tailOpacity: 1, // 光带拖尾：回溯秒数/分段/半宽/亮度
  sparkCapacity: 1800, sparkRate: 380, sparkLife: 1.15, sparkSize: 1.5, twinkleHz: 2.2,
  sparkSpread: 0.3, sparkWideShare: 0.22, sparkDrag: 0.12, sparkGravity: 0.5,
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
export function buildTreeSandPositions(count, sampleFoliage) {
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
    let xTree, yTree, zTree, h;
    if (i < spiralCount) {
      // 螺旋光带：沿领航星上升轨迹的一条碎钻带，略带抖动，像被星星撒下的光尘
      const strand = i % TREE_STYLE.strands;
      const s = Math.floor(i / TREE_STYLE.strands) / Math.ceil(spiralCount / TREE_STYLE.strands);
      h = s * 0.985;
      const coneR = (1 - h) * TREE_BASE_R + 0.08;
      const angleTree = h * Math.PI * 2 * TREE_STYLE.turns + strand*Math.PI*2/TREE_STYLE.strands + (Math.random() - 0.5) * 0.1;
      const rTree = coneR * (TREE_STYLE.spiralRadius + (Math.random() - 0.5) * 0.06);
      xTree = Math.cos(angleTree) * rTree; zTree = Math.sin(angleTree) * rTree;
      yTree = TREE_BASE_Y + h * TREE_HEIGHT + (Math.random() - 0.5) * 0.16;
      isAccent[i] = Math.random() < 0.12 ? 1.0 : 0.48;
    } else {
      // 其余碎钻落在枝叶上，偏向枝梢，像挂在针叶上的霜晶
      const p = sampleFoliage(Math.pow(Math.random(), 0.45));
      xTree = p[0]; yTree = p[1]; zTree = p[2];
      h = Math.min(0.99, Math.max(0, (yTree - TREE_BASE_Y) / TREE_HEIGHT));
      isAccent[i] = Math.random() < 0.025 ? 1.0 : (p[3] > 0.55 ? 0.25 : 0.05);
    }

    tree[i3] = xTree;
    tree[i3 + 1] = yTree;
    tree[i3 + 2] = zTree;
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
