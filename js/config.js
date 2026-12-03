// 星钻圣诞树 · 四大珠宝色盘、高密极细星沙与银河涟漪星海坐标生成器

export const TREE_BASE_Y = -5.4;
export const TREE_HEIGHT = 17.6;
export const TREE_BASE_R = 7.2;

export const WINTER_LANDSCAPE = {
  groundRadius: 165, groundSegments: 220, mobileGroundSegments: 128, groundDrop: 0.68,
  clearingRadius: 14, hillHeight: 3.1,
  snowShadow: '#5e7a94', snowLight: '#b2c5d5', clearingLight: '#94aec4',
  snowBumpScale: 0.065, snowTextureRepeat: 28, snowTextureSize: 512,
  snowDriftAmplitude: 0.32, snowDriftScale: 0.11,
  snowDetailLight: 0.24,
  ridges: [
    { radius: 94, width: 10, height: 16.1, frequency: 0.006, phase: 13.7, color: '#08121e' },
    { radius: 101, width: 7, height: 20.7, frequency: 0.005, phase: 47.1, color: '#0a1825' },
    { radius: 107, width: 5, height: 25.3, frequency: 0.004, phase: 81.3, color: '#0e1e2c' },
  ],
  forestInnerRadius: 58, forestOuterRadius: 97, forestCount: 430,
  pineHeight: [3.0, 10.6], pineDark: '#050c15', pineEdge: '#142a39',
  distantForest: { inner: 88, outer: 98, count: 380, height: [2.7, 7.6], dark: '#0b1b29', light: '#1c3547' },
  horizonHaze: '#102b3c', horizonHazeStrength: 0.32,
};

// 地面粒子雪：世界单位/秒。数量修改后刷新；运动由 GPU 计算。
export const GROUND_SNOW = {
  seed: 20261130, desktopCount: 72000, mobileCount: 28000, mobileWidth: 768,
  impactExtraCount: 2000, mobileImpactExtraCount: 800,
  nearRadius: 42, radius: 145, distantDensity: 0.025,
  thickness: 0.9, relief: 0.24, grainDepth: 0.28,
  white: '#f0faff', blue: '#afd9f4', opacity: 0.74,
  size: [0.08, 0.21], maxPixels: 14, brightness: 0.6,
  restingOpacity: 0.035, impactOpacity: 1, restingSize: 0.24,
  twinkleHz: 0.65, twinkleStrength: 0.04, breatheAmplitude: 0,
  impactRadius: 10.5, radialSpeed: 23, kick: 17, gravity: 11.5,
  airDrag: 0.65, groundFriction: 2.1, craterDepth: 0.55,
  vortexBlend: 1.6, distantFadeStart: 75, distantFadeEnd: 145,
  baseMetalness: 0, baseRoughness: 0.98, baseLight: 0.98,
};

