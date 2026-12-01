import * as THREE from 'three';
import { TREE_ORNAMENTS, RING_STYLE, NEBULA_STYLE, TREE_BASE_Y, TREE_HEIGHT } from './config.js';
import { SHAPE_GLSL, SHAPE_UNIFORMS, buildNebulaTargets, buildGalaxyTargets } from './shape-motion.js';
import { seededRandom, pickBranch, spinePoint, heightOf } from './tree-form.js';

export function createTreeOrnaments(root, form) {
  const settings = TREE_ORNAMENTS;
  const random = seededRandom(settings.seed);
  const balls = [];
  const point = new Float32Array(3);
  for (let attempt = 0; balls.length < settings.count && attempt < 8000; attempt++) {
    const branch = pickBranch(form, random);
    if (branch.f > 0.88 || branch.f < 0.04) continue;
    spinePoint(branch, 0.7 + random() * 0.2, point);
    const position = new THREE.Vector3(point[0], point[1] - 0.08, point[2]);
    if (balls.some(ball => ball.position.distanceTo(position) < settings.spacing)) continue;
    balls.push({ position, radius: THREE.MathUtils.lerp(...settings.radius, random()), birth: heightOf(position.y) });
  }
  const geometry = new THREE.SphereGeometry(1, 24, 16);
  const births = new Float32Array(balls.length);
  const ringTargets = new Float32Array(balls.length*3);
  const orbitReferences = new Float32Array(balls.length);
  const innerCount = Math.ceil(balls.length / 2);
  const outerCount = balls.length - innerCount;
  const uniforms = { ...SHAPE_UNIFORMS,
    uGrow: { value: 0 }, uPresence: { value: 0 },
    uOpacity: { value: settings.opacity }, uHighlight: { value: settings.highlight },
    uFresnel: { value: settings.fresnelPower },
    uRingBlend: { value: 0 }, uTime: { value: 0 },
    uNebulaBlend: { value: 0 },
    uGalaxyBlend: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `
      ${SHAPE_GLSL}
      attribute vec3 aRing;
      attribute vec3 aNebula;
      attribute vec3 aGalaxy;
      attribute float aOrbitReference;
      uniform float uGrow, uPresence;
      attribute float aBirth;
      varying vec3 vN, vW, vC;
      varying float vVisible;
      void main() {
        float reveal = smoothstep(aBirth, aBirth + 0.055, uGrow);
        vVisible = reveal * uPresence;
        vec4 local = instanceMatrix * vec4(position * reveal * mix(1.0,${RING_STYLE.ornamentScale.toFixed(6)},uRingBlend), 1.0);
        float flatZ = -(aRing.y-${RING_STYLE.centerY.toFixed(8)})*sin(${RING_STYLE.tilt.toFixed(8)})+aRing.z*cos(${RING_STYLE.tilt.toFixed(8)});
        float radius = length(vec2(aRing.x,flatZ));
        float orbitTime = uOrbitTime*pow(radius/aOrbitReference,${RING_STYLE.speedPower.toFixed(8)});
        float height = (instanceMatrix[3].y - (${TREE_BASE_Y.toFixed(6)})) / ${TREE_HEIGHT.toFixed(6)};
        vec3 center = morphPlaced(instanceMatrix[3].xyz, orbitRing(aRing,orbitTime), orbitNebula(aNebula,uOrbitTime), orbitGalaxy(aGalaxy,uOrbitTime), height);
        local.xyz += center - instanceMatrix[3].xyz;
        float viewDistance = length((modelViewMatrix * vec4(center, 1.0)).xyz);
        vVisible *= mix(1.0, smoothstep(${NEBULA_STYLE.ornamentNearFade[0].toFixed(6)}, ${NEBULA_STYLE.ornamentNearFade[1].toFixed(6)}, viewDistance), uNebulaBlend);
        vec4 world = modelMatrix * local;
        vW = world.xyz;
        vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vC = instanceColor;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `
      uniform float uOpacity, uHighlight, uFresnel;
      varying vec3 vN, vW, vC;
      varying float vVisible;
      void main() {
        if (vVisible < 0.003) discard;
        vec3 n = normalize(vN);
        vec3 view = normalize(cameraPosition - vW);
        vec3 light = normalize(vec3(-0.45, 0.75, 0.55));
        float fres = pow(1.0 - max(dot(n, view), 0.0), uFresnel);
        float lower = 1.0 - smoothstep(-0.7, 0.3, n.y);
        float spec = pow(max(dot(reflect(-light, n), view), 0.0), 140.0);
        vec3 color = vC * (0.4 + 0.65 * fres + 0.45 * lower)
          + vec3(1.0, 0.96, 0.9) * spec * uHighlight;
        float alpha = clamp(0.2 + 0.55 * fres + 0.5 * lower, 0.0, 0.94);
        gl_FragColor = vec4(color, max(alpha, spec) * uOpacity * vVisible);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, balls.length);
  const transform = new THREE.Object3D();
  balls.forEach((ball, index) => {
    transform.position.copy(ball.position);
    transform.scale.setScalar(ball.radius);
    transform.updateMatrix();
    mesh.setMatrixAt(index, transform.matrix);
    mesh.setColorAt(index, new THREE.Color(settings.palette[index % settings.palette.length]));
    births[index] = THREE.MathUtils.clamp(ball.birth, 0.02, 0.92);
    const inner = index % 2 === 0;
    const ringCount = inner ? innerCount : outerCount;
    const angle = (Math.floor(index / 2) + (inner ? 0 : 0.5)) / ringCount * Math.PI * 2;
    const radiusRange = inner ? RING_STYLE.innerOrnamentRadius : RING_STYLE.ornamentRadius;
    const radius = THREE.MathUtils.lerp(...radiusRange, random());
    orbitReferences[index] = (radiusRange[0] + radiusRange[1]) / 2;
    const flatZ = Math.sin(angle)*radius;
    ringTargets.set([Math.cos(angle)*radius,RING_STYLE.centerY-flatZ*Math.sin(RING_STYLE.tilt),flatZ*Math.cos(RING_STYLE.tilt)],index*3);
  });
  geometry.setAttribute('aBirth', new THREE.InstancedBufferAttribute(births, 1));
  geometry.setAttribute('aRing', new THREE.InstancedBufferAttribute(ringTargets, 3));
  geometry.setAttribute('aOrbitReference', new THREE.InstancedBufferAttribute(orbitReferences, 1));
  geometry.setAttribute('aNebula', new THREE.InstancedBufferAttribute(buildNebulaTargets(new Float32Array(balls.length * 3), { seed: 20261207 }), 3));
  geometry.setAttribute('aGalaxy', new THREE.InstancedBufferAttribute(buildGalaxyTargets(new Float32Array(balls.length * 3), { seed: 20261211 }), 3));
  mesh.name = 'reference-glass-baubles';
  mesh.visible = false;
  mesh.frustumCulled = false;
  root.add(mesh);
  return {
    update(grow, presence, ringBlend = 0, time = 0, nebulaBlend = 0, galaxyBlend = 0) {
      uniforms.uGrow.value = grow;
      uniforms.uPresence.value = presence;
      uniforms.uRingBlend.value = ringBlend; uniforms.uTime.value = time;
      uniforms.uNebulaBlend.value = nebulaBlend;
      uniforms.uGalaxyBlend.value = galaxyBlend;
      mesh.visible = grow > 0.001 && presence > 0.002;
    },
    get state() { return { count: balls.length, innerCount, outerCount, visible: mesh.visible, presence: uniforms.uPresence.value, ringBlend: uniforms.uRingBlend.value, nebulaBlend: uniforms.uNebulaBlend.value }; },
  };
}
