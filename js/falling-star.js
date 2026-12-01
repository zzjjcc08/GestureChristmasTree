import * as THREE from 'three';
import { FALLING_STAR as cfg, STAR_STYLE, INTRO_CONFIG } from './config.js';
import { starPositionAt } from './intro.js';

// 主星（流星）：白热核心 + 柔光 + 固定的细十字星芒 + 连续光带拖尾 + 少量脱落火花。
// 从入场、下落、落地到螺旋上升都是同一颗星；到树顶后交给树顶星。
// 拖尾不是粒子堆出来的：它沿主星刚走过的轨迹逐点回溯，生成一条始终朝向镜头的渐细光带，
// 所以飞得越快尾巴越长，停下来尾巴自然收拢。全部为本项目自行实现，没有新增依赖。

// 柔光贴图：中心亮、边缘平滑归零，没有任何射线。
export function createGlowTexture(size = 256, falloff = 2.4) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5) / size * 2 - 1, dy = (y + 0.5) / size * 2 - 1;
      const d = Math.min(1, Math.hypot(dx, dy));
      const value = Math.pow(1 - d, falloff) * Math.exp(-d * d * 3.2);
      const i = (y * size + x) * 4;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = 255;
      image.data[i + 3] = Math.round(255 * Math.min(1, value * 1.25));
    }
  }
  ctx.putImageData(image, 0, 0);
  return new THREE.CanvasTexture(canvas);
}

// 星芒贴图：一横一竖两道极细的衍射光（横向略长），外加两道很淡的斜芒。长度固定，不伸缩。
export function createFlareTexture(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  const streak = (along, across, length, thin) => Math.exp(-Math.abs(across) * thin) * Math.pow(Math.max(0, 1 - Math.abs(along) / length), 2.2);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = (x + 0.5) / size * 2 - 1, py = (y + 0.5) / size * 2 - 1;
      const dx = (px + py) * Math.SQRT1_2, dy = (px - py) * Math.SQRT1_2;
      const value = streak(px, py, 1.0, 130) + 0.8 * streak(py, px, 0.72, 130)
        + 0.22 * (streak(dx, dy, 0.42, 150) + streak(dy, dx, 0.42, 150));
      const i = (y * size + x) * 4;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = 255;
      image.data[i + 3] = Math.round(255 * Math.min(1, value));
    }
  }
  ctx.putImageData(image, 0, 0);
  return new THREE.CanvasTexture(canvas);
}

const smooth = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

