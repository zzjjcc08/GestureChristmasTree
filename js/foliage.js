// 树身枝叶：细针叶线段 + 针尖微粒 + 内部薄雾 + 沿螺旋排布的小灯。
// 全部挂在 tree-form.js 的同一套枝条上；随领航星上升逐层展开，切换到其他形态时散开淡出。
import * as THREE from 'three';
import { TREE_BASE_Y, TREE_HEIGHT, TREE_FOLIAGE, TREE_STYLE, RING_STYLE, NEBULA_STYLE, GALAXY_STYLE } from './config.js';
import { seededRandom, buildBranches, pickBranch, foliagePoint, envelopeRadius, heightOf } from './tree-form.js';
import { buildRingTargets } from './ring-motion.js';
import { SHAPE_GLSL, SHAPE_UNIFORMS, buildNebulaTargets, buildGalaxyTargets } from './shape-motion.js';

const COMMON = /* glsl */`
  ${SHAPE_GLSL}
  attribute vec3 aRing;
  attribute vec3 aNebula;
  attribute vec3 aGalaxy;
  uniform float uGrow, uPresence, uSweep;
  attribute float aBirth;
  // 逐层展开：枝叶从树干方向舒展到位；领航星经过时闪一下。
  vec3 place(vec3 target, out float reveal, out float flash) {
    reveal = uGrow >= 0.999 ? 1.0 : smoothstep(aBirth - 0.015, aBirth + 0.05, uGrow);
    float unfurl = 1.0 - pow(1.0 - reveal, 3.0);
    vec3 p = target;
    p.xz *= mix(0.3, 1.0, unfurl) * (1.0 + 0.004 * sin(uTime * 1.1 + target.y * 1.7));
    p.y += (1.0 - unfurl) * 0.45;
    float away = 1.0 - uPresence;
    p += normalize(vec3(p.x, (p.y - 2.0) * 0.5, p.z) + 1e-4) * away * away * 5.0;
    float front = (uGrow - aBirth - 0.02) / 0.04;
    float h = (target.y - (${TREE_BASE_Y.toFixed(3)})) / ${TREE_HEIGHT.toFixed(3)};
    float sweep = exp(-pow((h - (1.0 - uSweep)) * 7.5, 2.0)) * step(0.001, uSweep) * step(uSweep, 1.15);
    flash = exp(-front * front) * step(uGrow, 0.999) + sweep * 0.8;
    return morphShape(p, aRing, aNebula, aGalaxy, h);
  }
`;

const NEEDLE_VERT = /* glsl */`
  ${COMMON}
  uniform vec3 uDeep, uMid, uTip; uniform float uAlpha;
  attribute float aTone, aEnd; attribute vec2 aRnd;
  varying vec3 vCol; varying float vAlpha;
  void main() {
    float reveal, flash;
    vec3 p = place(position, reveal, flash);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    vec3 base = mix(uDeep, uMid, 0.25 + aTone * 0.6) * 0.6;
    vec3 tip = mix(uMid, uTip, aTone * 0.7) * (0.6 + 0.45 * aTone);
    float shimmer = 0.9 + 0.1 * sin(uTime * (0.7 + aRnd.y * 1.5) + aRnd.x * 60.0);
    vCol = mix(base, tip, aEnd) * shimmer * (1.0 + 1.3 * flash);
    vAlpha = reveal * uPresence * uAlpha * mix(1.0,${RING_STYLE.needleOpacity.toFixed(6)},smoothstep(0.0,0.45,uRingBlend));
    vAlpha *= mix(1.0,${NEBULA_STYLE.needleOpacity.toFixed(6)},uNebulaBlend) * shapeBrightness(aRing, (position.y-(${TREE_BASE_Y.toFixed(6)}))/${TREE_HEIGHT.toFixed(6)}) * nebulaTipFade(aNebula);
    vAlpha *= mix(1.0,${GALAXY_STYLE.needleOpacity.toFixed(6)},uGalaxyBlend);
  }
`;
const NEEDLE_FRAG = /* glsl */`
  varying vec3 vCol; varying float vAlpha;
  void main() { gl_FragColor = vec4(vCol, vAlpha); }
`;

