import { RING_STYLE } from './config.js';
import { seededRandom } from './tree-form.js';

const literal = value => Number(value).toFixed(8);

export const RING_GLSL = `
  vec3 orbitRing(vec3 target, float time) {
    float tilt = ${literal(RING_STYLE.tilt)};
    float cs = cos(tilt), sn = sin(tilt);
    vec3 local = target - vec3(0.0, ${literal(RING_STYLE.centerY)}, 0.0);
    float height = local.y * cs + local.z * sn;
    float flatZ = -local.y * sn + local.z * cs;
    float radius = length(vec2(local.x, flatZ));
    float angle = atan(flatZ, local.x);
    float orbital = step(${literal(RING_STYLE.coreRadius + 0.5)}, radius);
    float speed = ${literal(RING_STYLE.orbitSpeed)} * pow(7.0 / max(radius, 4.8), ${literal(RING_STYLE.speedPower)});
    angle += time * mix(0.065, speed, orbital);
    float eccentric = 1.0 + ${literal(RING_STYLE.eccentricity)} * sin(angle * 2.0) * orbital;
    height += sin(angle * 3.0 + time * ${literal(RING_STYLE.waveSpeed)}) * ${literal(RING_STYLE.waveHeight)} * orbital;
    float flatX = cos(angle) * radius * eccentric;
    flatZ = sin(angle) * radius;
    return vec3(flatX, height * cs - flatZ * sn + ${literal(RING_STYLE.centerY)}, height * sn + flatZ * cs);
  }
`;

export function ringOrbitPosition(target, time, output = new Float32Array(3)) {
  const style = RING_STYLE;
  const cosine = Math.cos(style.tilt), sine = Math.sin(style.tilt);
  const localY = target[1]-style.centerY;
  let height = localY*cosine+target[2]*sine;
  const flatZ = -localY*sine+target[2]*cosine;
  const radius = Math.hypot(target[0],flatZ);
  const orbital = radius >= style.coreRadius+0.5;
  const speed = orbital ? style.orbitSpeed*Math.pow(7/Math.max(radius,4.8),style.speedPower) : 0.065;
  const angle = Math.atan2(flatZ,target[0])+time*speed;
  const flatX = Math.cos(angle)*radius*(1+(orbital ? style.eccentricity*Math.sin(angle*2) : 0));
  const nextZ = Math.sin(angle)*radius;
  height += orbital ? Math.sin(angle*3+time*style.waveSpeed)*style.waveHeight : 0;
  output[0]=flatX;output[1]=height*cosine-nextZ*sine+style.centerY;output[2]=height*sine+nextZ*cosine;
  return output;
}

export function buildRingTargets(positions, { seed = 20261202, paired = false, coreFraction = 0.4 } = {}) {
  const random = seededRandom(seed);
  const targets = new Float32Array(positions.length);
  const stride = paired ? 6 : 3;
  const cosine = Math.cos(RING_STYLE.tilt), sine = Math.sin(RING_STYLE.tilt);
  for (let offset = 0; offset < positions.length; offset += stride) {
    const angle = random()*Math.PI*2;
    if (random() < coreFraction) {
      const vertical = random()*2-1;
      const radius = RING_STYLE.coreHollow+(RING_STYLE.coreRadius-RING_STYLE.coreHollow)*Math.cbrt(random());
      const planar = radius*Math.sqrt(1-vertical*vertical);
      targets[offset]=Math.cos(angle)*planar;
      targets[offset+1]=vertical*radius+RING_STYLE.centerY;
      targets[offset+2]=Math.sin(angle)*planar;
    } else {
      const band = random()<0.48 ? RING_STYLE.innerBand : RING_STYLE.outerBand;
      const radius = band[0]+random()*(band[1]-band[0]);
      const height = (random()-0.5)*0.32;
      const flatZ = Math.sin(angle)*radius;
      targets[offset]=Math.cos(angle)*radius;
      targets[offset+1]=height*cosine-flatZ*sine+RING_STYLE.centerY;
      targets[offset+2]=height*sine+flatZ*cosine;
    }
    if (paired) for (let axis=0;axis<3;axis++) {
      targets[offset+3+axis]=targets[offset+axis]+(positions[offset+3+axis]-positions[offset+axis])*0.45;
    }
  }
  return targets;
}
