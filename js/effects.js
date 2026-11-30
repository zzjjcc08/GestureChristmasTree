// 星钻圣诞树 · 领航星碎钻火花、天降钻石银河雨、地起极光星潮升空、超大三层冰蓝碎钻烟花与许愿星
import * as THREE from 'three';
import { TREE_BASE_Y, TREE_HEIGHT, TREE_BASE_R, THEMES, INTRO_VISUAL, STAR_STYLE, TREE_STYLE } from './config.js';

const GEM_SPARK_VERT = `
  attribute float aLife;
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vLife;
  varying float vTwinkle;
  void main() {
    vColor = color;
    vLife = clamp(aLife, 0.0, 1.0);
    vTwinkle = 0.5 + 0.5 * sin(uTime * 9.0 + aPhase);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float pop = sin(min(1.0, vLife * 1.45) * 1.5707);
    gl_PointSize = vLife > 0.01 ? clamp(aSize * (0.68 + 0.56 * vTwinkle) * pop * uPixelRatio * (26.0 / max(1.0, -mv.z)), 1.3, 18.0) : 0.0;
    gl_Position = projectionMatrix * mv;
  }
`;

const GEM_SPARK_FRAG = `
  varying vec3 vColor;
  varying float vLife;
  varying float vTwinkle;
  void main() {
    if (vLife < 0.01) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = exp(-d * d * 40.0);
    float cH = exp(-abs(uv.y) * 42.0) * exp(-abs(uv.x) * 6.4);
    float cV = exp(-abs(uv.x) * 42.0) * exp(-abs(uv.y) * 6.4);
    float shape = clamp(core + (cH + cV) * (0.58 + 0.52 * vTwinkle), 0.0, 1.0);
    vec3 col = mix(vColor, vec3(1.0), clamp(core * 0.55 + vTwinkle * 0.22, 0.0, 0.92));
    gl_FragColor = vec4(col, shape * pow(vLife, 0.72));
  }
`;

// 四套主题通用的冰白浅蓝高定三层碎钻烟花色盘（丰满绚丽、层次分明）
const RAINBOW_FIREWORKS = [
  {
    outer: ['#ffffff', '#edf8ff', '#cdeaff', '#f7fcff', '#b9dfff', '#ffffff'],
    mid: ['#edf8ff', '#cdeaff', '#f7fcff', '#b9dfff'],
    core: ['#ffffff', '#ffffff', '#edf8ff'],
  },
  {
    outer: ['#b9dfff', '#ffffff', '#cdeaff', '#f7fcff', '#b9dfff'],
    mid: ['#cdeaff', '#ffffff', '#edf8ff', '#cdeaff'],
    core: ['#ffffff', '#f7fcff', '#b9dfff'],
  },
  {
    outer: ['#ffffff', '#edf8ff', '#cdeaff', '#f7fcff', '#b9dfff', '#ffffff'],
    mid: ['#edf8ff', '#cdeaff', '#f7fcff', '#b9dfff'],
    core: ['#ffffff', '#ffffff', '#edf8ff'],
  },
];

// 右滑「地起极光星潮升空」梦幻极光流光色盘
const AURORA_COLORS = ['#cdeaff', '#f7fcff', '#b9dfff', '#ffffff', '#edf8ff', '#ffffff'];

