import { RING_STYLE, NEBULA_STYLE, SHAPE_TRANSITION, GALAXY_STYLE } from './config.js';
import { seededRandom } from './tree-form.js';
import { RING_GLSL } from './ring-motion.js';

const literal = value => Number(value).toFixed(8);
// Shared by the existing shape materials. Retain the path on interrupted reversals.
export const SHAPE_UNIFORMS = { uNebulaRelease: { value: 0 }, uOrbitTime: { value: 0 } };

export const SHAPE_GLSL = `
  ${RING_GLSL}
  uniform float uRingBlend, uNebulaBlend, uGalaxyBlend, uTime;
  uniform float uNebulaRelease, uOrbitTime;
  float nebulaTipFade(vec3 target) {
    if (uNebulaBlend == 0.0) return 1.0;
    return mix(1.0, smoothstep(${literal(NEBULA_STYLE.armInnerRadius + NEBULA_STYLE.armTipFade[0])}, ${literal(NEBULA_STYLE.armInnerRadius + NEBULA_STYLE.armTipFade[1])}, length(target - vec3(0.0,${literal(NEBULA_STYLE.centerY)},0.0))), uNebulaBlend);
  }
  vec4 shapeWeights(float height) {
    float away = clamp(uRingBlend + uNebulaBlend + uGalaxyBlend, 0.0, 1.0);
    float localAway = clamp(away + sin(away * 3.14159265) * (clamp(height, 0.0, 1.0) - 0.5) * ${literal(SHAPE_TRANSITION.heightStagger)}, 0.0, 1.0);
    vec4 weights = vec4(1.0 - localAway, vec3(uRingBlend, uNebulaBlend, uGalaxyBlend) * localAway / max(away, 0.00001));
    float release = 1.0 - pow(1.0 - weights.z, ${literal(SHAPE_TRANSITION.nebulaReleasePower)});
    // Faster outward travel, with a finite initial speed and no endpoint jump.
    float extra = (release - weights.z) * uNebulaRelease * weights.x;
    weights.x -= extra;
    weights.z += extra;
    return weights;
  }
  vec3 orbitNebula(vec3 target, float time) {
    float angle = time * ${literal(NEBULA_STYLE.orbitSpeed)};
    vec3 point = target;
    point.xz = mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * target.xz;
    float tipStillness = smoothstep(0.65, 4.0, length(target - vec3(0.0,${literal(NEBULA_STYLE.centerY)},0.0)));
    point += sin(target.zxy * 0.47 + vec3(0.0, 2.0, 4.0) + time * 0.35) * ${literal(NEBULA_STYLE.drift)} * tipStillness;
    return point;
  }
  vec3 orbitGalaxy(vec3 target, float time) {
    float cs = cos(${literal(GALAXY_STYLE.tilt)}), sn = sin(${literal(GALAXY_STYLE.tilt)});
    vec3 local = target - vec3(0.0, ${literal(GALAXY_STYLE.centerY)}, 0.0);
    float height = local.y * cs + local.z * sn;
    float flatZ = -local.y * sn + local.z * cs;
    float radius = length(vec2(local.x, flatZ));
    float angle = atan(flatZ, local.x) + time * ${literal(GALAXY_STYLE.orbitSpeed)} * pow(7.0 / max(radius, 3.0), 0.65);
    float nextZ = sin(angle) * radius;
    height += sin(angle * 2.0 + time * 0.35) * 0.08;
    return vec3(cos(angle)*radius, height*cs-nextZ*sn+${literal(GALAXY_STYLE.centerY)}, height*sn+nextZ*cs);
  }
  vec3 morphPlaced(vec3 tree, vec3 ring, vec3 nebula, vec3 galaxy, float height) {
    if (uRingBlend + uNebulaBlend + uGalaxyBlend == 0.0) return tree;
    vec4 weights = shapeWeights(height);
    vec3 point = tree * weights.x + ring * weights.y + nebula * weights.z + galaxy * weights.w;
    float arc = clamp(2.0 * (1.0 - dot(weights, weights)), 0.0, 1.0);
    float angle = arc * ${literal(SHAPE_TRANSITION.swirl)} * (0.4 + clamp(height, 0.0, 1.0));
    point.xz = mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * point.xz;
    point.y += arc * ${literal(SHAPE_TRANSITION.arcHeight)};
    float burst = uNebulaRelease * weights.x * weights.z * 4.0;
    vec3 direction = normalize(nebula - vec3(0.0, ${literal(NEBULA_STYLE.centerY)}, 0.0) + vec3(0.001));
    // Smooth velocity variation keeps the two ends of each needle together.
    float variation = 0.65 + 0.35 * sin(dot(nebula, vec3(0.217, 0.331, 0.173))) * sin(dot(nebula, vec3(0.113, 0.241, 0.317)));
    point += direction * burst * variation * ${literal(SHAPE_TRANSITION.nebulaBurstDistance)};
    return point;
  }
  vec3 morphShape(vec3 tree, vec3 ring, vec3 nebula, vec3 galaxy, float height) {
    if (uRingBlend + uNebulaBlend + uGalaxyBlend == 0.0) return tree;
    vec3 ringPoint = ring, nebulaPoint = nebula, galaxyPoint = galaxy;
    if (uRingBlend > 0.0) ringPoint = orbitRing(ring, uOrbitTime);
    if (uNebulaBlend > 0.0) nebulaPoint = orbitNebula(nebula, uOrbitTime);
    if (uGalaxyBlend > 0.0) galaxyPoint = orbitGalaxy(galaxy, uOrbitTime);
    return morphPlaced(tree, ringPoint, nebulaPoint, galaxyPoint, height);
  }
  float shapeBrightness(vec3 ring, float height) {
    if (uRingBlend == 0.0) return 1.0;
    vec4 weights = shapeWeights(height);
    float flatZ = -(ring.y - ${literal(RING_STYLE.centerY)}) * sin(${literal(RING_STYLE.tilt)}) + ring.z * cos(${literal(RING_STYLE.tilt)});
    float radius = length(vec2(ring.x, flatZ));
    float inner = smoothstep(${literal(RING_STYLE.coreRadius + 0.4)}, ${literal(RING_STYLE.innerBand[0])}, radius)
      * (1.0 - smoothstep(${literal(RING_STYLE.innerBand[1] - RING_STYLE.innerFadeWidth)}, ${literal(RING_STYLE.innerBand[1] + RING_STYLE.innerFadeWidth)}, radius));
    vec3 normal = normalize(mat3(modelViewMatrix) * vec3(0.0, cos(${literal(RING_STYLE.tilt)}), sin(${literal(RING_STYLE.tilt)})));
    vec3 view = normalize(-(modelViewMatrix * vec4(orbitRing(ring,uOrbitTime),1.0)).xyz);
    float facing = abs(dot(normal,view));
    float exposure = mix(${literal(RING_STYLE.edgeGain)},1.0,smoothstep(0.08,0.65,facing));
    vec3 placed = orbitRing(ring,uOrbitTime);
    float angle = atan(placed.z, placed.x);
    float clusters = 0.5 + 0.5 * sin(angle * 5.0 + radius * 1.8 - uTime * ${literal(RING_STYLE.clusterSpeed)});
    float diskGain = (1.0 - inner * ${literal(1 - RING_STYLE.innerBrightness)}) * exposure * ${literal(RING_STYLE.particleGain)}
      * (1.0 - ${literal(RING_STYLE.clusterContrast)} + clusters * ${literal(RING_STYLE.clusterContrast * 1.55)});
    vec3 sphereNormal = normalize(mat3(modelViewMatrix) * (placed - vec3(0.0,${literal(RING_STYLE.centerY)},0.0)));
    float rim = pow(1.0 - abs(dot(sphereNormal,view)), 2.0);
    float light = 0.5 + 0.5 * dot(normalize(placed - vec3(0.0,${literal(RING_STYLE.centerY)},0.0)),normalize(vec3(-0.7,0.6,0.5)));
    float texture = 0.86 + 0.14 * sin(placed.y*9.0 + sin(angle*5.0));
    float coreGain = ${literal(RING_STYLE.coreLightGain)} * (0.4 + light*0.45 + rim*${literal(RING_STYLE.coreRimGain)}) * texture;
    float isDisk = step(${literal(RING_STYLE.coreRadius + 0.5)}, length(ring - vec3(0.0,${literal(RING_STYLE.centerY)},0.0)));
    float gain = mix(coreGain,diskGain,isDisk);
    float compression = 4.0 * weights.y * (1.0 - weights.y);
    return mix(1.0,gain,smoothstep(0.0,0.55,weights.y)) * mix(1.0,${literal(RING_STYLE.transitionGain)},compression);
  }
`;

