import * as THREE from 'three';
import { TREE_BASE_Y, TREE_HEIGHT, REFERENCE_FX } from './config.js';
import { seededRandom } from './tree-form.js';

const LINE_FRAG = `
  varying vec3 vCol; varying float vAlpha;
  void main(){ gl_FragColor = vec4(vCol, vAlpha); }
`;
const POINT_FRAG = `
  varying vec3 vCol; varying float vAlpha; varying float vKind;
  void main(){
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float d = dot(q, q);
    if (d > 1.0) discard;
    float a = vKind > 0.5 ? exp(-d * 7.0) : exp(-d * 2.6);
    gl_FragColor = vec4(vCol, a * vAlpha);
  }
`;
const fwShader = (slots, head, LAGS) => /* glsl */`
  uniform float uTime; uniform float uScale; uniform float uLineGain;
  uniform vec4 uB[${slots}]; uniform vec4 uP[${slots}]; uniform vec3 uC[${slots}]; uniform vec3 uTr[${slots}];
  uniform vec2 uOnset[${slots}];
  attribute float aSlot; attribute vec3 aDir; attribute vec4 aR; attribute float aLag;
  varying vec3 vCol; varying float vAlpha; ${head ? 'varying float vKind;' : ''}
  vec3 fwPos(vec3 c, vec3 v, float k, float g, float tau){
    float ek = exp(-k * tau);
    vec3 p = c + v * (1.0 - ek) / k;
    p.y -= g / k * (tau - (1.0 - ek) / k);
    return p;
  }
  void main(){
    int i = int(aSlot + 0.5);
    vec4 b = uB[i]; vec4 pr = uP[i];
    float age = uTime - b.w;
    float lagT = aLag * uTr[i].x * (0.15 + 0.85 * smoothstep(0.0, 1.4, age));
    float tau = max(age - lagT, 0.0);
    float life = pr.w * (0.45 + 0.55 * aR.y);
    vec3 v = aDir * pr.x * (0.55 + 0.45 * aR.x);
    vec3 p = fwPos(b.xyz + aDir * 0.08, v, pr.y, pr.z, tau);
    float landed = step(p.y, ${TREE_BASE_Y.toFixed(3)});
    p.y = max(p.y, ${TREE_BASE_Y.toFixed(3)});
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    ${head ? 'gl_PointSize = clamp((0.016 + aR.w * 0.014) * uScale / -mv.z, 1.0, 2.6); vKind = 1.0;' : ''}
    float alive = step(0.0, age - lagT) * step(age, life);
    float fade = 1.0 - smoothstep(life * 0.4, life, age);
    float crackleOn = max(uTr[i].y * smoothstep(life * 0.35, life * 0.6, age), landed);
    float flick = mix(1.0, step(0.5, fract(sin(aR.z * 91.7 + floor(uTime * 24.0)) * 43758.5)), crackleOn);
    float lf = aLag / ${LAGS.toFixed(1)};
    float trail = pow(max(1.0 - lf, 0.0), 1.4);
    float ramp = smoothstep(uOnset[i].x, uOnset[i].y, age);
    vec3 tail = uC[i] * vec3(1.0, 0.62, 0.38);
    vCol = mix(uC[i], tail, smoothstep(0.0, 0.9, lf) * 0.8 + smoothstep(0.0, life, age) * 0.2) * 1.5 * (0.55 + 0.45 * exp(-age * 0.35)) * mix(1.0, 0.7, landed);
    float a0 = alive * fade * flick * trail * ramp * uTr[i].z * mix(1.0, 0.0, landed);
    ${head ? `
    // lag 0: the spark head; lag > 0: glitter specks riding the trail, strobing white mid-flight
    float isGlit = step(0.5, aLag);
    float strobe = step(0.62, fract(sin(aR.w * 53.1 + floor(uTime * 20.0)) * 43758.5));
    float win = smoothstep(life * 0.22, life * 0.32, age) * (1.0 - smoothstep(life * 0.55, life * 0.7, age));
    vCol = mix(vCol, vec3(1.0, 0.97, 0.9) * 2.2, isGlit);
    float landA = alive * landed * flick * (1.0 - smoothstep(life * 0.6, life, age)) * 0.7;
    vAlpha = mix(alive * fade * flick * ramp * uTr[i].z * 0.85 * (1.0 - landed) + landA, a0 / max(trail, 1e-3) * strobe * win * uTr[i].y, isGlit);` : `
    vAlpha = a0 * 0.38 * uLineGain;`}
  }
`;
const FW_TYPES = {
  //        speed drag gravity life trail-lag crackle brightness
  willow: [4.6, 1.15, 1.25, 6.0, 0.11, 0.9, 0.95],  // drooping golden strands
  peony: [8.4, 1.45, 0.75, 4.2, 0.035, 0.4, 1.0],
  glitter: [6.4, 1.3, 0.85, 4.6, 0.028, 1.0, 1.0],
};