function createSparkPool(parent, maxCount, dpr, twinkleHz = null) {
  const pos = new Float32Array(maxCount * 3);
  const vel = new Float32Array(maxCount * 3);
  const col = new Float32Array(maxCount * 3);
  const life = new Float32Array(maxCount);
  const maxLife = new Float32Array(maxCount);
  const size = new Float32Array(maxCount);
  const phase = Float32Array.from({ length: maxCount }, () => Math.random() * Math.PI * 2);
  let cursor = 0;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aLife', new THREE.BufferAttribute(life, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader: twinkleHz === null ? GEM_SPARK_VERT : GEM_SPARK_VERT.replace('uTime * 9.0', `uTime * ${(twinkleHz * Math.PI * 2).toFixed(5)}`), fragmentShader: GEM_SPARK_FRAG,
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: dpr } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
  });
  const sparkPoints = new THREE.Points(geo, mat);
  // Recycled particles travel beyond their initial (empty) bounding sphere.
  sparkPoints.frustumCulled = false;
  parent.add(sparkPoints);

  const tmpC = new THREE.Color();
  function spawnOne(x, y, z, vx, vy, vz, hex, sz, dur) {
    const idx = cursor;
    cursor = (cursor + 1) % maxCount;
    const i3 = idx * 3;
    pos[i3] = x; pos[i3 + 1] = y; pos[i3 + 2] = z;
    vel[i3] = vx; vel[i3 + 1] = vy; vel[i3 + 2] = vz;
    tmpC.set(hex);
    col[i3] = tmpC.r; col[i3 + 1] = tmpC.g; col[i3 + 2] = tmpC.b;
    size[idx] = sz; maxLife[idx] = dur; life[idx] = 1.0;
  }

  function step(dt, elapsed, gravity, drag) {
    mat.uniforms.uTime.value = elapsed;
    let active = false;
    for (let i = 0; i < maxCount; i++) {
      if (life[i] <= 0) continue;
      active = true;
      life[i] -= dt / (maxLife[i] || 1);
      if (life[i] < 0) life[i] = 0;
      const i3 = i * 3;
      vel[i3] *= drag;
      vel[i3 + 1] = vel[i3 + 1] * drag - dt * gravity;
      vel[i3 + 2] *= drag;
      pos[i3] += vel[i3] * dt;
      pos[i3 + 1] += vel[i3 + 1] * dt;
      pos[i3 + 2] += vel[i3 + 2] * dt;
    }
    if (active) {
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
      geo.attributes.aLife.needsUpdate = true;
      geo.attributes.aSize.needsUpdate = true;
    }
  }

  function clear() { life.fill(0); geo.attributes.aLife.needsUpdate = true; }
  return { spawnOne, step, clear };
}