export function createFallingStar(root, textures = {}) {
  const glowTexture = textures.glow || createGlowTexture();
  const flareTexture = textures.flare || createFlareTexture();
  const group = new THREE.Group();
  root.add(group);
  const sprite = (map, color) => {
    const material = new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const object = new THREE.Sprite(material);
    object.renderOrder = 6;
    group.add(object);
    return object;
  };
  const halo = sprite(glowTexture, STAR_STYLE.halo);
  const glow = sprite(glowTexture, STAR_STYLE.core);
  const flare = sprite(flareTexture, STAR_STYLE.glint);
  const core = sprite(glowTexture, STAR_STYLE.hot);
  // Optical bloom/flare must not be sliced by the terrain depth buffer.
  // The physical core keeps depth testing, so the star can still enter the snow.
  for (const optical of [halo, glow, flare]) optical.material.depthTest = false;

  // ---- 光带拖尾 ----
  const segments = cfg.tailSegments, rows = segments + 1;
  const tailPosition = new Float32Array(rows * 2 * 3), tailCoord = new Float32Array(rows * 2 * 2);
  const index = new Uint16Array(segments * 6);
  for (let i = 0; i < rows; i++) {
    const u = i / segments;
    tailCoord[i * 4] = u; tailCoord[i * 4 + 1] = -1; tailCoord[i * 4 + 2] = u; tailCoord[i * 4 + 3] = 1;
    if (i < segments) {
      const a = i * 2, o = i * 6;
      index[o] = a; index[o + 1] = a + 1; index[o + 2] = a + 2; index[o + 3] = a + 1; index[o + 4] = a + 3; index[o + 5] = a + 2;
    }
  }
  const tailGeometry = new THREE.BufferGeometry();
  tailGeometry.setAttribute('position', new THREE.BufferAttribute(tailPosition, 3));
  tailGeometry.setAttribute('aCoord', new THREE.BufferAttribute(tailCoord, 2));
  tailGeometry.setIndex(new THREE.BufferAttribute(index, 1));
  const tailMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uHot: { value: new THREE.Color(STAR_STYLE.hot) }, uGold: { value: new THREE.Color(STAR_STYLE.core) },
      uEmber: { value: new THREE.Color(STAR_STYLE.ember) }, uOpacity: { value: 0 }, uTime: { value: 0 },
    },
    vertexShader: /* glsl */`
      attribute vec2 aCoord; varying vec2 vCoord;
      void main() { vCoord = aCoord; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uHot, uGold, uEmber; uniform float uOpacity, uTime; varying vec2 vCoord;
      void main() {
        float u = vCoord.x, v = vCoord.y;
        float along = pow(1.0 - u, 1.7);
        float core = exp(-v * v * 26.0);            // 细而亮的芯
        float sheath = exp(-v * v * 4.5);           // 包在外面的柔光
        float edge = 1.0 - smoothstep(0.82, 1.0, abs(v));
        // 沿尾巴缓慢流动的细微明暗，让光带有“在燃烧”的感觉，而不是一条死板的渐变
        float flow = 0.88 + 0.12 * sin(u * 34.0 - uTime * 11.0) * sin(u * 13.0 + uTime * 3.0);
        vec3 color = mix(uEmber, uGold, smoothstep(0.0, 0.55, along));
        color = mix(color, uHot, core * smoothstep(0.25, 0.95, along));
        float alpha = (core * 0.95 * along + sheath * 0.42 * along * along) * edge * flow * uOpacity;
        gl_FragColor = vec4(color * alpha, alpha);
      }
    `,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  });
  const tail = new THREE.Mesh(tailGeometry, tailMaterial);
  tail.frustumCulled = false; tail.renderOrder = 5;
  root.add(tail);

  // ---- 脱落的火花 ----
  const capacity = cfg.sparkCapacity;
  const sparkPosition = new Float32Array(capacity * 3), sparkSize = new Float32Array(capacity), sparkAlpha = new Float32Array(capacity);
  const sparkPhase = Float32Array.from({ length: capacity }, () => Math.random() * Math.PI * 2);
  const velocity = new Float32Array(capacity * 3), age = new Float32Array(capacity).fill(100), lifetime = new Float32Array(capacity).fill(1);
  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute('position', new THREE.BufferAttribute(sparkPosition, 3));
  sparkGeometry.setAttribute('aSize', new THREE.BufferAttribute(sparkSize, 1));
  sparkGeometry.setAttribute('aAlpha', new THREE.BufferAttribute(sparkAlpha, 1));
  sparkGeometry.setAttribute('aPhase', new THREE.BufferAttribute(sparkPhase, 1));
  const sparkMaterial = new THREE.ShaderMaterial({
    uniforms: { uGold: { value: new THREE.Color(STAR_STYLE.particle) }, uGlint: { value: new THREE.Color(STAR_STYLE.glint) },
      uTime: { value: 0 }, uHz: { value: cfg.twinkleHz }, uDpr: { value: Math.min(devicePixelRatio, 2) } },
    vertexShader: /* glsl */`
      attribute float aSize, aAlpha, aPhase; uniform float uTime, uHz, uDpr; varying float vAlpha, vTint;
      void main() {
        float wave = 0.5 + 0.5 * sin(uTime * uHz * 6.283 * (0.65 + 0.35 * sin(aPhase)) + aPhase);
        vAlpha = aAlpha * (0.45 + 0.55 * pow(wave, 6.0));
        vTint = 0.5 + 0.5 * sin(aPhase * 3.7);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aAlpha > 0.001 ? clamp(aSize * uDpr * 22.0 / max(1.0, -mv.z), 1.0, 7.0) : 0.0;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uGold, uGlint; varying float vAlpha, vTint;
      void main() {
        vec2 p = gl_PointCoord * 2.0 - 1.0; float d = dot(p, p);
        if (d > 1.0 || vAlpha < 0.002) discard;
        gl_FragColor = vec4(mix(uGold, uGlint, vTint), exp(-d * 6.0) * vAlpha);
      }
    `,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const sparks = new THREE.Points(sparkGeometry, sparkMaterial);
  sparks.frustumCulled = false; sparks.renderOrder = 4;
  root.add(sparks);

  let cursor = 0, budget = 0, previous = null, previousTime = -1;
  const eye = new THREE.Vector3(), point = new THREE.Vector3(), next = new THREE.Vector3();
  const tangent = new THREE.Vector3(), side = new THREE.Vector3(), toEye = new THREE.Vector3();
  const samples = new Float32Array(rows * 3);

  function reset() {
    age.fill(100); sparkAlpha.fill(0); cursor = 0; budget = 0; previous = null; previousTime = -1;
    group.visible = tail.visible = sparks.visible = false;
    sparkGeometry.attributes.aAlpha.needsUpdate = true;
  }
  reset();

  function update(frame, dt, camera) {
    const t = frame.time, b = frame.boundaries;
    if (t < previousTime) reset();
    previousTime = t;
    // 入场瞬间在画外点亮；到树顶后 0.85 秒内交给树顶星。
    const fade = frame.starReveal * (1 - smooth((t - b.crowned) / 0.85));
    const alive = fade > 0.002 && t >= INTRO_CONFIG.entry.start;
    group.visible = tail.visible = alive;
    sparks.visible = t >= INTRO_CONFIG.entry.start && t < b.crowned + cfg.sparkLife * 1.6;
    if (!sparks.visible) return;

    const [x, y, z] = frame.starPosition;
    const travel = previous && dt > 0 ? [(x - previous[0]) / dt, (y - previous[1]) / dt, (z - previous[2]) / dt] : [0, 0, 0];
    const speed = Math.hypot(travel[0], travel[1], travel[2]);

    if (alive) {
      // 头部：亮度有很轻的呼吸，尺寸恒定；落地静止时略收，飞行时略放。
      const breathe = 1 + cfg.breathe * Math.sin(t * 5.1) * Math.sin(t * 3.3);
      const energy = 0.82 + 0.18 * Math.min(1, speed / 9);
      group.position.set(x, y, z);
      const s = cfg.headSize;
      const rise = smooth((t - b.rise) / cfg.riseLight.transition);
      const light = key => 1 + (cfg.riseLight[key] - 1) * rise;
      halo.scale.setScalar(cfg.haloSize * s); halo.material.opacity = cfg.haloOpacity * fade * breathe * light('halo');
      glow.scale.setScalar(cfg.glowSize * s); glow.material.opacity = cfg.glowOpacity * fade * breathe * energy * light('glow');
      core.scale.setScalar(cfg.coreSize * s); core.material.opacity = fade * light('core');
      flare.scale.set(cfg.flareSize * s, cfg.flareSize * s, 1);
      flare.material.opacity = cfg.flareOpacity * fade * (0.9 + 0.1 * Math.sin(t * 7.3) * Math.sin(t * 4.1)) * light('flare');

      // 光带：沿轨迹回溯 tailDuration 秒，靠近头部采样更密。
      root.worldToLocal(eye.copy(camera.position));
      for (let i = 0; i < rows; i++) {
        const back = cfg.tailDuration * Math.pow(i / segments, 1.35);
        const p = i === 0 ? frame.starPosition : starPositionAt(Math.max(INTRO_CONFIG.entry.start, t - back), INTRO_CONFIG, b);
        samples[i * 3] = p[0]; samples[i * 3 + 1] = p[1]; samples[i * 3 + 2] = p[2];
      }
      let length = 0;
      for (let i = 0; i < rows; i++) {
        point.fromArray(samples, i * 3);
        const a = Math.max(0, i - 1), c = Math.min(segments, i + 1);
        tangent.set(samples[a * 3] - samples[c * 3], samples[a * 3 + 1] - samples[c * 3 + 1], samples[a * 3 + 2] - samples[c * 3 + 2]);
        if (i > 0) length += next.fromArray(samples, (i - 1) * 3).distanceTo(point);
        toEye.subVectors(eye, point);
        side.crossVectors(tangent, toEye);
        const sideLength = side.length();
        if (sideLength > 1e-6) side.multiplyScalar(1 / sideLength); else side.set(0, 0, 0);
        const u = i / segments;
        // 头部圆润收口，随后最宽，再向尾端渐细成一线
        const width = cfg.tailWidth * s * (0.35 + 0.65 * smooth(u / 0.06)) * Math.pow(1 - u, 0.85);
        const o = i * 6;
        tailPosition[o] = point.x - side.x * width; tailPosition[o + 1] = point.y - side.y * width; tailPosition[o + 2] = point.z - side.z * width;
        tailPosition[o + 3] = point.x + side.x * width; tailPosition[o + 4] = point.y + side.y * width; tailPosition[o + 5] = point.z + side.z * width;
      }
      tailGeometry.attributes.position.needsUpdate = true;
      // 尾巴太短（落地停留、刚起步）时淡出，避免头部后面糊成一团
      tailMaterial.uniforms.uOpacity.value = cfg.tailOpacity * fade * smooth((length - 0.25) / 1.2) * light('tail');
      tailMaterial.uniforms.uTime.value = t;
    }

    // 火花：从头部后方脱落，带一点向后的初速度并向外飘散，逐渐熄灭。
    if (alive && dt > 0 && speed > 0.4) {
      budget += dt * cfg.sparkRate * Math.min(1.5, 0.35 + speed / 12);
      const count = Math.floor(budget); budget -= count;
      const from = previous || [x, y, z];
      for (let k = 0; k < count; k++) {
        const slot = cursor++ % capacity, f = (k + Math.random()) / count, o = slot * 3;
        const wide = Math.random() < cfg.sparkWideShare, spread = wide ? cfg.sparkSpread * 3 : cfg.sparkSpread;
        for (let axis = 0; axis < 3; axis++) {
          const now = axis === 0 ? x : axis === 1 ? y : z;
          sparkPosition[o + axis] = from[axis] + (now - from[axis]) * f + (Math.random() - 0.5) * spread * 0.5;
          velocity[o + axis] = (Math.random() - 0.5) * spread * 2.2 + travel[axis] * cfg.sparkDrag * (0.2 + Math.random() * 0.8);
        }
        age[slot] = dt * (1 - f); lifetime[slot] = cfg.sparkLife * (0.45 + Math.random() * 0.8);
        sparkSize[slot] = cfg.sparkSize * (wide ? 1.4 + Math.random() * 2.2 : 0.8 + Math.random() * 1.8);
      }
    }
    for (let slot = 0; slot < capacity; slot++) {
      age[slot] += dt;
      const remaining = Math.max(0, 1 - age[slot] / lifetime[slot]);
      sparkAlpha[slot] = remaining * remaining;
      if (remaining <= 0) continue;
      const o = slot * 3, damp = Math.exp(-dt * 1.6);
      velocity[o + 1] -= dt * cfg.sparkGravity;
      for (let axis = 0; axis < 3; axis++) { velocity[o + axis] *= damp; sparkPosition[o + axis] += velocity[o + axis] * dt; }
    }
    sparkMaterial.uniforms.uTime.value = t;
    sparkGeometry.attributes.position.needsUpdate = true;
    sparkGeometry.attributes.aSize.needsUpdate = true;
    sparkGeometry.attributes.aAlpha.needsUpdate = true;
    previous = [x, y, z];
  }

  return { reset, update, textures: { glow: glowTexture, flare: flareTexture } };
}