export const THEMES = {
  silver: {
    name: '冰川蓝', sceneBg: '#020714',
    bgTop: '#02040b', bgMid: '#06122a', bgBot: '#0d2638',
    accent: '#a8d4ef', titleGlow: 'rgba(168, 212, 239, 0.24)',
    treeColors: ['#b8dcf2', '#509bd1', '#d7e8f4', '#76b7dc', '#accce4', '#3273ad', '#8dc4e3'],
    seaCrest: '#c4deed', seaMid: '#75a5c9', seaDeep: '#142c48',
    ribbonColor: '#9fc7e5', starTint: '#d3e7f4', photoRim: '#b6d7eb',
    needleDeep: '#163754', needle: '#699ec9', needleTip: '#c4dff0', bulb: '#dfbb83', bulbCool: '#8ebde0',
    veilColors: ['#c8dff0', '#6797bf'], dustColors: ['#a9cde5', '#659fd2', '#8f9ac9'], ringCore: '#75b2df',
  },
  champagne: {
    name: '香槟金', sceneBg: '#07080d',
    bgTop: '#06070c', bgMid: '#141721', bgBot: '#131516',
    accent: '#d9be89', titleGlow: 'rgba(217, 190, 137, 0.24)',
    treeColors: ['#dcc393', '#b28b54', '#ead8b2', '#c5a56e', '#dfcba6', '#927245', '#cdb583'],
    seaCrest: '#decca8', seaMid: '#a18a62', seaDeep: '#2c2830',
    ribbonColor: '#c9ad78', starTint: '#d3e7f4', photoRim: '#d6c19a',
    needleDeep: '#423422', needle: '#a18a5f', needleTip: '#dfcda6', bulb: '#e1c58b', bulbCool: '#beaa88',
    veilColors: ['#dfcda6', '#ab8c5b'], dustColors: ['#d9c79f', '#b59a66', '#c39986'], ringCore: '#cdb17a',
  },
  rose: {
    name: '雾玫粉', sceneBg: '#090711',
    bgTop: '#080710', bgMid: '#1b1429', bgBot: '#151423',
    accent: '#dba8c3', titleGlow: 'rgba(219, 168, 195, 0.24)',
    treeColors: ['#e0abc5', '#b76392', '#f0cadb', '#cf87b0', '#d99fb9', '#945b90', '#c397c9'],
    seaCrest: '#dfbdcf', seaMid: '#a56f9f', seaDeep: '#312139',
    ribbonColor: '#d5a0bf', starTint: '#d3e7f4', photoRim: '#d9afc4',
    needleDeep: '#45283e', needle: '#a6648e', needleTip: '#dfb3c9', bulb: '#dfb991', bulbCool: '#c18ebc',
    veilColors: ['#dfb3c9', '#b47a9f'], dustColors: ['#e0b3cc', '#bd82aa', '#b59bc8'], ringCore: '#ce93b5',
  },
  emerald: {
    name: '圣诞松绿', sceneBg: '#030a0b',
    bgTop: '#03080b', bgMid: '#0a1c1c', bgBot: '#0a191b',
    accent: '#96c9ad', titleGlow: 'rgba(150, 201, 173, 0.24)',
    treeColors: ['#a9cdb3', '#32896d', '#d2dcca', '#62ae8a', '#95c7a6', '#256c5b', '#74bca1'],
    seaCrest: '#bfd3b2', seaMid: '#5b9c81', seaDeep: '#17352f',
    ribbonColor: '#8cbd9e', starTint: '#d3e7f4', photoRim: '#adcbb8',
    needleDeep: '#113c30', needle: '#38876a', needleTip: '#b4d1ab', bulb: '#dfb571', bulbCool: '#7ebaaa',
    veilColors: ['#bed5b9', '#4d9679'], dustColors: ['#b4d2b3', '#4caa87', '#c2af7d'], ringCore: '#72b49a',
  },
};

export const VISUAL_CONFIG = {
  seaSurfaceClearance: 0.24,
  exposure: 1.02,
  bloom: { strength: 0.38, radius: 0.35, threshold: 0.82 },
  seaAlpha: 0.5, // 脚下星海整体亮度：1 为原版亮度，调低让树成为主角
};