export function createStarEffects(root, scene, starTex) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let activeThemeKey = 'silver';

  // 1. 领航星主体 + 碎钻炸裂火花池
  const leadSpriteMat = new THREE.SpriteMaterial({
    map: starTex, color: STAR_STYLE.core, transparent: true, opacity: 1,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const leadSprite = new THREE.Sprite(leadSpriteMat);
  leadSprite.scale.set(2.4, 2.4, 1);
  root.add(leadSprite);

  const leadPool = createSparkPool(root, 2200, dpr, INTRO_VISUAL.trail.twinkleHz);
  const haloMat = leadSpriteMat.clone();
  haloMat.color.set(STAR_STYLE.halo);
  const halo = new THREE.Sprite(haloMat);
  root.add(halo);
  const satelliteCount = INTRO_VISUAL.star.satellites;
  const satellitePositions = new Float32Array(satelliteCount * 3);
  const satelliteGeo = new THREE.BufferGeometry();
  satelliteGeo.setAttribute('position', new THREE.BufferAttribute(satellitePositions, 3));
  const satellites = new THREE.Points(satelliteGeo, new THREE.PointsMaterial({
    color: STAR_STYLE.glint, size: 0.055, map: starTex, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  root.add(satellites);
  let previousLead = null, trailBudget = 0;

  function emitSparkBurst(x, y, z, count, speedMul = 1.0, upward = 0.0, lifeScale = 1) {
    const palette = THEMES[activeThemeKey].treeColors;
    for (let k = 0; k < count; k++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
      const sp = (0.45 + Math.random() * 1.85) * speedMul;
      leadPool.spawnOne(
        x + (Math.random() - 0.5) * 0.14, y + (Math.random() - 0.5) * 0.14, z + (Math.random() - 0.5) * 0.14,
        Math.sin(v) * Math.cos(u) * sp, Math.cos(v) * sp * 0.85 + upward, Math.sin(v) * Math.sin(u) * sp,
        palette[Math.floor(Math.random() * palette.length)], 2.4 + Math.random() * 4.8, (0.65 + Math.random() * 0.9) * lifeScale
      );
    }
  }

  function resetTrail() { leadPool.clear(); leadSprite.visible = halo.visible = satellites.visible = false; previousLead = null; trailBudget = 0; }

  function updateLeadStar(p, visible, fadeOut, emitNow, position = null, trailLifeScale = 1, time = 0, dt = 0) {
    // 头部外观统一由 falling-star.js 绘制；这里只负责沿途撒下的星尘。
    leadSprite.visible = halo.visible = satellites.visible = false;
    if (!visible) return;
    const h = Math.max(0, Math.min(1, p));
    const y = TREE_BASE_Y + h * (TREE_HEIGHT + 0.52);
    const r = Math.max(0, (1 - h) * (TREE_BASE_R * TREE_STYLE.spiralRadius));
    const angle = h * Math.PI * 2 * 5.5;
    const x = position ? position[0] : Math.cos(angle) * r;
    const z = position ? position[2] : Math.sin(angle) * r;
    const starY = position ? position[1] : y;
    leadSprite.position.set(x, starY, z);
    const cfg = INTRO_VISUAL.star, trail = INTRO_VISUAL.trail;
    const pulse = 1 + cfg.pulseAmount * Math.sin(time * Math.PI * 2 * cfg.pulseHz);
    const shimmer = 0.88 + 0.12 * Math.sin(time * 17.3) * Math.sin(time * 11.7);
    leadSpriteMat.opacity = fadeOut * shimmer;
    leadSpriteMat.rotation = time * cfg.rotation + Math.sin(time * 1.7) * 0.12;
    leadSprite.scale.setScalar(cfg.size * pulse);
    halo.position.copy(leadSprite.position);
    halo.scale.setScalar(cfg.size * (2.1 + 0.12 * Math.sin(time * 2.3)));
    haloMat.opacity = cfg.halo * fadeOut * (0.8 + 0.2 * Math.sin(time * 3.1));
    haloMat.rotation = -time * 0.13;
    satellites.position.copy(leadSprite.position);
    satellites.material.opacity = fadeOut;
    for (let i = 0; i < satelliteCount; i++) {
      const a = i * 2.39996 + time * (0.65 + (i % 5) * 0.09);
      const r = (0.2 + (i % 13) / 13 * 0.55) * (0.85 + 0.15 * Math.sin(time * 4 + i));
      satellitePositions[i * 3] = Math.cos(a) * r;
      satellitePositions[i * 3 + 1] = Math.sin(a * 1.3) * r * 0.7;
      satellitePositions[i * 3 + 2] = Math.sin(a) * r;
    }
    satelliteGeo.attributes.position.needsUpdate = true;
    if (emitNow && dt > 0) {
      trailBudget += dt * trail.rate;
      const count = Math.floor(trailBudget); trailBudget -= count;
      const prev = previousLead || [x, starY, z];
      for (let i = 0; i < count; i++) {
        const f = (i + Math.random()) / Math.max(1, count);
        const spread = trail.spread;
        const scatter = Math.random() < 0.2 ? 0.5 : 0.10;
        leadPool.spawnOne(prev[0] + (x-prev[0])*f + (Math.random()-0.5)*scatter,
          prev[1]+(starY-prev[1])*f + (Math.random()-0.5)*scatter,
          prev[2]+(z-prev[2])*f + (Math.random()-0.5)*scatter,
          (Math.random()-0.65)*spread, 0.1+Math.random()*spread, (Math.random()-0.5)*spread,
          i % 4 ? STAR_STYLE.glint : STAR_STYLE.particle, 1.7+Math.random()*4.2,
          trail.life * (0.45+Math.random()*0.75) * trailLifeScale);
      }
    }
    previousLead = [x, starY, z];
  }

  // 2. 单指左滑：天降「碎钻银河流星雨」（星沙长尾）
  const METEOR_COUNT = 26;
  const meteors = Array.from({ length: METEOR_COUNT }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, active: false, wait: 0 }));
  const rainPool = createSparkPool(scene, 3600, dpr);
  let rainRemaining = 0;

  function respawnMeteor(m, staggered = false) {
    m.x = -8 + Math.random() * 34; m.y = 14 + Math.random() * 14; m.z = -14 + Math.random() * 22;
    const sp = 0.72 + Math.random() * 0.55;
    m.vx = -6.2 * sp; m.vy = -8.6 * sp;
    m.wait = staggered ? Math.random() * 2.4 : Math.random() * 0.5;
    m.active = true;
  }
  function triggerDiamondRain(duration = 8.0) {
    rainRemaining = Math.max(rainRemaining, duration);
    meteors.forEach((m) => { if (!m.active) respawnMeteor(m, true); });
  }

  // 3. 单指右滑：地起「极光星潮升空」（24 股璀璨极光碎钻螺旋扶摇直上夜空，与左滑天地对偶！）
  const STREAM_COUNT = 24;
  const streams = Array.from({ length: STREAM_COUNT }, () => ({
    angle: 0, radius: 7, y: TREE_BASE_Y, vy: 5.5, omega: 0.9, colorIdx: 0, active: false, wait: 0,
  }));
  let auroraRemaining = 0;

  function respawnStream(st, staggered = false) {
    st.angle = Math.random() * Math.PI * 2;
    st.radius = 4.6 + Math.random() * 10.5;
    st.y = TREE_BASE_Y - 0.1;
    st.vy = 4.6 + Math.random() * 3.8;
    st.omega = (0.7 + Math.random() * 0.85) * (Math.random() < 0.5 ? 1 : -1);
    st.colorIdx = Math.floor(Math.random() * AURORA_COLORS.length);
    st.wait = staggered ? Math.random() * 2.0 : Math.random() * 0.45;
    st.active = true;
  }
  function triggerAuroraRise(duration = 7.5) {
    auroraRemaining = Math.max(auroraRemaining, duration);
    streams.forEach((st) => { if (!st.active) respawnStream(st, true); });
  }

  // 4. 超大丰满层层叠叠「冰白浅蓝三层高定碎钻牡丹烟花」（520 颗/朵，画面左右高空盛大绽放，4 主题通用）
  const fwPool = createSparkPool(scene, 7200, dpr);
  let fwSideToggle = -1;

  function spawnFirework(customOrigin) {
    let o = customOrigin;
    if (!o) {
      fwSideToggle = -fwSideToggle;
      const sideX = fwSideToggle * (10.2 + Math.random() * 6.2);
      o = new THREE.Vector3(sideX, 4.6 + Math.random() * 7.0, -4.5 + Math.random() * 5.5);
    }
    const pal = RAINBOW_FIREWORKS[Math.floor(Math.random() * RAINBOW_FIREWORKS.length)];

    // 第一层：超大丰满冰蓝外牡丹花冠（240 颗，高初速大半径 + 漫长绚丽拖坠）
    for (let i = 0; i < 240; i++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
      const sp = 6.6 + Math.random() * 4.2;
      const col = pal.outer[Math.floor((u / (Math.PI * 2)) * pal.outer.length) % pal.outer.length];
      fwPool.spawnOne(
        o.x, o.y, o.z,
        Math.sin(v) * Math.cos(u) * sp, Math.cos(v) * sp + 1.4, Math.sin(v) * Math.sin(u) * sp,
        col, 4.4 + Math.random() * 5.4, 2.05 + Math.random() * 1.05
      );
    }
    // 第二层：饱满撞色中花冠（170 颗，层层叠叠立体层次）
    for (let i = 0; i < 170; i++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
      const sp = 3.8 + Math.random() * 2.8;
      fwPool.spawnOne(
        o.x, o.y, o.z,
        Math.sin(v) * Math.cos(u) * sp, Math.cos(v) * sp + 0.9, Math.sin(v) * Math.sin(u) * sp,
        pal.mid[i % pal.mid.length], 3.8 + Math.random() * 4.4, 1.65 + Math.random() * 0.85
      );
    }
    // 第三层：密镶璀璨星钻花心 + 细碎流苏星花（110 颗）
    for (let i = 0; i < 110; i++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
      const sp = 1.4 + Math.random() * 2.2;
      fwPool.spawnOne(
        o.x, o.y, o.z,
        Math.sin(v) * Math.cos(u) * sp, Math.cos(v) * sp + 0.5, Math.sin(v) * Math.sin(u) * sp,
        pal.core[i % pal.core.length], 3.2 + Math.random() * 4.2, 1.35 + Math.random() * 0.8
      );
    }
  }

  // 5. 许愿流星
  const wishMeteors = [];
  function launchWishStar(themeKey) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: starTex, color: THEMES[themeKey].starTint, transparent: true,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    sp.scale.set(1.5, 1.5, 1);
    root.add(sp);
    wishMeteors.push({ mesh: sp, t: 0 });
  }

  function updateTransients(dt, elapsed) {
    leadPool.step(dt, elapsed, 1.45, 0.975);
    rainPool.step(dt, elapsed, 0.55, 0.968);
    fwPool.step(dt, elapsed, 2.45, 0.962);

    // 推动天降碎钻银河流星雨
    if (rainRemaining > 0) rainRemaining = Math.max(0, rainRemaining - dt);
    const rainColors = THEMES[activeThemeKey].treeColors;
    for (let i = 0; i < METEOR_COUNT; i++) {
      const m = meteors[i];
      if (!m.active) continue;
      if (m.wait > 0) { m.wait -= dt; continue; }
      const px = m.x, py = m.y, pz = m.z;
      m.x += m.vx * dt; m.y += m.vy * dt;
      rainPool.spawnOne(m.x, m.y, m.z, m.vx * 0.08, m.vy * 0.08, 0, '#ffffff', 7.6, 0.16);
      for (let s = 0; s < 4; s++) {
        const f = s / 4;
        rainPool.spawnOne(
          px + (m.x - px) * f + (Math.random() - 0.5) * 0.14,
          py + (m.y - py) * f + (Math.random() - 0.5) * 0.14,
          pz + (Math.random() - 0.5) * 0.14,
          (Math.random() - 0.5) * 0.9, 0.25 + Math.random() * 0.5, (Math.random() - 0.5) * 0.9,
          rainColors[Math.floor(Math.random() * rainColors.length)], 1.7 + Math.random() * 3.1, 0.7 + Math.random() * 0.85
        );
      }
      if (m.y <= TREE_BASE_Y) {
        if (Math.hypot(m.x, m.z) < 23) {
          for (let k = 0; k < 8; k++) {
            const ang = Math.random() * Math.PI * 2, spd = 0.6 + Math.random() * 1.4;
            rainPool.spawnOne(m.x, TREE_BASE_Y + 0.08, m.z, Math.cos(ang) * spd, 1.0 + Math.random() * 1.5, Math.sin(ang) * spd, rainColors[k % rainColors.length], 2.0 + Math.random() * 2.8, 0.55 + Math.random() * 0.5);
          }
        }
        if (rainRemaining > 0) respawnMeteor(m, false);
        else m.active = false;
      }
    }

    // 推动地起极光星潮升空（由银河底螺旋飞舞扶摇直上夜空）
    if (auroraRemaining > 0) auroraRemaining = Math.max(0, auroraRemaining - dt);
    for (let i = 0; i < STREAM_COUNT; i++) {
      const st = streams[i];
      if (!st.active) continue;
      if (st.wait > 0) { st.wait -= dt; continue; }
      st.angle += st.omega * dt;
      st.y += st.vy * dt;
      st.radius += dt * 0.35;
      const sx = Math.cos(st.angle) * st.radius;
      const sz = Math.sin(st.angle) * st.radius;
      const col = AURORA_COLORS[(st.colorIdx + Math.floor(elapsed * 2)) % AURORA_COLORS.length];
      rainPool.spawnOne(sx, st.y, sz, 0, 1.1, 0, '#ffffff', 6.8, 0.22);
      for (let s = 0; s < 4; s++) {
        rainPool.spawnOne(
          sx + (Math.random() - 0.5) * 0.38, st.y + (Math.random() - 0.5) * 0.3, sz + (Math.random() - 0.5) * 0.38,
          (Math.random() - 0.5) * 1.1, 1.2 + Math.random() * 1.4, (Math.random() - 0.5) * 1.1,
          col, 2.2 + Math.random() * 3.8, 0.9 + Math.random() * 0.95
        );
      }
      if (st.y > 16.5) {
        if (auroraRemaining > 0) respawnStream(st, false);
        else st.active = false;
      }
    }

    // 推动许愿流星
    for (let i = wishMeteors.length - 1; i >= 0; i--) {
      const w = wishMeteors[i];
      w.t += dt * 0.48;
      const rad = (1 - w.t) * (TREE_BASE_R * 1.25), ang = w.t * Math.PI * 2 * 3.5;
      const wx = Math.cos(ang) * rad, wy = TREE_BASE_Y + w.t * (TREE_HEIGHT + 0.55), wz = Math.sin(ang) * rad;
      w.mesh.position.set(wx, wy, wz);
      if (Math.random() < 0.65) emitSparkBurst(wx, wy, wz, 3, 0.65, 0.15);
      if (w.t >= 1) {
        emitSparkBurst(0, TREE_BASE_Y + TREE_HEIGHT + 0.52, 0, 95, 1.65, 0.35);
        spawnFirework();
        setTimeout(() => spawnFirework(), 260);
        root.remove(w.mesh); w.mesh.material.dispose(); wishMeteors.splice(i, 1);
      }
    }
  }

  function resetIntroEffects() {
    resetTrail(); rainPool.clear(); fwPool.clear();
    rainRemaining = 0; auroraRemaining = 0;
    meteors.forEach((m) => { m.active = false; });
    streams.forEach((st) => { st.active = false; });
  }

  function setEffectTheme(key, th) {
    activeThemeKey = key;
    leadSpriteMat.color.set(STAR_STYLE.core);
  }

  return {
    resetTrail, resetIntroEffects, updateLeadStar, emitSparkBurst,
    triggerDiamondRain, triggerAuroraRise, spawnFirework, launchWishStar,
    updateTransients, setEffectTheme,
  };
}