export function nebulaArmTaper(radius) {
  const unit = Math.max(0, Math.min(1, (radius - NEBULA_STYLE.armInnerRadius) / (NEBULA_STYLE.armTaperRadius - NEBULA_STYLE.armInnerRadius)));
  return unit * unit * (3 - 2 * unit);
}

export function nebulaArmWidth(radius) {
  const unit = Math.max(0, Math.min(1, (radius - NEBULA_STYLE.armInnerRadius) / NEBULA_STYLE.armTipLength));
  return unit * (0.65 + 0.35 * unit);
}

// Every arm points toward the same star in 3D while stopping short of it.
// The inner gap keeps the central star readable from every viewing direction.
export function nebulaArmPoint(radius, arm, output = new Float32Array(3)) {
  const taper = nebulaArmTaper(radius);
  const tipRadius = NEBULA_STYLE.armTipRadius;
  const radial = radius + (tipRadius - NEBULA_STYLE.armInnerRadius) * (1 - taper);
  const angle = arm * Math.PI * 2 / NEBULA_STYLE.arms + NEBULA_STYLE.armAngleOffset
    + NEBULA_STYLE.winding * (NEBULA_STYLE.armInnerRadius + (radius - NEBULA_STYLE.armInnerRadius) * taper);
  const level = 1 - 2 * arm / (NEBULA_STYLE.arms - 1);
  const unit = Math.max(0, Math.min(1, (radius - NEBULA_STYLE.armInnerRadius) / (NEBULA_STYLE.radius[1] - NEBULA_STYLE.armInnerRadius)));
  const curl = unit * unit * (3 - 2 * unit);
  const height = NEBULA_STYLE.armTipHeight * radial / tipRadius * (1 - taper)
    + (NEBULA_STYLE.armHeight - NEBULA_STYLE.armCurlDrop * curl * curl) * taper;
  const bend = Math.sin(curl * Math.PI);
  const wave = (bend * (NEBULA_STYLE.armCurlLift
    + Math.sin((radius - NEBULA_STYLE.armInnerRadius) * 0.22) * NEBULA_STYLE.armHeightWave)
    + NEBULA_STYLE.armVerticalSweep * curl) * taper;
  output[0] = Math.cos(angle) * radial;
  output[1] = NEBULA_STYLE.centerY + level * height + wave;
  output[2] = Math.sin(angle) * radial;
  return output;
}