export const MOBILE_VISUAL = {
  shortEdge: 768, maxLongEdge: 1280,
  portraitAspect: 0.72, portraitDistance: [1.35, 1.8],
  portrait: { treeSize: 0.72, treeOpacity: 0.86, treeWhiteMix: 0.6,
    snowSize: 0.65, snowOpacity: 0.8, snowWhiteMix: 0.45, snowMaxPixels: 6, snowNearMaxPixels: 8 },
  landscape: { treeSize: 0.6, treeOpacity: 0.8, treeWhiteMix: 0.55,
    snowSize: 0.5, snowOpacity: 0.72, snowWhiteMix: 0.4, snowMaxPixels: 4.5, snowNearMaxPixels: 6 },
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
  cameraFinalPosition: [0, 8.0, 30.2],
  cameraFinalTarget: [0, 5.5, 0],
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

export const INTRO_MUSIC = {
  src: './assets/audio/mr-broken-heart.mp3',
  title: 'Mr. “Broken Heart”', artist: '松下優也', volume: 0.72,
  startTime: 0, entryTime: INTRO_CONFIG.entry.start,
  cues: [
    { audio: 0, stage: 'start' },
    { audio: 1.800, stage: 'entry' },
    { audio: 7.727, stage: 'contact' },
    { audio: 8.189, stage: 'vortexStart' },
    { audio: 8.810, stage: 'vortexBuild' },
    { audio: 9.121, stage: 'rise' },
    { audio: 11.747, progress: 0.25 },
    { audio: 12.679, progress: 0.41 },
    { audio: 15.154, progress: 0.74 },
    { audio: 17.620, stage: 'crowned' },
    { audio: 19.420, stage: 'end' },
  ],
};

// World-space sky. Heights/widths are world units; angles and speeds are radians.
export const ORBIT_CAMERA = {
  minPitch: -0.42, maxPitch: 0.55, minZoom: 15, maxZoom: 40,
  groundClearance: 0.6, groundBlend: 0.45,
};

export const GESTURE_CONTROL = {
  maxFps: 24, stableMs: 180, closePhotoMs: 300, actionCooldownMs: 1100,
  ringFingerTipGap: 0.27, ringFingerJointGap: 0.34,
  pinchCooldownMs: 750, resumeGraceMs: 450, handLossMs: 250,
  smoothingSeconds: 0.075, moveDeadzone: 0.006, reacquireDistance: 0.22,
  yawGain: 5.2, pitchGain: 2.8, maxYawSpeed: 2.2, maxPitchSpeed: 1.2,
  zoomHoldMs: 220, zoomEndHoldMs: 220, zoomMinDistance: 0.1, zoomGain: 24, maxZoomSpeed: 16,
  zoomDeadzone: 0.008, swipeWindowMs: 360, swipeDistance: 0.14,
  swipeVerticalTolerance: 0.16, swipeCooldownMs: 1800,
};

export const AURORA = {
  radius: 110, layers: 6, baseHeight: 12, layerRise: 13, height: 64,
  floorHeight: 1, floorFeather: 10,
  mint: '#2fe0a6', blue: '#427f9d', violet: '#9674ff', pink: '#ef87c5',
  intensity: 0.42, violetMix: 0.48, pinkMix: 0.34, blueMix: 0.3, beamContrast: 0.62,
  saturation: 1.12, highlightCompression: 0.7,
  speed: 0.6, flowSpeed: 0.012, sway: 9,
  ribbonDrift: 0.07, ribbonTilt: 12, overlapCompression: 0.6, layerSeparation: 0.38,
  folds: 75, fine: 220, decay: 3.5, rim: 0.2,
  atmosphere: 0.008,
  lowCurtainAngle: 0, lowCurtainWidth: 1.1, lowCurtainHeight: 0.46, lowCurtainCorrection: 0.6,
  lowArcDepth: 0, lowArcAngle: 0.3, lowArcWidth: 0.65,
};

export const SKY_METEORS = {
  radius: 103, distanceScale: 64, count: 144, mobileCount: 88, ambientCount: 60, mobileAmbientCount: 38,
  elevationBands: [[0.28, 0.48], [0.48, 0.78], [0.78, 1.14]],
  elevationPattern: [0, 1, 0, 2, 0, 1, 0, 2, 0, 1], minimumElevation: 0.18, horizonFade: 0.04,
  screenFloor: 0.06, screenFade: 0.16, velocityScale: 0.9,
  duration: [0.75, 1.3], tailSeconds: [0.18, 0.3],
  speed: [34, 52], descent: [13, 22], width: [0.18, 0.3],
  openingWindow: 0.6, crownWindow: 1, crownSeed: 20261209, introWait: [0.3, 1.3], burstWait: [0.08, 0.55], opacity: 0.95,
  goldFraction: 0.42, openingGoldFraction: 0.65, openingFraction: 0.65,
  openingDepth: 6, openingSpread: [85, 38], openingTailScale: 1.14,
};

// 树身 = 枝叶（TREE_FOLIAGE）+ 挂在枝梢的霜晶碎钻 + 一条沿领航星轨迹的螺旋光带。
// spiralFraction：36000 颗碎钻里有多少排在螺旋光带上；spiralRadius：光带与领航星轨迹相对树身轮廓的半径倍数；
// sandAlpha / veilAlpha：碎钻与外圈轻纱的整体亮度。
export const TREE_STYLE = { veilWhite: '#d6e6ff', veilBlue: '#6a99de', spiralFraction: 0, spiralRadius: 1.12, turns: 4.25, auxiliaryTurns: 3, strands: 1, tierDepth: 0.075,
  sandAlpha: 0.1, veilAlpha: 0.09, ribbonOpacity: 0.45, auxiliaryRibbonOpacity: 0,
  ribbonHeadGlow: 2.5, ribbonShimmer: 0.18, ribbonRadiusVariation: 0.055, ribbonThickness: 0.028,
  ribbonBaseLift: 0.5, ribbonBaseInset: 0.18, ribbonBaseBlend: 0.14, ribbonTipFade: 0.045 };

export const SHAPE_TRANSITION = { duration: 2.4, heightStagger: 0.16, swirl: 0.16, arcHeight: 0.65,
  nebulaReleasePower: 3, nebulaBurstDistance: 3.2 };

export const GALAXY_STYLE = {
  seed: 20261203, centerY: 2.4, radius: 14, arms: 3, winding: 0.48,
  armSpread: 0.3, thickness: 0.7, tilt: -0.22, orbitSpeed: 0.055,
  needleOpacity: 0.16, pointOpacity: 0.6, sandOpacity: 0.48, framePadding: 1.12,
};

export const SHAPE_RIBBON = {
  particles: 14000, mobileParticles: 6000, seed: 20261204,
  armWidth: 0.85, armDepth: 0.85, winding: 0.19, arms: 3,
  white: '#e9f4ff', blue: '#8bbcff', violet: '#a493e3',
  dustOpacity: 0.62, pointSize: [0.022, 0.072], maxPixels: 4,
  ringDustGain: 0.9, glintGain: 0.55, glintFraction: 0.07,
  dissolveStart: 0.003, dissolveEnd: 0.1, dissolveScatter: 0.035,
  scatterRange: 0.65, nearFade: [0.6, 2.4], treeBaseTaper: 0.075,
};

export const NEBULA_STYLE = {
  seed: 20261201, centerY: 4.8, radius: [4.9, 30], heightScale: 0.5, floorY: -3.8,
  drift: 0.16, orbitSpeed: 0.025, cameraDistance: 14.5,
  armFraction: 0.76, arms: 3, winding: 0.19, armSpread: 0.4,
  armInnerRadius: 3.2, armTaperRadius: 11, armThickness: 2.1, armHeight: 8,
  armAngleOffset: 0.62, armTipRadius: 3.8, armTipHeight: 2.4,
  armHeightWave: 0.25, armCurlDrop: 5.6, armCurlLift: 4.2, armVerticalSweep: 2.4,
  armTipLength: 5.8, armTipFade: [0.15, 1.4], armOuterSpread: 1.85, armCoreFraction: 0.64,
  pointScale: 1.38, dustGain: 1.42, dustSize: 1.12, dustWidth: 1.18,
  ornamentNearFade: [1.2, 3],
  needleOpacity: 0.11, pointOpacity: 0.88, sandOpacity: 0.73, ribbonOpacity: 0.65,
};

export const RING_STYLE = {
  centerY: 1.8, tilt: 0.12, coreRadius: 2.7, coreHollow: 1.65,
  innerBand: [4.8, 7], outerBand: [7.6, 10.4],
  innerOrnamentRadius: [6.2, 6.8], ornamentRadius: [10, 10.25], ornamentScale: 1.35,
  needleOpacity: 0.06, pointOpacity: 0.58, sandOpacity: 0.65,
  orbitSpeed: 0.2, speedPower: 1.5, eccentricity: 0.025,
  waveHeight: 0.09, waveSpeed: 0.45,
  framePadding: 1.12,
  innerBrightness: 0.74, innerFadeWidth: 0.6,
  starCoreGain: 1.55, starFlareGain: 1.25, starGlowGain: 1.05,
  particleGain: 1.05, edgeGain: 0.36, glintGain: 0.8, pointScale: 0.9,
  particleLightGain: 1.18,
  coreLightGain: 1.75, coreRimGain: 0.65, clusterContrast: 0.32, clusterSpeed: 0.16,
  transitionGain: 0.68,
  trailFraction: 0.025, trailSeconds: 0.14,
};

export const TREE_ORNAMENTS = {
  seed: 20261130, count: 36, radius: [0.15, 0.23], spacing: 0.85,
  palette: ['#a8324a', '#3a6fb8', '#2f8a68', '#d9b56a', '#7a5aa8', '#c9d3e2', '#b8445a', '#4a86c8'],
  opacity: 0.9, highlight: 2.6, fresnelPower: 2.5,
};

export const REFERENCE_FX = {
  slots: 8, sparks: 900, mobileSparks: 360, trailSegments: 9,
  crownParticles: 9600, mobileCrownParticles: 3600, crownRadius: 20,
  crownThickness: 0.06,
  crownFireworkCount: 3, crownFireworkFade: 0.07,
  crownFireworkAnchors: [[-0.56, 0.12], [0.56, 0.12], [0, 0.48]],
  crownFireworkDepth: 42, crownFireworkPadding: 0.74,
  lineGain: 1, scale: 1.35, automaticDelay: 2.2, automaticInterval: 2.8,
  distributionRadius: [17, 24], heightRange: [0.85, 1.3], angleStep: 2.399963229728653, angleJitter: 0.3,
  colors: ['#ffcf7a', '#e8f0ff', '#ffd9a0', '#bff4ea', '#ffc4d6', '#fff0c8'],
};

// 枝叶：分层下垂的枝条上散布细针叶。数量在加载时分配，改后刷新生效。
export const RISE_TRAIL = {
  count: 9000, mobileCount: 3200, emberCount: 7000, mobileEmberCount: 2500,
  color: '#f4faff',
  sizeGain: 2.4, lightGain: 1.25, streakTime: 0.1, streakOpacity: 0.32,
};

export const TREE_FOLIAGE = {
  seed: 20261225,
  tiers: 30, skirt: 0.1, tierJitter: 0.5, droop: [0.24, 0.44], trunkGap: 0.3, spread: 0.4, contrast: 0.9,
  needles: 220000, needleLength: [0.05, 0.12], needleAlpha: 0.082,
  dots: 46000, dotAlpha: 0.19, haze: 16000,
  // 小灯：沿螺旋排布的几股灯串；bulbCoolShare 为冷色灯占比，bulbGain 为亮度。
  bulbStrands: 3, bulbsPerStrand: 230, bulbCoolShare: 0.3, bulbGain: 1.25,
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
    distribution: { seed: 20261130, baseCount: 4800, width: 90, jitter: 0.92 },
    minHeight: -6, maxHeight: 110, topFeather: 16,
    depth: {
      nearFraction: 0.07,
      farZ: [-32, -8], middleZ: [-8, 14], nearZ: [14, 28],
      farSize: [2.5, 4.5], middleSize: [3.375, 6.375], nearSize: [5.85, 10.4],
      farOpacity: 0.51, middleOpacity: 0.75, nearOpacity: 0.4,
      nearSpeed: 1.12, farSpeed: 0.7, maxPixels: 14, nearMaxPixels: 20,
      mobileWidth: 768, mobileMaxPixels: 10, mobileNearMaxPixels: 14,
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
  riseLight: { core: 0.94, glow: 0.76, halo: 0.6, flare: 0.8, tail: 0.86, transition: 0.65 },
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
      const rc = RING_STYLE.coreHollow + (RING_STYLE.coreRadius-RING_STYLE.coreHollow) * Math.cbrt(Math.random());
      ring[i3] = rc * Math.sin(v) * Math.cos(u);
      ring[i3 + 1] = rc * Math.cos(v) + RING_STYLE.centerY;
      ring[i3 + 2] = rc * Math.sin(v) * Math.sin(u);
    } else {
      const a = Math.random() * Math.PI * 2;
      const bounds = Math.random() < 0.52 ? RING_STYLE.innerBand : RING_STYLE.outerBand;
      const band = bounds[0]+Math.random()*(bounds[1]-bounds[0]);
      const thick = (Math.random() - 0.5) * 0.45;
      const tilt = RING_STYLE.tilt;
      const rx = Math.cos(a) * band;
      const rz = Math.sin(a) * band;
      ring[i3] = rx;
      ring[i3 + 1] = thick * Math.cos(tilt) - rz * Math.sin(tilt) + RING_STYLE.centerY;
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
    const rN = NEBULA_STYLE.radius[0] + Math.pow(Math.random(), 0.68) * (NEBULA_STYLE.radius[1] - NEBULA_STYLE.radius[0]);
    nebula[i3] = rN * Math.sin(vN) * Math.cos(uN);
    nebula[i3 + 1] = rN * Math.cos(vN) * NEBULA_STYLE.heightScale + NEBULA_STYLE.centerY;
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