// aKind: 0 针尖微粒，1 小灯，2 内部薄雾。
const POINT_VERT = /* glsl */`
  ${COMMON}
  uniform vec3 uDeep, uMid, uTip; uniform float uScale, uDotAlpha, uBulbGain;
  uniform vec3 uParticleStyle;
  attribute float aTone, aKind; attribute vec4 aRnd; attribute vec3 aColor;
  varying vec3 vCol; varying float vAlpha, vKind;
  void main() {
    float reveal, flash;
    vec3 p = place(position, reveal, flash);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = pow(0.5 + 0.5 * sin(uTime * (1.2 + aRnd.y * 2.5) + aRnd.z * 80.0), 3.0);
    float size, alpha; vec3 c;
    if (aKind < 0.5) {
      size = 0.028 + aRnd.y * 0.018;
      c = mix(uMid, uTip, aTone * 0.6) * (0.45 + 0.45 * aTone) * (0.85 + 0.3 * tw) * (1.0 + flash);
      alpha = uDotAlpha;
    } else if (aKind < 1.5) {
      // 小灯：缓慢呼吸，偶尔亮一下；亮度超过泛光阈值，自带柔光。
      float slow = 0.5 + 0.5 * sin(uTime * (0.6 + aRnd.y * 1.2) + aRnd.z * 50.0);
      float pop = pow(0.5 + 0.5 * sin(uTime * (0.9 + aRnd.w * 0.8) + aRnd.x * 90.0), 40.0);
      float on = smoothstep(aBirth + 0.01, aBirth + 0.07, uGrow) + step(0.999, uGrow);
      on = min(1.0, on);
      size = 0.085 + aRnd.y * 0.04;
      c = aColor * (0.9 + 0.8 * slow + 1.6 * pop + flash) * uBulbGain;
      alpha = on;
    } else {
      size = 0.045; c = mix(uDeep, uMid, 0.25) * 0.42 * (1.0 + flash); alpha = 0.065;
    }
    gl_PointSize = clamp(size * uScale / max(1.0, -mv.z)*mix(1.0,${NEBULA_STYLE.pointScale.toFixed(6)},uNebulaBlend), 1.0, aKind > 0.5 && aKind < 1.5 ? 9.0 : mix(6.0,7.0,uNebulaBlend))*uParticleStyle.x;
    vCol = c*mix(0.86,1.0,uParticleStyle.z); vAlpha = reveal * uPresence * alpha * mix(1.0,${RING_STYLE.pointOpacity.toFixed(6)},smoothstep(0.0,0.45,uRingBlend))*uParticleStyle.y; vKind = aKind;
    vAlpha *= mix(1.0,${NEBULA_STYLE.pointOpacity.toFixed(6)},uNebulaBlend) * shapeBrightness(aRing, (position.y-(${TREE_BASE_Y.toFixed(6)}))/${TREE_HEIGHT.toFixed(6)}) * nebulaTipFade(aNebula);
    vAlpha *= mix(1.0,${GALAXY_STYLE.pointOpacity.toFixed(6)},uGalaxyBlend);
  }
`;
const POINT_FRAG = /* glsl */`
  varying vec3 vCol; varying float vAlpha, vKind;
  void main() {
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float d = dot(q, q);
    if (d > 1.0 || vAlpha < 0.003) discard;
    float isBulb = step(0.5, vKind) * step(vKind, 1.5);
    float shape = mix(exp(-d * 5.0), exp(-d * 9.0) + 0.35 * exp(-d * 2.2), isBulb);
    gl_FragColor = vec4(vCol, shape * vAlpha);
  }
`;