export function buildNebulaTargets(positions, { seed = NEBULA_STYLE.seed, paired = false } = {}) {
  const random = seededRandom(seed);
  const targets = new Float32Array(positions.length);
  const stride = paired ? 6 : 3;
  for (let offset = 0; offset < targets.length; offset += stride) {
    const angle = random() * Math.PI * 2;
    const vertical = random() * 2 - 1;
    const radius = NEBULA_STYLE.radius[0] + Math.pow(random(), 0.68) * (NEBULA_STYLE.radius[1] - NEBULA_STYLE.radius[0]);
    const planar = radius * Math.sqrt(1 - vertical * vertical);
    let nextAngle = angle;
    let nextRadius = planar;
    // Compress only the lower ambient hemisphere smoothly above the snow;
    // the upper hemisphere remains tall, without a flat clipped bottom.
    const verticalExtent = radius * NEBULA_STYLE.heightScale;
    let height = NEBULA_STYLE.centerY + (vertical < 0
      ? vertical * (NEBULA_STYLE.centerY - NEBULA_STYLE.floorY) * (1 - Math.exp(-verticalExtent / (NEBULA_STYLE.centerY - NEBULA_STYLE.floorY)))
      : vertical * verticalExtent);
    if (random() < NEBULA_STYLE.armFraction) {
      const arm = Math.floor(offset / stride) % NEBULA_STYLE.arms;
      const armRadius = NEBULA_STYLE.armInnerRadius + Math.pow(random(),0.8) * (NEBULA_STYLE.radius[1] - NEBULA_STYLE.armInnerRadius);
      const center = nebulaArmPoint(armRadius, arm);
      const width = nebulaArmWidth(armRadius);
      const outer = Math.max(0, Math.min(1, (armRadius - NEBULA_STYLE.armTaperRadius) / (NEBULA_STYLE.radius[1] - NEBULA_STYLE.armTaperRadius)));
      const spread = 1 + outer * outer * (NEBULA_STYLE.armOuterSpread - 1);
      const core = random() < NEBULA_STYLE.armCoreFraction ? 0.38 : spread;
      const angleScatter = (random()+random()-1) * NEBULA_STYLE.armSpread * width * core;
      nextAngle = Math.atan2(center[2],center[0]) + angleScatter;
      nextRadius = Math.hypot(center[0], center[2]);
      const armWidth = width * (0.75 + 0.25 * Math.sin(armRadius * 0.7 + arm) ** 2);
      height = center[1] + (random()+random()-1) * NEBULA_STYLE.armThickness * armWidth * Math.sqrt(core);
    }
    targets[offset] = Math.cos(nextAngle) * nextRadius;
    targets[offset + 1] = height;
    targets[offset + 2] = Math.sin(nextAngle) * nextRadius;
    if (paired) for (let axis = 0; axis < 3; axis++) {
      targets[offset + 3 + axis] = targets[offset + axis] + (positions[offset + 3 + axis] - positions[offset + axis]) * 0.7;
    }
  }
  return targets;
}