export function crownFireworkLayout(camera, settings = REFERENCE_FX) {
  camera.updateMatrixWorld();
  const depth = settings.crownFireworkDepth;
  const halfWidth = depth / camera.projectionMatrix.elements[0];
  const halfHeight = depth / camera.projectionMatrix.elements[5];
  const horizontalNormal = Math.hypot(1, halfWidth / depth);
  const verticalNormal = Math.hypot(1, halfHeight / depth);
  const maximumRadius = Math.max(...Object.values(FW_TYPES).map(type => type[0] / type[1]));
  return settings.crownFireworkAnchors.slice(0, settings.crownFireworkCount).map(([horizontal, vertical]) => {
    const clearance = Math.min((1 - Math.abs(horizontal)) * halfWidth / horizontalNormal,
      (1 - Math.abs(vertical)) * halfHeight / verticalNormal) * settings.crownFireworkPadding;
    return {
      position: new THREE.Vector3(horizontal * halfWidth, vertical * halfHeight, -depth).applyMatrix4(camera.matrixWorld),
      scale: Math.min(settings.scale, Math.max(0, clearance - 0.08) / maximumRadius),
    };
  });
}
const RING_VERT = (head) => /* glsl */`
  uniform float uTime; uniform float uScale; uniform float uLineGain; uniform float uRadius; uniform float uThickness;
  attribute vec4 aR; attribute float aLag; attribute float aSecond;
  varying vec3 vCol; varying float vAlpha; ${head ? 'varying float vKind;' : ''}
  void main(){
    float age = uTime - 0.0 - aSecond * 0.15 - aLag * 0.02;
    float ag = max(age, 0.0);
    float th = aR.x * 6.2831853;
    float rMax = mix(uRadius, uRadius * 0.733, aSecond) * (1.0 + (aR.y - 0.5) * mix(0.08, 0.3, aSecond));
    float rr = rMax * (1.0 - exp(-2.3 * ag)) * (1.0 + (aR.z - 0.5) * 0.12 * ag);
    vec3 p = vec3(cos(th) * rr, (aR.w - 0.5) * uThickness, sin(th) * rr);
    float linger = step(0.94, aR.z);
    float drift = max(ag - 1.0, 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    ${head ? 'gl_PointSize = clamp((0.02 + aR.w * 0.02) * uScale / -mv.z, 1.0, 3.0); vKind = 1.0;' : ''}
    float fade = 1.0 - smoothstep(0.5, 1.8, ag);
    float keep = linger * (1.0 - smoothstep(2.2, 4.2, ag)) * (0.5 + 0.5 * sin(uTime * 9.0 + aR.y * 60.0));
    vec3 c = mix(vec3(1.0, 0.96, 0.88) * 1.15, vec3(1.0, 0.78, 0.45) * 1.15, smoothstep(0.0, 0.9, ag));
    vCol = c;
    float grow = smoothstep(0.6, 5.0, rr);
    float a = step(0.0, age) * max(fade * grow, ${head ? 'keep' : '0.0'}) * mix(1.0, 0.45, aSecond);
    float hot = 1.0 - 0.7 * exp(-ag * 3.0);
    vAlpha = a * hot * ${head ? '0.5' : '0.16 * (1.0 - aLag) * uLineGain'};
  }
`;
function geometry(attributes) {
  const result = new THREE.BufferGeometry();
  for (const [name, [values, size]] of Object.entries(attributes)) result.setAttribute(name, new THREE.Float32BufferAttribute(values, size));
  return result;
}
function material(vertexShader, fragmentShader, uniforms) {
  return new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
}
function addObj(parent, object, order) {
  object.frustumCulled = false;
  object.renderOrder = order;
  parent.add(object);
  return object;
}
const randUnit = random => new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize();
class Fireworks {
  constructor(scene, rand, slots, perSlot, order, shared, { lags = 5, glitter = 0 } = {}) {
    this.slots = slots;
    this.uniforms = {
      uTime: shared.uTime, uScale: shared.uScale, uLineGain: shared.uLineGain,
      uB: { value: Array.from({ length: slots }, () => new THREE.Vector4(0, 0, 0, -99)) },
      uP: { value: Array.from({ length: slots }, () => new THREE.Vector4(1, 1, 1, 1)) },
      uC: { value: Array.from({ length: slots }, () => new THREE.Color()) },
      uTr: { value: Array.from({ length: slots }, () => new THREE.Vector3()) },
      uOnset: { value: Array.from({ length: slots }, () => new THREE.Vector2(0.05, 0.5)) },
    };
    const line = { position: [], aSlot: [], aDir: [], aR: [], aLag: [] };
    const head = { position: [], aSlot: [], aDir: [], aR: [], aLag: [] };
    for (let s = 0; s < slots; s++) for (let i = 0; i < perSlot; i++) {
      const d = randUnit(rand), r4 = [rand(), rand(), rand(), rand()];
      const add = (o, lag) => { o.position.push(0, 0, 0); o.aSlot.push(s); o.aDir.push(d.x, d.y, d.z); o.aR.push(...r4); o.aLag.push(lag); };
      for (let j = 0; j < lags; j++) { add(line, j); add(line, j + 1); }
      add(head, 0);
      for (let j = 0; j < glitter; j++) add(head, 1 + rand() * (lags - 1));
    }
    this.dirAttr = [];
    this.objects = [];
    for (const [data, isHead] of [[line, false], [head, true]]) {
      const g = geometry({ position: [data.position, 3], aSlot: [data.aSlot, 1], aDir: [data.aDir, 3], aR: [data.aR, 4], aLag: [data.aLag, 1] });
      this.dirAttr.push(g.getAttribute('aDir'));
      const m = material(fwShader(slots, isHead, lags), isHead ? POINT_FRAG : LINE_FRAG, this.uniforms);
      this.objects.push(addObj(scene, isHead ? new THREE.Points(g, m) : new THREE.LineSegments(g, m), order));
    }
    this.bursts = [];
  }
  biasDirections(fn) {
    for (const attr of this.dirAttr) {
      const v = new THREE.Vector3();
      for (let i = 0; i < attr.count; i++) { v.fromBufferAttribute(attr, i); fn(v); attr.setXYZ(i, v.x, v.y, v.z); }
      attr.needsUpdate = true;
    }
  }
  update(t) {
    const visible = this.bursts.some(burst => t >= burst.t && t - burst.t <= FW_TYPES[burst.type][3]);
    for (const object of this.objects) object.visible = visible;
    if (!visible) return;
    const { uB, uP, uC, uTr, uOnset } = this.uniforms;
    for (let s = 0; s < this.slots; s++) uB.value[s].set(0, 0, 0, -99);
    this.bursts.forEach((b, i) => {
      if (b.t > t) return;
      const s = i % this.slots, p = FW_TYPES[b.type];
      uB.value[s].set(b.pos.x, b.pos.y, b.pos.z, b.t);
      uP.value[s].set(p[0] * (b.scale || 1), p[1], p[2], p[3]);
      uC.value[s].copy(b.color);
      uTr.value[s].set(p[4], p[5], p[6]);
      uOnset.value[s].set(b.synchronized ? 0 : 0.05, b.synchronized ? REFERENCE_FX.crownFireworkFade : 0.5+0.5*(1-p[6]));
    });
  }
}


