import * as THREE from 'three';
import { RISE_TRAIL, TREE_BASE_Y } from './config.js';
import { introBoundaries, sampleIntro } from './intro.js';
import { seededRandom } from './tree-form.js';

const TRAIL_VERT = `
  uniform float uTime; uniform float uScale; uniform float uSizeGain; uniform float uLightGain;
  attribute float aT; attribute vec3 aDir; attribute float aR; attribute vec3 aColor;
  varying vec3 vCol; varying float vAlpha; varying float vKind;
  void main(){
    float age = uTime - aT;
    float ag = max(age, 0.0);
    vec3 p = position + aDir * (0.03 + ag * 0.3) + vec3(0.0, -0.16 * ag, 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp((0.016 + aR * 0.018) * uSizeGain * uScale / -mv.z, 1.0, 6.0);
    gl_Position = projectionMatrix * mv;
    vCol = aColor * (1.0 + 1.5 * exp(-ag * 8.0)) * uLightGain;
    vAlpha = step(0.0, age) * exp(-ag * 1.2) * 0.4;
    vKind = 1.0;
  }
`;
const EMBER_VERT = `
  uniform float uTime; uniform float uScale; uniform float uSizeGain; uniform float uLightGain;
  attribute float aTe; attribute vec3 aVel; attribute vec4 aR; attribute vec3 aColor;
  attribute float aLag;
  varying vec3 vCol; varying float vAlpha; varying float vKind;
  void main(){
    float age = uTime - aTe - aLag;
    float ag = max(age, 0.0);
    float life = 0.9 + aR.x * 1.4;
    float k = 1.6;
    vec3 p = position + aVel * (1.0 - exp(-k * ag)) / k;
    p.y -= 1.4 / k * (ag - (1.0 - exp(-k * ag)) / k);
    float landed = step(p.y, 0.04);
    p.y = max(p.y, 0.04);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp((0.016 + aR.y * 0.014) * uSizeGain * uScale / -mv.z, 1.0, 6.0);
    gl_Position = projectionMatrix * mv;
    float fade = 1.0 - smoothstep(life * 0.3, life, ag);
    float flick = mix(1.0, step(0.45, fract(sin(aR.z * 77.3 + floor(uTime * 22.0)) * 43758.5)), smoothstep(life * 0.4, life * 0.7, ag));
    vCol = mix(aColor, vec3(1.0, 0.75, 0.45), smoothstep(0.0, life, ag)) * (1.3 + 1.5 * exp(-ag * 5.0)) * mix(1.0, 0.6, landed);
    vCol *= uLightGain;
    vAlpha = step(0.0, age) * step(ag, life) * fade * flick * 0.85;
    vKind = 1.0;
  }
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

export function createRiseTrail(root, ribbonCurve) {
  const settings = RISE_TRAIL;
  const mobile = innerWidth < 768;
  const random = seededRandom(20261202);
  const boundaries = introBoundaries();
  const uniforms = { uTime: { value: -100 }, uScale: { value: 1000 },
    uSizeGain: { value: settings.sizeGain }, uLightGain: { value: settings.lightGain } };
  const trailColor = new THREE.Color(settings.color);
  const emberColor = trailColor.clone().lerp(new THREE.Color('#ffd9a0'), 0.4);
  const group = new THREE.Group();
  group.name = 'reference-rise-trail';
  root.add(group);
  for (const ember of [false, true]) {
    const count = ember ? (mobile ? settings.mobileEmberCount : settings.emberCount)
      : (mobile ? settings.mobileCount : settings.count);
    const positions = [], births = [], directions = [], seeds = [], colors = [];
    const color = ember ? emberColor : trailColor;
    for (let index = 0; index < count; index++) {
      const birth = boundaries.rise + (ember ? random() : index / count) * (boundaries.crowned - boundaries.rise);
      const progress = sampleIntro(birth).grow;
      const position = ribbonCurve.getPoint(progress);
      positions.push(position.x, position.y, position.z);
      births.push(birth);
      const direction = new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize();
      if (ember) {
        directions.push(direction.x * 0.6, direction.y * 0.4 - 0.3, direction.z * 0.6);
        seeds.push(random(), random(), random(), random());
      } else {
        direction.multiplyScalar(random());
        directions.push(direction.x, direction.y, direction.z);
        seeds.push(random());
      }
      colors.push(color.r, color.g, color.b);
    }
    const geometry = new THREE.BufferGeometry();
    for (const [name, values, size] of [
      ['position', positions, 3], [ember ? 'aTe' : 'aT', births, 1],
      [ember ? 'aVel' : 'aDir', directions, 3], ['aR', seeds, ember ? 4 : 1], ['aColor', colors, 3],
      ['aLag', new Float32Array(count), 1],
    ]) geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, size));
    const material = new THREE.ShaderMaterial({
      uniforms, vertexShader: ember ? EMBER_VERT.replaceAll('0.04', (TREE_BASE_Y + 0.04).toFixed(3)) : TRAIL_VERT,
      fragmentShader: POINT_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    points.name = ember ? 'reference-ribbon-embers' : 'reference-ribbon-stardust';
    points.frustumCulled = false;
    points.renderOrder = 6;
    group.add(points);
    if (ember) {
      const streakGeometry = new THREE.BufferGeometry();
      for (const [name, attribute] of Object.entries(geometry.attributes)) {
        const values = new Float32Array(count * 2 * attribute.itemSize);
        for (let index = 0; index < count; index++) {
          const source = attribute.array.subarray(index * attribute.itemSize, (index + 1) * attribute.itemSize);
          values.set(source, index * 2 * attribute.itemSize);
          values.set(source, (index * 2 + 1) * attribute.itemSize);
        }
        if (name === 'aLag') for (let index = 0; index < count; index++) values[index * 2 + 1] = settings.streakTime;
        streakGeometry.setAttribute(name, new THREE.BufferAttribute(values, attribute.itemSize));
      }
      const streakMaterial = new THREE.ShaderMaterial({
        uniforms, vertexShader: material.vertexShader,
        fragmentShader: `varying vec3 vCol; varying float vAlpha;
          void main(){gl_FragColor=vec4(vCol,vAlpha*${settings.streakOpacity.toFixed(3)});}`,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const streaks = new THREE.LineSegments(streakGeometry, streakMaterial);
      streaks.frustumCulled = false;
      streaks.renderOrder = 6;
      group.add(streaks);
    }
  }
  return {
    update(frame, pixelScale, isTree) {
      uniforms.uTime.value = frame.time;
      uniforms.uScale.value = pixelScale;
      group.visible = isTree && frame.time >= boundaries.rise && frame.time < boundaries.crowned + 4;
    },
  };
}