export function buildGalaxyTargets(positions, { seed = GALAXY_STYLE.seed, paired = false } = {}) {
  const random = seededRandom(seed);
  const targets = new Float32Array(positions.length);
  const stride = paired ? 6 : 3;
  const settings = GALAXY_STYLE;
  const cosine = Math.cos(settings.tilt), sine = Math.sin(settings.tilt);
  for (let offset = 0; offset < targets.length; offset += stride) {
    const radius = 0.8 + Math.pow(random(), 0.8) * (settings.radius - 0.8);
    const arm = Math.floor(offset / stride) % settings.arms;
    const scatter = Math.pow(random(), 2) * (random() < 0.5 ? -1 : 1);
    const angle = arm * Math.PI * 2 / settings.arms + radius * settings.winding + scatter * settings.armSpread;
    const flatZ = Math.sin(angle) * radius;
    const height = (random() - 0.5) * settings.thickness * (1.5 - radius / settings.radius);
    targets.set([Math.cos(angle) * radius, settings.centerY + height * cosine - flatZ * sine, height * sine + flatZ * cosine], offset);
    if (paired) for (let axis = 0; axis < 3; axis++) {
      targets[offset + 3 + axis] = targets[offset + axis] + (positions[offset + 3 + axis] - positions[offset + axis]) * 0.45;
    }
  }
  return targets;
}

export function shapeWeights(height, ringBlend, nebulaBlend, galaxyBlend = 0) {
  const away = Math.max(0, Math.min(1, ringBlend + nebulaBlend + galaxyBlend));
  const localAway = Math.max(0, Math.min(1, away + Math.sin(away * Math.PI) * (Math.max(0, Math.min(1, height)) - 0.5) * SHAPE_TRANSITION.heightStagger));
  const weights = [1 - localAway, ringBlend * localAway / Math.max(away, 0.00001), nebulaBlend * localAway / Math.max(away, 0.00001), galaxyBlend * localAway / Math.max(away, 0.00001)];
  const release = 1 - Math.pow(1 - weights[2], SHAPE_TRANSITION.nebulaReleasePower);
  const extra = (release - weights[2]) * SHAPE_UNIFORMS.uNebulaRelease.value * weights[0];
  weights[0] -= extra; weights[2] += extra;
  return weights;
}
