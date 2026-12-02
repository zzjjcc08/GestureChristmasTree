// 星钻圣诞树 · 高密碎钻轻纱笼罩、满钻北极星、漫天碎钻星雪与树梢碎钻相框贴图
import * as THREE from 'three';
import { TREE_BASE_Y, TREE_HEIGHT, TREE_BASE_R, INTRO_VISUAL, STAR_STYLE, TREE_STYLE, RING_STYLE, NEBULA_STYLE } from './config.js';
import { seededRandom } from './tree-form.js';
import { buildRingTargets } from './ring-motion.js';
import { SHAPE_GLSL, SHAPE_UNIFORMS, buildNebulaTargets, buildGalaxyTargets } from './shape-motion.js';

// 1. 圣诞树外圈「丰盈碎钻笼罩轻纱」（24000 颗无硬边界羽化悬浮碎钻粉 + 柔和钻雾）
export function createGossamerVeil(root) {
  const veilGroup = new THREE.Group();
  root.add(veilGroup);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const COUNT = 24000;
  const pos = new Float32Array(COUNT * 3);
  const heights = new Float32Array(COUNT);
  const spreads = new Float32Array(COUNT);
  const phases = new Float32Array(COUNT);
  const kinds = new Float32Array(COUNT);

  for (let i = 0; i < COUNT; i++) {
    const h = 1.0 - Math.pow(Math.random(), 0.58);
    const y = TREE_BASE_Y + h * TREE_HEIGHT + (Math.random() - 0.5) * 0.52;
    const spread = Math.pow(Math.random(), 1.65);
    const coneR = (1 - h) * TREE_BASE_R + 0.1;
    const outerOffset = spread * (0.95 + (1 - h) * 2.35);
    const r = coneR + outerOffset;
    const a = Math.random() * Math.PI * 2;

    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = Math.sin(a) * r;
    heights[i] = h;
    spreads[i] = spread;
    phases[i] = Math.random() * Math.PI * 2;
    kinds[i] = Math.random();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aHeight', new THREE.BufferAttribute(heights, 1));
  geo.setAttribute('aSpread', new THREE.BufferAttribute(spreads, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));
  geo.setAttribute('aRing', new THREE.BufferAttribute(buildRingTargets(pos, { coreFraction: 0.12 }), 3));
  geo.setAttribute('aNebula', new THREE.BufferAttribute(buildNebulaTargets(pos, { seed: 20261206 }), 3));
  geo.setAttribute('aGalaxy', new THREE.BufferAttribute(buildGalaxyTargets(pos, { seed: 20261210 }), 3));

  const veilMat = new THREE.ShaderMaterial({
    vertexShader: `
      ${SHAPE_GLSL}
      attribute vec3 aRing;
      attribute vec3 aNebula;
      attribute vec3 aGalaxy;
      attribute float aHeight;
      attribute float aSpread;
      attribute float aPhase;
      attribute float aKind;
      uniform float uGrow;
      uniform float uPixelRatio;
      uniform vec3 uParticleStyle;
      uniform float uVeilAlpha;
      varying float vAlpha;
      varying float vKind;
      varying float vSpark;
      void main() {
        float rev = smoothstep(aHeight - 0.08, aHeight + 0.05, uGrow);
        vec3 p = position;
        float drift = 0.1 + aSpread * 0.28;
        p.x += sin(uTime * 0.45 + aPhase + aHeight * 4.2) * drift;
        p.y += cos(uTime * 0.36 + aPhase * 1.3) * (drift * 0.65);
        p.z += cos(uTime * 0.45 + aPhase * 0.9 + aHeight * 4.2) * drift;
        p = morphShape(p, aRing, aNebula, aGalaxy, aHeight);

        float outerFade = pow(1.0 - aSpread, 1.15);
        float tw = 0.52 + 0.48 * sin(uTime * (2.0 + aKind * 2.8) + aPhase);
        float flash = pow(max(0.0, sin(uTime * 3.4 + aPhase * 2.1)), 10.0);
        vKind = aKind;
        vSpark = flash;

        float isMist = step(0.8, aKind);
        float baseAlpha = mix(0.38 + 0.54 * tw + flash * 0.48, 0.095 + 0.08 * tw, isMist);
        vAlpha = rev * outerFade * baseAlpha * uVeilAlpha;
        vAlpha *= shapeBrightness(aRing, aHeight) * nebulaTipFade(aNebula);
        vAlpha *= uParticleStyle.y;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float nebulaSize = mix(1.0,${NEBULA_STYLE.pointScale.toFixed(6)},uNebulaBlend);
        float rawSz = mix(1.6 + 1.85 * tw + flash * 2.8, 6.2 + 5.2 * tw, isMist) * nebulaSize;
        float maxPx = mix(6.8, 14.0, isMist);
        gl_PointSize = rev > 0.01 ? clamp(rawSz * uPixelRatio * (25.0 / max(1.0, -mv.z)), 1.15, maxPx)*uParticleStyle.x : 0.0;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uParticleStyle;
      varying float vAlpha;
      varying float vKind;
      varying float vSpark;
      void main() {
        if (vAlpha < 0.005) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;

        float isMist = step(0.8, vKind);
        float gemCore = exp(-d * d * 40.0);
        float cH = exp(-abs(uv.y) * 44.0) * exp(-abs(uv.x) * 7.2);
        float cV = exp(-abs(uv.x) * 44.0) * exp(-abs(uv.y) * 7.2);
        float gemShape = clamp(gemCore + (cH + cV) * 0.78 * (0.25 + 0.75 * vSpark), 0.0, 1.0);
        float mistShape = pow(1.0 - d * 2.0, 2.3);

        float shape = mix(gemShape, mistShape, isMist);
        // 淡雅柔和的钻光轻纱（降低约 20% 饱和度，闪亮通透）
        vec3 col = mix(mix(uColorB, uColorA, 0.48 + 0.42 * vSpark), uColorA, isMist);
        col = mix(col, vec3(1.0), gemCore * 0.26 * (1.0 - isMist)*uParticleStyle.z) * (1.12 + 0.32 * vSpark);
        gl_FragColor = vec4(col, shape * vAlpha);
      }
    `,
    uniforms: { ...SHAPE_UNIFORMS,
      uColorA: { value: new THREE.Color('#eef7ff') },
      uColorB: { value: new THREE.Color('#cceaff') },
      uTime: { value: 0 },
      uGrow: { value: 0 },
      uPixelRatio: { value: dpr },
      uParticleStyle: { value: new THREE.Vector3(1,1,1) },
      uVeilAlpha: { value: TREE_STYLE.veilAlpha },
      uRingBlend: { value: 0 },
      uNebulaBlend: { value: 0 },
      uGalaxyBlend: { value: 0 },
    },
    transparent: true, depthWrite: false, blending: THREE.NormalBlending,
  });

  const veilPoints = new THREE.Points(geo, veilMat);
  veilPoints.frustumCulled = false;
  veilGroup.add(veilPoints);
  return {
    group: veilGroup,
    setViewport(profile, pixelRatio) {
      veilMat.uniforms.uParticleStyle.value.set(profile.treeSize,profile.treeOpacity,profile.treeWhiteMix);
      veilMat.uniforms.uPixelRatio.value = pixelRatio;
    },
    update(time, grow, ringBlend = 0, nebulaBlend = 0, galaxyBlend = 0) {
      veilMat.uniforms.uTime.value = time; veilMat.uniforms.uGrow.value = grow;
      veilMat.uniforms.uRingBlend.value = ringBlend;
      veilMat.uniforms.uNebulaBlend.value = nebulaBlend;
      veilMat.uniforms.uGalaxyBlend.value = galaxyBlend;
    },
    setTheme(th) { veilMat.uniforms.uColorA.value.set(TREE_STYLE.veilWhite); veilMat.uniforms.uColorB.value.set(TREE_STYLE.veilBlue); },
  };
}

// 2. 树顶「满钻镶嵌碎钻北极星」（480 颗独立闪耀火彩的小碎钻）
export function createDiamondPolaris(root, starTex, starLook = {}) {
  const starGroup = new THREE.Group();
  starGroup.position.set(0, TREE_BASE_Y + TREE_HEIGHT + 0.52, 0);
  root.add(starGroup);

  const COUNT = 480;
  const pos = new Float32Array(COUNT * 3), sizes = new Float32Array(COUNT), phases = new Float32Array(COUNT), weights = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    let x = 0, y = 0, z = 0, sz = 3.2, w = 0.5;
    if (i < 130) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1), r = Math.pow(Math.random(), 0.55) * 0.34;
      x = r * Math.sin(v) * Math.cos(u); y = r * Math.cos(v) * 1.15; z = r * Math.sin(v) * Math.sin(u) * 0.55;
      sz = 2.6 + Math.random() * 2.8; w = 1.0;
    } else {
      const rayIdx = i % 16, angle = (rayIdx * Math.PI) / 8, isMain = rayIdx % 4 === 0, isMid = rayIdx % 4 === 2;
      const maxLen = isMain ? (rayIdx === 4 || rayIdx === 12 ? 1.55 : 1.38) : (isMid ? 0.96 : 0.62);
      const dist = 0.14 + Math.pow(Math.random(), 1.35) * maxLen;
      const perp = (Math.random() - 0.5) * (1.0 - dist / (maxLen + 0.2)) * (isMain ? 0.11 : 0.07);
      x = Math.cos(angle) * dist - Math.sin(angle) * perp;
      y = Math.sin(angle) * dist + Math.cos(angle) * perp;
      z = (Math.random() - 0.5) * (0.14 * (1 - dist / (maxLen + 0.25)));
      sz = (isMain ? 2.4 : 1.8) + Math.random() * 3.0 * (1 - dist / (maxLen + 0.35)); w = isMain ? 0.95 : 0.65;
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    sizes[i] = sz; phases[i] = Math.random() * Math.PI * 2; weights[i] = w;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aWeight', new THREE.BufferAttribute(weights, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader: `
      attribute float aSize; attribute float aPhase; attribute float aWeight;
      uniform float uTime; uniform float uPixelRatio; uniform float uOpacity;
      varying float vGlint; varying float vAlpha;
      void main() {
        float tw = 0.45 + 0.55 * sin(uTime * (3.2 + aWeight * 2.6) + aPhase);
        float flash = pow(max(0.0, sin(uTime * 4.5 + aPhase * 2.1)), 10.0);
        vGlint = clamp(tw * 0.55 + flash * 0.95, 0.2, 1.35);
        vAlpha = uOpacity * clamp(0.55 + 0.45 * tw + flash * 0.3, 0.0, 1.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uOpacity > 0.01 ? clamp(aSize * (0.8 + 0.48 * vGlint) * uPixelRatio * (24.0 / max(1.0, -mv.z)), 1.4, 11.0) : 0.0;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uTint; uniform float uCoreGain; varying float vGlint; varying float vAlpha;
      void main() {
        if (vAlpha < 0.01) discard;
        vec2 uv = gl_PointCoord - 0.5; float d = length(uv); if (d > 0.5) discard;
        float core = exp(-d * d * 42.0);
        float cH = exp(-abs(uv.y) * 46.0) * exp(-abs(uv.x) * 7.5);
        float cV = exp(-abs(uv.x) * 46.0) * exp(-abs(uv.y) * 7.5);
        float shape = clamp(core + (cH + cV) * 0.78 * vGlint, 0.0, 1.0);
        vec3 col = mix(uTint, vec3(1.0), clamp(core * 0.34 + vGlint * 0.22, 0.0, 0.65)) * (1.18 + 0.28 * vGlint);
        gl_FragColor = vec4(col * uCoreGain, shape * vAlpha);
      }
    `,
    uniforms: { uTint: { value: new THREE.Color(STAR_STYLE.particle) }, uCoreGain: { value: 1 }, uTime: { value: 0 }, uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }, uOpacity: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.NormalBlending,
  });
  const gemStarPoints = new THREE.Points(geo, mat);
  starGroup.add(gemStarPoints);

  // 与流星同一套外观：柔光 + 固定细十字星芒（不再用会伸缩的针芒贴图）
  const sheenMat = new THREE.SpriteMaterial({ map: starLook.flare || starTex, color: STAR_STYLE.glint, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const sheenSprite = new THREE.Sprite(sheenMat);
  sheenSprite.scale.set(4.4, 4.4, 1);
  starGroup.add(sheenSprite);
  const glowMat = new THREE.SpriteMaterial({ map: starLook.glow || starTex, color: STAR_STYLE.core, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const glowSprite = new THREE.Sprite(glowMat);
  glowSprite.scale.set(3.4, 3.4, 1);
  starGroup.add(glowSprite);

  return {
    group: starGroup,
    update(time, opacity, scaleMul, invRootQuat, camQuat, ringBlend = 0) {
      mat.uniforms.uTime.value = time; mat.uniforms.uOpacity.value = opacity; sheenMat.opacity = opacity * 0.6; glowMat.opacity = opacity * 0.55;
      mat.uniforms.uCoreGain.value = 1 + (RING_STYLE.starCoreGain - 1) * ringBlend;
      sheenMat.opacity *= 1 + (RING_STYLE.starFlareGain - 1) * ringBlend;
      glowMat.opacity *= 1 + (RING_STYLE.starGlowGain - 1) * ringBlend;
      starGroup.scale.setScalar(Math.max(0.001, scaleMul));
      starGroup.quaternion.copy(invRootQuat).multiply(camQuat);
      // 不再左右摆动（摆动会让星芒看起来一伸一缩），只保留极轻微的倾斜呼吸
      gemStarPoints.rotation.y = 0;
      gemStarPoints.rotation.z = Math.sin(time * 0.5) * 0.03;
    },
    setTheme(th) { mat.uniforms.uTint.value.set(STAR_STYLE.particle); sheenMat.color.set(STAR_STYLE.glint); glowMat.color.set(STAR_STYLE.core); },
  };
}

// 3. World-space snowfall: distant dust, middle flakes and sparse foreground flakes.
export function createFallingDiamonds(scene) {
  // 雪域随流星的斜向轨迹向右加宽，数量同比增加，密度与原来一致。
  const widthScale = INTRO_VISUAL.snow.widthScale, centerX = INTRO_VISUAL.snow.centerX;
  const depth = INTRO_VISUAL.snow.depth;
  const snowConfig = INTRO_VISUAL.snow;
  const heightSpan = snowConfig.maxHeight - snowConfig.minHeight;
  const distribution = snowConfig.distribution;
  const random = seededRandom(distribution.seed);
  const width = distribution.width * widthScale;
  const minZ = depth.farZ[0], maxZ = depth.nearZ[1];
  const depthSpan = maxZ - minZ;
  const targetCount = Math.round(distribution.baseCount * widthScale * heightSpan / 54);
  const spacing = Math.cbrt(width * heightSpan * depthSpan / targetCount);
  const columns = Math.max(1, Math.round(width / spacing));
  const slices = Math.max(1, Math.round(depthSpan / spacing));
  const rows = Math.max(1, Math.round(targetCount / (columns * slices)));
  const COUNT = columns * slices * rows;
  const pos = new Float32Array(COUNT * 3);
  const speeds = new Float32Array(COUNT);
  const sizes = new Float32Array(COUNT);
  const phases = new Float32Array(COUNT);
  const layers = new Float32Array(COUNT);
  const columnSpeeds = new Float32Array(columns * slices);
  const columnLayers = new Float32Array(columns * slices);
  const range = (bounds) => bounds[0]+random()*(bounds[1]-bounds[0]);
  const jitter = () => (random()-0.5)*distribution.jitter;
  const nearShare = Math.min(1, depth.nearFraction * depthSpan / (depth.nearZ[1]-depth.nearZ[0]));
  for (let column = 0; column < columnSpeeds.length; column++) {
    const z = minZ + (Math.floor(column / columns)+0.5) * depthSpan / slices;
    const layer = z < depth.farZ[1] ? -1 : z >= depth.nearZ[0] && random() < nearShare ? 1 : 0;
    columnLayers[column] = layer;
    columnSpeeds[column] = (0.85+random()*1.3)*(layer===1?depth.nearSpeed:layer===-1?depth.farSpeed:1);
  }
  for (let i = 0; i < COUNT; i++) {
    const column = Math.floor(i / rows);
    const layer = columnLayers[column];
    layers[i] = layer;
    pos[i * 3] = centerX-width/2+(column%columns+0.5+jitter())*width/columns;
    pos[i * 3 + 1] = snowConfig.minHeight+(i%rows+0.5+jitter())*heightSpan/rows;
    pos[i * 3 + 2] = minZ+(Math.floor(column/columns)+0.5+jitter())*depthSpan/slices;
    speeds[i] = columnSpeeds[column];
    sizes[i] = range(layer===1?depth.nearSize:layer===-1?depth.farSize:depth.middleSize);
    phases[i] = random() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aLayer', new THREE.BufferAttribute(layers, 1));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader: `
      attribute float aSize; attribute float aPhase; attribute float aLayer; attribute float aSpeed;
      uniform float uTime; uniform float uPixelRatio; uniform float uFlakeSize;
      uniform vec3 uParticleStyle;
      uniform vec4 uSnowMotion, uSnowBounds;
      uniform vec3 uLayerOpacity;
      uniform vec2 uNearFade;
      uniform vec2 uMaxPixels;
      uniform vec2 uSnowTop;
      varying float vGlint; varying float vDepthAlpha; varying float vNear;
      void main() {
        float tw = 0.4 + 0.6 * sin(uTime * 2.8 + aPhase);
        float glint = pow(max(0.0, sin(uTime * 3.9 + aPhase * 1.8)), 8.0);
        vGlint = clamp(tw * 0.6 + glint * 0.95, 0.25, 1.35);
        vec3 point = position;
        point.x += uSnowMotion.y + cos(aPhase) * uSnowMotion.z + sin(aPhase) * uSnowMotion.w;
        point.x = uSnowBounds.x + mod(point.x-uSnowBounds.x+uSnowBounds.y*0.5,uSnowBounds.y)-uSnowBounds.y*0.5;
        point.y = uSnowBounds.z + mod(point.y-uSnowBounds.z-aSpeed*uSnowMotion.x,uSnowBounds.w);
        point.z += sin(uTime*0.45+aPhase)*(aLayer>0.0?0.85:0.4);
        vec4 mv = modelViewMatrix * vec4(point, 1.0);
        float distance = -mv.z;
        vNear = 1.0-smoothstep(5.0,18.0,distance);
        float layerAlpha = aLayer>0.5 ? uLayerOpacity.z : aLayer< -0.5 ? uLayerOpacity.x : uLayerOpacity.y;
        vDepthAlpha = layerAlpha*smoothstep(uNearFade.x,uNearFade.y,distance);
        vDepthAlpha *= 1.0-smoothstep(uSnowTop.x-uSnowTop.y,uSnowTop.x,point.y);
        vDepthAlpha *= uParticleStyle.y;
        // Perspective creates size change and parallax; positions never follow the camera.
        gl_PointSize = distance>0.0 ? clamp(aSize*uFlakeSize*(0.88+0.18*vGlint)*uPixelRatio*22.0/max(1.0,distance)*uParticleStyle.x,1.2*uParticleStyle.x,mix(uMaxPixels.x,uMaxPixels.y,vNear)*uPixelRatio) : 0.0;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uTint; uniform float uRoundness; uniform float uSoftness;
      uniform vec3 uParticleStyle;
      varying float vGlint; varying float vDepthAlpha; varying float vNear;
      void main() {
        if(vDepthAlpha<0.001) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv); if (d > 0.5) discard;
        // Rounded sky flakes: clear centre and feathered circular edge.
        float core = exp(-d*d*mix(uRoundness,uRoundness*0.7,vNear*uSoftness));
        float soft = exp(-d*d*12.0)*mix(0.14,0.25,vNear*uSoftness);
        float shape = min(1.0,core+soft)*(1.0-smoothstep(0.38,0.5,d));
        vec3 tint = mix(uTint*vec3(0.62,0.8,1.0),uTint,uParticleStyle.z);
        vec3 col = mix(tint, vec3(1.0), (0.65 + vGlint * 0.15)*uParticleStyle.z);
        gl_FragColor = vec4(col, shape * (0.30 + 0.28 * vGlint)*vDepthAlpha);
      }
    `,
    uniforms: {
      uTint: { value: new THREE.Color('#cceaff') }, uTime: { value: 0 },
      uParticleStyle: { value: new THREE.Vector3(1,1,1) },
      uFlakeSize: {value:INTRO_VISUAL.snow.flakeSize}, uRoundness: {value:INTRO_VISUAL.snow.roundness},
      uLayerOpacity: {value:new THREE.Vector3(depth.farOpacity,depth.middleOpacity,depth.nearOpacity)},
      uNearFade: {value:new THREE.Vector2(depth.fadeStart,depth.fadeEnd)},
      uMaxPixels: {value:new THREE.Vector2(depth.maxPixels,depth.nearMaxPixels)}, uSoftness: {value:depth.softness},
      uSnowTop: {value:new THREE.Vector2(snowConfig.maxHeight,snowConfig.topFeather)},
      uSnowMotion: {value:new THREE.Vector4(0,0,0,0)},
      uSnowBounds: {value:new THREE.Vector4(centerX,width,snowConfig.minHeight,heightSpan)},
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    transparent: true, depthWrite: false, blending: THREE.NormalBlending,
  });
  const snowfall = new THREE.Points(geo, mat);
  snowfall.name = 'world-depth-snow';
  snowfall.frustumCulled = false;
  scene.add(snowfall);

  return {
    setViewport(profile, pixelRatio) {
      mat.uniforms.uParticleStyle.value.set(profile.snowSize,profile.snowOpacity,profile.snowWhiteMix);
      mat.uniforms.uMaxPixels.value.set(profile.snowMaxPixels,profile.snowNearMaxPixels);
      mat.uniforms.uPixelRatio.value = pixelRatio;
    },
    update(dt, elapsed) {
      mat.uniforms.uTime.value = elapsed;
      const snow = INTRO_VISUAL.snow;
      const motion = mat.uniforms.uSnowMotion.value;
      motion.x += dt * snow.speed;
      motion.y += dt * snow.wind;
      motion.z += Math.sin(elapsed * 0.9) * dt * snow.sway;
      motion.w += Math.cos(elapsed * 0.9) * dt * snow.sway;
    },
    setTheme(th) { mat.uniforms.uTint.value.set(th.starTint); },
  };
}

// 4. 树上 19 枚微光小照片的精致碎钻镂空相框贴图（告别实心单调白边）
export function createSparkleFrameTexture() {
  const s = 256, c = document.createElement('canvas');
  c.width = s; c.height = s;
  const ctx = c.getContext('2d');
  // 细柔发光细边框
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, s - 28, s - 28);
  ctx.strokeStyle = 'rgba(220,242,255,0.38)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, s - 40, s - 40);

  // 沿四边镶嵌密密麻麻小碎钻点 + 四角迷你星芒
  const drawStar = (x, y, r) => {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, rad = i % 2 === 0 ? r : r * 0.26;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  };
  for (let i = 0; i < 10; i++) {
    const p = 18 + (i / 9) * (s - 36);
    [[p, 14], [p, s - 14], [14, p], [s - 14, p]].forEach(([x, y]) => {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.arc(x, y, (i % 2 === 0 ? 3.2 : 2.1), 0, Math.PI * 2); ctx.fill();
    });
  }
  drawStar(14, 14, 13); drawStar(s - 14, 14, 11); drawStar(14, s - 14, 11); drawStar(s - 14, s - 14, 13);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}