export function createReferenceEffects(scene, root) {
  const settings = REFERENCE_FX;
  const random = seededRandom(20261201);
  const mobile = innerWidth < 768;
  const shared = { uTime: { value: 0 }, uScale: { value: 1000 }, uLineGain: { value: settings.lineGain } };
  const fireworks = new Fireworks(scene, random, settings.slots, mobile ? settings.mobileSparks : settings.sparks, 1, shared, { lags: settings.trailSegments, glitter: 1 });
  const ringUniforms = { uTime: { value: -100 }, uScale: shared.uScale, uLineGain: shared.uLineGain, uRadius: { value: settings.crownRadius }, uThickness: { value: settings.crownThickness } };
  const count = mobile ? settings.mobileCrownParticles : settings.crownParticles;
  const line = { position: [], aR: [], aLag: [], aSecond: [] };
  const head = { position: [], aR: [], aLag: [], aSecond: [] };
  for (let index = 0; index < count; index++) {
    const values = [random(), random(), random(), random()];
    const second = index < count * 0.643 ? 0 : 1;
    for (const lag of [0, 1]) {
      line.position.push(0, 0, 0); line.aR.push(...values); line.aLag.push(lag); line.aSecond.push(second);
    }
    head.position.push(0, 0, 0); head.aR.push(...values); head.aLag.push(0); head.aSecond.push(second);
  }
  const makeGeometry = data => geometry({ position: [data.position, 3], aR: [data.aR, 4], aLag: [data.aLag, 1], aSecond: [data.aSecond, 1] });
  const ring = new THREE.Group();
  ring.name = 'reference-crown-ring';
  addObj(ring, new THREE.LineSegments(makeGeometry(line), material(RING_VERT(false), LINE_FRAG, ringUniforms)), 7);
  addObj(ring, new THREE.Points(makeGeometry(head), material(RING_VERT(true), POINT_FRAG, ringUniforms)), 7);
  scene.add(ring);
  const crownCenter = new THREE.Vector3(0, TREE_BASE_Y + TREE_HEIGHT + 0.52, 0);
  let elapsed = 0, crownStart = null, nextAutomatic = Infinity, burstAngle = random() * Math.PI * 2, paletteIndex = 0;
  function spawnFirework(origin, startTime = elapsed, synchronized = false, scale = settings.scale) {
    let burstOrigin = origin;
    if (!burstOrigin) {
      burstAngle = (burstAngle + settings.angleStep + (random() - 0.5) * settings.angleJitter) % (Math.PI * 2);
      const radius = THREE.MathUtils.lerp(...settings.distributionRadius, random());
      const height = TREE_BASE_Y + TREE_HEIGHT * THREE.MathUtils.lerp(...settings.heightRange, random());
      burstOrigin = new THREE.Vector3(Math.cos(burstAngle) * radius, height, Math.sin(burstAngle) * radius);
    }
    const types = ['willow', 'peony', 'glitter'];
    const color = new THREE.Color(settings.colors[paletteIndex % settings.colors.length]);
    const type = types[paletteIndex++ % types.length];
    fireworks.bursts = fireworks.bursts.filter(burst => elapsed - burst.t < 7);
    if (fireworks.bursts.length >= settings.slots) fireworks.bursts.shift();
    fireworks.bursts.push({
      t: startTime, type, color, scale, synchronized,
      pos: burstOrigin.clone(),
    });
  }
  return {
    spawnFirework,
    crown(time, camera) {
      crownStart = time;
      for (const burst of crownFireworkLayout(camera).slice(0, settings.slots)) {
        spawnFirework(burst.position,time,true,burst.scale);
      }
      nextAutomatic = time + settings.automaticDelay;
    },
    reset() {
      crownStart = null; nextAutomatic = Infinity;
      fireworks.bursts = []; fireworks.update(elapsed);
      ring.visible = false;
    },
    get state() {
      return { crownStart, bursts: fireworks.bursts.map(burst => ({ time: burst.t, synchronized: !!burst.synchronized, position: burst.pos.toArray(), scale: burst.scale, type: burst.type })) };
    },
    update(time, pixelScale, isTree) {
      elapsed = time; shared.uTime.value = time; shared.uScale.value = pixelScale;
      if (isTree && time >= nextAutomatic) {
        spawnFirework();
        nextAutomatic = time + settings.automaticInterval;
      }
      fireworks.update(time);
      ring.visible = isTree && crownStart !== null && time - crownStart < 4.5;
      if (ring.visible) {
        root.updateWorldMatrix(true, false);
        ring.position.copy(crownCenter);
        root.localToWorld(ring.position);
      }
      ringUniforms.uTime.value = crownStart === null ? -100 : time - crownStart;
    },
  };
}
