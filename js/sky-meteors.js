import * as THREE from 'three';
import { SKY_METEORS, INTRO_CONFIG } from './config.js';
import { seededRandom } from './tree-form.js';
import { sampleIntro, starPositionAt } from './intro.js';

export function createSkyMeteors(scene) {
  const settings = SKY_METEORS;
  const mobile = innerWidth < 768;
  const count = mobile ? settings.mobileCount : settings.count;
  const ambientCount = mobile ? settings.mobileAmbientCount : settings.ambientCount;
  const random = seededRandom(20261202);
  const between = (range, randomSource = random) => range[0] + randomSource() * (range[1] - range[0]);
  const openingEye = new THREE.Vector3(...sampleIntro(0).cameraPosition);
  const openingRay = new THREE.Vector3(...starPositionAt(INTRO_CONFIG.entry.start + 0.8)).sub(openingEye);
  const openingCenter = openingRay.clone().multiplyScalar(settings.openingDepth).add(openingEye);
  const openingRight = openingRay.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
  const openingUp = openingRight.clone().cross(openingRay).normalize();
  const openingVelocity = new THREE.Vector3(...INTRO_CONFIG.entry.startVelocity).normalize();
  const openingPoint = new THREE.Vector3();
  const spawnOrigin = new THREE.Vector3();
  const spawnVelocity = new THREE.Vector3();
  const endOffset = new THREE.Vector3();
  const origins = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const timing = new Float32Array(count * 3);
  const styles = new Float32Array(count * 3);
  const bandSlots = new Uint16Array(count);
  const bandCounts = new Uint16Array(settings.elevationBands.length);
  for (let index = 0; index < count; index++) {
    const band = settings.elevationPattern[index % settings.elevationPattern.length];
    bandSlots[index] = bandCounts[band]++;
  }
  const plane = new THREE.PlaneGeometry(1, 1, 1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = plane.index;
  geometry.attributes.position = plane.attributes.position;
  geometry.attributes.uv = plane.attributes.uv;
  geometry.instanceCount = count;
  geometry.setAttribute('aOrigin', new THREE.InstancedBufferAttribute(origins, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('aVelocity', new THREE.InstancedBufferAttribute(velocities, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('aTiming', new THREE.InstancedBufferAttribute(timing, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('aStyle', new THREE.InstancedBufferAttribute(styles, 3).setUsage(THREE.DynamicDrawUsage));
  const uniforms = { uTime: { value: 0 }, uSkyOrigin: { value: openingEye } };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aOrigin, aVelocity;
      attribute vec3 aTiming, aStyle;
      uniform float uTime;
      uniform vec3 uSkyOrigin;
      varying vec2 vUv;
      varying vec2 vClipYw;
      varying float vPresence, vTint, vTrailAge;
      void main(){
        vUv=uv;vTint=aStyle.z;
        float age=uTime-aTiming.x;
        float progress=age/aTiming.y;
        vPresence=smoothstep(0.0,0.08,progress)*(1.0-smoothstep(0.55,1.0,progress))*aStyle.y;
        if(age<0.0||progress>1.0){vPresence=0.0;gl_Position=vec4(2.0,2.0,2.0,1.0);return;}
        float trailAge=age-(1.0-uv.x)*aTiming.z;
        vTrailAge=trailAge;
        vec3 point=aOrigin+aVelocity*max(0.0,trailAge);
        vec3 skyRay=point-uSkyOrigin;
        float elevation=asin(clamp(skyRay.y/length(skyRay),-1.0,1.0));
        vPresence*=smoothstep(${settings.minimumElevation.toFixed(6)},${(settings.minimumElevation+settings.horizonFade).toFixed(6)},elevation);
        vec3 viewPoint=(modelViewMatrix*vec4(point,1.0)).xyz;
        vec3 viewVelocity=(modelViewMatrix*vec4(aVelocity,0.0)).xyz;
        vec3 across=normalize(cross(viewPoint,viewVelocity));
        viewPoint+=across*(uv.y-0.5)*aStyle.x;
        gl_Position=projectionMatrix*vec4(viewPoint,1.0);
        gl_Position.z=gl_Position.w*0.9999;
        vClipYw=gl_Position.yw;
      }`,
    fragmentShader: `
      varying vec2 vUv;
      varying vec2 vClipYw;
      varying float vPresence, vTint, vTrailAge;
      void main(){
        if(vPresence<0.001||vTrailAge<0.0)discard;
        float across=abs(vUv.y-0.5)*2.0;
        float taper=mix(0.18,1.0,pow(vUv.x,0.45));
        float core=exp(-across*across*8.0/(taper*taper));
        float glow=exp(-across*across*4.0)*0.13;
        float tail=smoothstep(0.0,0.14,vUv.x)*pow(vUv.x,1.1);
        float head=exp(-pow((vUv.x-0.965)*42.0,2.0)-across*across*5.0);
        float nose=1.0-smoothstep(0.98,1.0,vUv.x);
        float alpha=((core+glow)*tail*0.65+head*0.75)*nose*vPresence;
        alpha*=smoothstep(${settings.screenFloor.toFixed(6)},${(settings.screenFloor+settings.screenFade).toFixed(6)},vClipYw.x/vClipYw.y);
        vec3 color=mix(vec3(0.59,0.72,0.9),vec3(1.0,0.62,0.19),vTint);
        vec3 headColor=mix(vec3(0.93,0.96,1.0),vec3(1.0,0.88,0.56),vTint);
        color=mix(color,headColor,head*0.85);
        gl_FragColor=vec4(color,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'distant-sky-meteors';
  mesh.renderOrder = -900;
  mesh.frustumCulled = false;
  scene.add(mesh);
  let burstUntil = 0, previousTime = 0, introUntil = 0;
  function spawn(index, start, introTime = start, randomSource = random) {
    const offset = index * 3;
    const duration = between(settings.duration, randomSource) / settings.velocityScale, descent = between(settings.descent, randomSource);
    const band = settings.elevationPattern[index % settings.elevationPattern.length];
    const elevation = between(settings.elevationBands[band], randomSource);
    const longitude = (bandSlots[index] * 2.399963229728653 + band * Math.PI * 2 / 3 + randomSource() * 0.45) % (Math.PI * 2);
    const speed = between(settings.speed, randomSource);
    const horizontalRadius = settings.radius * Math.cos(elevation);
    spawnOrigin.set(Math.sin(longitude) * horizontalRadius, settings.radius * Math.sin(elevation), -Math.cos(longitude) * horizontalRadius).add(openingEye);
    spawnVelocity.set(-Math.cos(longitude) * speed, -descent, -Math.sin(longitude) * speed);
    const openingPhase = introTime < INTRO_CONFIG.entry.join;
    const opening = openingPhase && index < ambientCount * settings.openingFraction;
    if (opening) {
      openingPoint.copy(openingCenter)
        .addScaledVector(openingRight, (randomSource() * 2 - 1) * settings.openingSpread[0])
        .addScaledVector(openingUp, (randomSource() * 2 - 1) * settings.openingSpread[1]);
      spawnOrigin.copy(openingPoint);
      spawnVelocity.copy(openingVelocity).multiplyScalar(speed);
    }
    spawnVelocity.multiplyScalar(settings.velocityScale);
    endOffset.copy(spawnOrigin).sub(openingEye).addScaledVector(spawnVelocity, duration);
    const floorSlope = Math.tan(settings.minimumElevation + settings.horizonFade);
    const startRadius = Math.hypot(spawnOrigin.x-openingEye.x, spawnOrigin.z-openingEye.z);
    const endRadius = Math.hypot(endOffset.x, endOffset.z);
    const minimumStartHeight = Math.max(floorSlope * startRadius, floorSlope * endRadius - spawnVelocity.y * duration);
    spawnOrigin.y = Math.max(spawnOrigin.y, openingEye.y + minimumStartHeight);
    spawnOrigin.sub(openingEye).multiplyScalar(settings.distanceScale).add(openingEye).toArray(origins, offset);
    spawnVelocity.multiplyScalar(settings.distanceScale).toArray(velocities, offset);
    timing.set([start, duration, between(settings.tailSeconds, randomSource) * (openingPhase ? settings.openingTailScale : 1) / settings.velocityScale], offset);
    const prominent = randomSource() < 0.2;
    styles.set([between(settings.width, randomSource) * settings.distanceScale * (prominent ? 1.5 : 1), settings.opacity * (prominent ? 1 : 0.65 + randomSource() * 0.25), randomSource() < (opening ? settings.openingGoldFraction : settings.goldFraction) ? 1 : 0], offset);
  }
  function dirty() {
    for (const name of ['aOrigin', 'aVelocity', 'aTiming', 'aStyle']) geometry.attributes[name].needsUpdate = true;
  }
  function reset(until = 0) {
    burstUntil = previousTime = 0;
    introUntil = until;
    mesh.position.set(0, 0, 0);
    uniforms.uTime.value = 0;
    for (let index = 0; index < count; index++) spawn(index, index < ambientCount ? random() * settings.openingWindow : 1e8);
    dirty();
  }
  reset();
  return {
    reset,
    cue(time, window = settings.crownWindow) {
      introUntil = Math.min(introUntil, time);
      const crownRandom = seededRandom(settings.crownSeed);
      for (let index = 0; index < ambientCount; index++) spawn(index, time + crownRandom() * window, Infinity, crownRandom);
      dirty();
    },
    trigger(duration = 8) {
      burstUntil = Math.max(burstUntil, previousTime + duration);
      for (let index = 0; index < count; index++) {
        if (timing[index * 3] > previousTime + 1.1) spawn(index, previousTime + random() * 1.1, Infinity);
      }
      dirty();
    },
    update(time, introTime = time) {
      previousTime = time;
      uniforms.uTime.value = time;
      let changed = false;
      for (let index = 0; index < count; index++) {
        const offset = index * 3;
        if (time < timing[offset] + timing[offset + 1]) continue;
        const burst = time < burstUntil;
        if (!burst && (time >= introUntil || index >= ambientCount)) continue;
        spawn(index, time + between(burst ? settings.burstWait : settings.introWait), introTime);
        changed = true;
      }
      if (changed) dirty();
    },
    get state() {
      return { radius: settings.radius * settings.distanceScale, distanceScale: settings.distanceScale, skyOrigin: openingEye.toArray(), count, ambientCount, burstUntil, introUntil, time: previousTime,
        worldMatrix: mesh.matrixWorld.toArray(), parentIsScene: mesh.parent === scene,
        origins: Array.from(origins), velocities: Array.from(velocities), timing: Array.from(timing) };
    },
  };
}