export function createFoliage(root) {
  const style = TREE_FOLIAGE;
  const rand = seededRandom(style.seed);
  const form = buildBranches(rand);
  const birthOf = (y) => Math.min(0.93, Math.max(0, heightOf(y)) * 0.93);
  const point = new Float32Array(5), tangent = [0, 0, 0];

  // 1. 针叶线段
  const n = style.needles;
  const position = new Float32Array(n * 6), tone = new Float32Array(n * 2), end = new Float32Array(n * 2);
  const birth = new Float32Array(n * 2), rnd = new Float32Array(n * 4);
  const leader = Math.round(n * 0.006);
  for (let i = 0; i < n; i++) {
    let bx, by, bz, dx, dy, dz, length, bright;
    if (i < leader) {
      // 树尖的一小束直立针叶
      const topY = TREE_BASE_Y + TREE_HEIGHT;
      const y = topY - 1.2 + rand() * 1.5, a = rand() * Math.PI * 2, r = 0.05 + rand() * 0.2 * Math.max(0, topY + 0.4 - y);
      bx = Math.cos(a) * r * 0.3; by = y; bz = Math.sin(a) * r * 0.3;
      dx = Math.cos(a) * r * 0.7; dy = -0.12; dz = Math.sin(a) * r * 0.7; length = 1;
      bright = 0.7 + 0.3 * rand();
    } else {
      const br = pickBranch(form, rand), s = Math.pow(rand(), 0.75);
      foliagePoint(br, s, rand, point);
      bx = point[0]; by = point[1]; bz = point[2]; bright = point[4];
      // 针叶方向：随机为主，略偏向枝条走向并微微下垂
      tangent[0] = Math.cos(br.angle); tangent[1] = -(0.06 + 2 * br.droop * s); tangent[2] = Math.sin(br.angle);
      const tl = Math.hypot(...tangent);
      const u = rand() * 2 - 1, phi = rand() * Math.PI * 2, q = Math.sqrt(1 - u * u);
      dx = q * Math.cos(phi) * 0.75 + tangent[0] / tl * 0.55;
      dy = u * 0.75 + tangent[1] / tl * 0.55 - 0.25;
      dz = q * Math.sin(phi) * 0.75 + tangent[2] / tl * 0.55;
      const dl = Math.hypot(dx, dy, dz) || 1; dx /= dl; dy /= dl; dz /= dl;
      length = (style.needleLength[0] + rand() * (style.needleLength[1] - style.needleLength[0])) * (1 - br.f * 0.4);
    }
    const j = i * 6, r1 = rand(), r2 = rand(), b = birthOf(by);
    position[j] = bx; position[j + 1] = by; position[j + 2] = bz;
    position[j + 3] = bx + dx * length; position[j + 4] = by + dy * length; position[j + 5] = bz + dz * length;
    tone[i * 2] = tone[i * 2 + 1] = bright; end[i * 2] = 0; end[i * 2 + 1] = 1;
    birth[i * 2] = birth[i * 2 + 1] = b;
    rnd[i * 4] = rnd[i * 4 + 2] = r1; rnd[i * 4 + 1] = rnd[i * 4 + 3] = r2;
  }
  const shared = { ...SHAPE_UNIFORMS, uTime: { value: 0 }, uGrow: { value: 0 }, uPresence: { value: 1 }, uSweep: { value: 0 },
    uDeep: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uTip: { value: new THREE.Color() }, uRingBlend: { value: 0 }, uNebulaBlend: { value: 0 }, uGalaxyBlend: { value: 0 } };
  const needleGeo = new THREE.BufferGeometry();
  needleGeo.setAttribute('position', new THREE.BufferAttribute(position, 3));
  needleGeo.setAttribute('aTone', new THREE.BufferAttribute(tone, 1));
  needleGeo.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  needleGeo.setAttribute('aBirth', new THREE.BufferAttribute(birth, 1));
  needleGeo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 2));
  needleGeo.setAttribute('aRing', new THREE.BufferAttribute(buildRingTargets(position, { paired: true, seed: 20261203 }), 3));
  needleGeo.setAttribute('aNebula', new THREE.BufferAttribute(buildNebulaTargets(position, { paired: true, seed: 20261204 }), 3));
  needleGeo.setAttribute('aGalaxy', new THREE.BufferAttribute(buildGalaxyTargets(position, { paired: true, seed: 20261208 }), 3));
  const needleMat = new THREE.ShaderMaterial({
    vertexShader: NEEDLE_VERT, fragmentShader: NEEDLE_FRAG,
    uniforms: { ...shared, uAlpha: { value: style.needleAlpha } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const needles = new THREE.LineSegments(needleGeo, needleMat);

  // 2. 微粒、薄雾和小灯
  const bulbTotal = style.bulbStrands * style.bulbsPerStrand;
  const total = style.dots + style.haze + bulbTotal;
  const pPos = new Float32Array(total * 3), pTone = new Float32Array(total), pKind = new Float32Array(total);
  const pBirth = new Float32Array(total), pRnd = new Float32Array(total * 4), pColor = new Float32Array(total * 3);
  const bulbKind = new Float32Array(total); // 0 暖金，1 暖白，2 冷色点缀
  let k = 0;
  const push = (x, y, z, kind, bright, birthValue) => {
    pPos[k * 3] = x; pPos[k * 3 + 1] = y; pPos[k * 3 + 2] = z;
    pKind[k] = kind; pTone[k] = bright; pBirth[k] = birthValue;
    for (let c = 0; c < 4; c++) pRnd[k * 4 + c] = rand();
    return k++;
  };
  for (let i = 0; i < style.dots; i++) {
    const br = pickBranch(form, rand);
    foliagePoint(br, Math.pow(rand(), 0.7), rand, point);
    push(point[0], point[1], point[2], 0, point[4], birthOf(point[1]));
  }
  for (let i = 0; i < style.haze; i++) {
    const h = 0.03 + rand() * 0.9, a = rand() * Math.PI * 2, r = envelopeRadius(h) * 0.85 * Math.sqrt(rand());
    const y = TREE_BASE_Y + h * TREE_HEIGHT;
    push(Math.cos(a) * r, y, Math.sin(a) * r, 2, 0.5, birthOf(y));
  }
  // 小灯沿领航星走过的螺旋排布：星星升到哪里，灯亮到哪里。
  for (let strand = 0; strand < style.bulbStrands; strand++) {
    for (let i = 0; i < style.bulbsPerStrand; i++) {
      const h = Math.min(0.97, 0.02 + ((i + rand() * 0.8) / style.bulbsPerStrand) * 0.95 + (rand() - 0.5) * 0.03);
      const angle = h * Math.PI * 2 * TREE_STYLE.turns + strand * Math.PI * 2 / style.bulbStrands + (rand() - 0.5) * 0.22;
      const r = envelopeRadius(h) * (0.84 + 0.12 * rand());
      const y = TREE_BASE_Y + h * TREE_HEIGHT;
      const index = push(Math.cos(angle) * r, y, Math.sin(angle) * r, 1, 1, Math.min(0.93, h * 0.93));
      const pick = rand();
      bulbKind[index] = pick < style.bulbCoolShare ? 2 : pick < style.bulbCoolShare + 0.3 ? 1 : 0;
    }
  }
  const pointGeo = new THREE.BufferGeometry();
  pointGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pointGeo.setAttribute('aTone', new THREE.BufferAttribute(pTone, 1));
  pointGeo.setAttribute('aKind', new THREE.BufferAttribute(pKind, 1));
  pointGeo.setAttribute('aBirth', new THREE.BufferAttribute(pBirth, 1));
  pointGeo.setAttribute('aRnd', new THREE.BufferAttribute(pRnd, 4));
  pointGeo.setAttribute('aColor', new THREE.BufferAttribute(pColor, 3));
  pointGeo.setAttribute('aRing', new THREE.BufferAttribute(buildRingTargets(pPos, { seed: 20261204 }), 3));
  pointGeo.setAttribute('aNebula', new THREE.BufferAttribute(buildNebulaTargets(pPos, { seed: 20261205 }), 3));
  pointGeo.setAttribute('aGalaxy', new THREE.BufferAttribute(buildGalaxyTargets(pPos, { seed: 20261209 }), 3));
  const pointMat = new THREE.ShaderMaterial({
    vertexShader: POINT_VERT, fragmentShader: POINT_FRAG,
    uniforms: { ...shared, uScale: { value: 800 }, uDotAlpha: { value: style.dotAlpha }, uBulbGain: { value: style.bulbGain }, uParticleStyle: { value: new THREE.Vector3(1,1,1) } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(pointGeo, pointMat);

  const group = new THREE.Group();
  needles.frustumCulled = points.frustumCulled = false;
  group.add(needles, points);
  root.add(group);

  const tint = new THREE.Color();
  function setTheme(th) {
    shared.uDeep.value.set(th.needleDeep); shared.uMid.value.set(th.needle); shared.uTip.value.set(th.needleTip);
    const warm = new THREE.Color(th.bulb), white = new THREE.Color(th.bulb).lerp(new THREE.Color('#fff8ec'), 0.7);
    const cool = new THREE.Color(th.bulbCool);
    for (let i = style.dots + style.haze; i < total; i++) {
      tint.copy(bulbKind[i] === 2 ? cool : bulbKind[i] === 1 ? white : warm);
      pColor[i * 3] = tint.r; pColor[i * 3 + 1] = tint.g; pColor[i * 3 + 2] = tint.b;
    }
    pointGeo.attributes.aColor.needsUpdate = true;
  }

  return {
    group, form, setTheme,
    setViewport(profile) {
      pointMat.uniforms.uParticleStyle.value.set(profile.treeSize,profile.treeOpacity,profile.treeWhiteMix);
    },
    update({ time, grow, presence, sweep, pixelScale, ringBlend = 0, nebulaBlend = 0, galaxyBlend = 0 }) {
      shared.uTime.value = time; shared.uGrow.value = grow; shared.uPresence.value = presence;
      shared.uSweep.value = sweep;
      shared.uRingBlend.value = ringBlend;
      shared.uNebulaBlend.value = nebulaBlend;
      shared.uGalaxyBlend.value = galaxyBlend;
      pointMat.uniforms.uScale.value = pixelScale;
      group.visible = presence > 0.002 && grow > 0.0005;
    },
  };
}
