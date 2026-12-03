// 星钻圣诞树 · 慢节奏星海绽开 + 外圈薄纱 + 碎钻北极星 + 360° 照片定位主引擎
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import {
  THEMES, VISUAL_CONFIG, INTRO_VISUAL, INTRO_CONFIG, TREE_STYLE, TREE_BASE_Y, TREE_HEIGHT, TREE_BASE_R,
  buildTreeSandPositions, buildGalaxySea, ORBIT_CAMERA, GROUND_SNOW, WINTER_LANDSCAPE, RING_STYLE, TREE_ORNAMENTS, NEBULA_STYLE, SHAPE_TRANSITION, GALAXY_STYLE, SHAPE_RIBBON,
} from './config.js';
import {
  TREE_SAND_VERT, TREE_SAND_FRAG, SEA_VERT, SEA_FRAG,
  createNeedleStarTexture,
} from './shaders.js';
import {
  createGossamerVeil, createDiamondPolaris, createFallingDiamonds,
} from './veil.js';
import { createStarEffects } from './effects.js';
import { sampleIntro, introBoundaries } from './intro.js';
import { createIntroCamera } from './intro-camera.js';
import { createIntroSnow } from './intro-snow.js';
import { createFallingStar } from './falling-star.js';
import { createRiseTrail } from './rise-trail.js';
import { createAurora } from './aurora.js';
import { createWinterLandscape, heightAt } from './winter-landscape.js';
import { createFoliage } from './foliage.js';
import { createTreeOrnaments } from './tree-ornaments.js';
import { pickBranch, foliagePoint } from './tree-form.js';
import { RING_GLSL } from './ring-motion.js';
import { SHAPE_UNIFORMS, buildGalaxyTargets, buildNebulaTargets } from './shape-motion.js';
import { createShapeRibbon } from './shape-ribbon.js';
import { createGreetingTitle } from './greeting-title.js';
import { viewportVisuals } from './viewport.js';

const TREE_COUNT = 36000;
const SEA_COUNT = 38000;
const PHOTO_SIZES = [0.64, 0.38, 0.54, 0.42, 0.60, 0.36, 0.48, 0.58, 0.40, 0.46];

// All intro timing is configured in config.js and sampled by intro.js.
const LEAD_END = introBoundaries().crowned;

export function createStarlightScene(container, onPhotoClick, { introClock = null } = {}) {
  let viewport = viewportVisuals();
  const greetingTitle = createGreetingTitle();
  const scene = new THREE.Scene();
  // The sky dome owns both the background gradient and the aurora.
  scene.background = new THREE.Color(THEMES.silver.sceneBg);
  scene.fog = new THREE.FogExp2('#040b1e', 0.011);
  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 220);
  camera.layers.enable(1); // Matte snow substrate and its isolated fill light.
  camera.position.fromArray(INTRO_CONFIG.cameraFinalPosition);
  camera.lookAt(...INTRO_CONFIG.cameraFinalTarget);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = VISUAL_CONFIG.exposure;
  container.appendChild(renderer.domElement);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), VISUAL_CONFIG.bloom.strength, VISUAL_CONFIG.bloom.radius, VISUAL_CONFIG.bloom.threshold);
  composer.addPass(bloomPass);

  const root = new THREE.Group();
  scene.add(root);

  const starTex = createNeedleStarTexture();
  const effects = createStarEffects(root, scene, starTex);
  const fallingStar = createFallingStar(root);
  const veil = createGossamerVeil(root);
  const polaris = createDiamondPolaris(root, starTex, fallingStar.textures);
  const diamondSnow = createFallingDiamonds(scene);
  const introSnow = createIntroSnow(scene);
  const aurora = createAurora(scene);
  createWinterLandscape(scene);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  // 1. 脚下浩瀚螺旋银河涟漪星海（38000 颗细沙，慢慢旋转绽开）
  const seaData = buildGalaxySea(SEA_COUNT);
  const seaGeo = new THREE.BufferGeometry();
  seaGeo.setAttribute('position', new THREE.BufferAttribute(seaData.positions, 3));
  seaGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SEA_COUNT * 3), 3));
  seaGeo.setAttribute('aRadius', new THREE.BufferAttribute(seaData.radii, 1));
  seaGeo.setAttribute('aCrest', new THREE.BufferAttribute(seaData.crestWeights, 1));
  seaGeo.setAttribute('aPhase', new THREE.BufferAttribute(seaData.phases, 1));
  const seaMat = new THREE.ShaderMaterial({
    vertexShader: SEA_VERT, fragmentShader: SEA_FRAG,
    uniforms: {
      uTime: { value: 0 }, uPixelRatio: { value: dpr },
      uSeaReveal: { value: 0 }, uPulseR: { value: 0 },
      uSeaAlpha: { value: VISUAL_CONFIG.seaAlpha },
      uSnowSurface: { value: new THREE.Vector4(TREE_BASE_Y - WINTER_LANDSCAPE.groundDrop + GROUND_SNOW.thickness,
        WINTER_LANDSCAPE.hillHeight, VISUAL_CONFIG.seaSurfaceClearance, TREE_BASE_Y - 0.18) },
      uTerrainRange: { value: new THREE.Vector2(WINTER_LANDSCAPE.clearingRadius, WINTER_LANDSCAPE.forestInnerRadius) },
    },
    transparent: true, depthWrite: false, blending: THREE.NormalBlending, vertexColors: true,
  });
  const seaPoints = new THREE.Points(seaGeo, seaMat);
  scene.add(seaPoints);

  // 2. 枝叶树身：针叶线段、微粒和小灯（先画，碎钻叠在其上）
  const foliage = createFoliage(root);
  const ornaments = createTreeOrnaments(root, foliage.form);
  foliage.group.children.forEach((child) => { child.renderOrder = -1; });
  let foliagePresence = 1;
  const foliageSample = new Float32Array(5);
  const sampleFoliage = (s) => foliagePoint(pickBranch(foliage.form, Math.random), s, Math.random, foliageSample);

  // 3. 36000 颗碎钻：成树时是枝梢霜晶和螺旋光带，也负责星环/银河/星云等形态
  const shapes = buildTreeSandPositions(TREE_COUNT, sampleFoliage);
  const curPos = new Float32Array(shapes.tree);
  const treeGeo = new THREE.BufferGeometry();
  treeGeo.setAttribute('position', new THREE.BufferAttribute(curPos, 3));
  treeGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(TREE_COUNT * 3), 3));
  const treeSizes = Float32Array.from({ length: TREE_COUNT }, (_, i) =>
    shapes.isAccent[i] > 0.7 ? (4.6 + Math.random() * 4.2) : (1.55 + Math.random() * 1.95)
  );
  const treePhases = Float32Array.from({ length: TREE_COUNT }, () => Math.random() * Math.PI * 2);
  treeGeo.setAttribute('aSize', new THREE.BufferAttribute(treeSizes, 1));
  treeGeo.setAttribute('aPhase', new THREE.BufferAttribute(treePhases, 1));
  treeGeo.setAttribute('aScatter', new THREE.BufferAttribute(buildNebulaTargets(shapes.tree, {seed:20261212}), 3));
  treeGeo.setAttribute('aBirth', new THREE.BufferAttribute(shapes.births, 1));
  treeGeo.setAttribute('aHeight', new THREE.BufferAttribute(shapes.heights, 1));
  treeGeo.setAttribute('aAccent', new THREE.BufferAttribute(shapes.isAccent, 1));
  treeGeo.setAttribute('aRing', new THREE.BufferAttribute(shapes.ring, 3));
  treeGeo.setAttribute('aGalaxy', new THREE.BufferAttribute(buildGalaxyTargets(shapes.tree), 3));

  const treeMat = new THREE.ShaderMaterial({
    vertexShader: TREE_SAND_VERT, fragmentShader: TREE_SAND_FRAG,
    uniforms: { ...SHAPE_UNIFORMS, uTime: { value: 0 }, uPixelRatio: { value: dpr }, uParticleStyle: { value: new THREE.Vector3(1,1,1) }, uRingCore: { value: new THREE.Color() }, uHighlight: { value: new THREE.Color() }, uGrow: { value: 0 }, uSweep: { value: 0 }, uPresence: { value: 0 }, uVortex: {value:0}, uTurn: {value:0}, uGround: {value: new THREE.Vector3(INTRO_VISUAL.impact.radius, INTRO_VISUAL.impact.arms, INTRO_VISUAL.impact.turns)}, uSand: { value: 1 }, uRingBlend: { value: 0 }, uNebulaBlend: { value: 0 }, uGalaxyBlend: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.NormalBlending, vertexColors: true,
  });
  const treePoints = new THREE.Points(treeGeo, treeMat);
  treePoints.frustumCulled=false;
  root.add(treePoints);
  const trailTargets = [], trailLags = [];
  for (let index=Math.floor(TREE_COUNT*0.16); index<TREE_COUNT; index+=Math.max(1,Math.round(1/RING_STYLE.trailFraction))) {
    for (const lag of [0,1]) {
      trailTargets.push(...shapes.ring.subarray(index*3,index*3+3)); trailLags.push(lag);
    }
  }
  const orbitTrailGeometry = new THREE.BufferGeometry();
  orbitTrailGeometry.setAttribute('position',new THREE.Float32BufferAttribute(trailTargets,3));
  orbitTrailGeometry.setAttribute('aLag',new THREE.Float32BufferAttribute(trailLags,1));
  const orbitTrailMaterial = new THREE.ShaderMaterial({
    uniforms:{uTime:{value:0},uPresence:{value:0},uColor:{value:new THREE.Color()}},
    vertexShader:`${RING_GLSL}
      uniform float uTime,uPresence; attribute float aLag; varying float vAlpha;
      void main(){
        vec3 point=orbitRing(position,uTime-aLag*${RING_STYLE.trailSeconds.toFixed(6)});
        vAlpha=uPresence*mix(0.2,0.015,aLag);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.0);
      }`,
    fragmentShader:'uniform vec3 uColor;varying float vAlpha;void main(){gl_FragColor=vec4(uColor,vAlpha);}',
    transparent:true,depthWrite:false,
  });
  const orbitTrails = new THREE.LineSegments(orbitTrailGeometry,orbitTrailMaterial);
  orbitTrails.frustumCulled=false;orbitTrails.visible=false;root.add(orbitTrails);

  // 4. 领航星画出的螺旋光丝（辅助光丝默认关闭，见 TREE_STYLE.auxiliaryRibbonOpacity）
  const shapeRibbon = createShapeRibbon(root);
  const {curve:ribbonCurve, geometry:ribbonGeo1, material:ribbonMat1, mesh:ribbon1,
    auxGeometry:ribbonGeo2, auxMesh:ribbon2} = shapeRibbon;
  const riseTrail = createRiseTrail(root, ribbonCurve);

  // 5. 动态满钻雪花相框小吊坠（支持 0 张空相册、文件夹自动扫图、网页随时多选追加）
  const photoGroup = new THREE.Group();
  root.add(photoGroup);
  let photoMeshes = [];
  let photos = [];
  const loader = new THREE.TextureLoader();
  const realFrameTex = loader.load('./assets/diamond-frame.png', (t) => { t.colorSpace = THREE.SRGBColorSpace; });
  let photosVisible = true;
  let hiddenPhotoIdx = -1;

  const FRAME_ASPECT = 622 / 878;
  function rebuildPhotos(newList) {
    // 清理旧挂件释放显存
    while (photoGroup.children.length) {
      const cg = photoGroup.children[0];
      cg.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map && obj.material.map !== realFrameTex) obj.material.map.dispose();
          obj.material.dispose();
        }
      });
      photoGroup.remove(cg);
    }
    photoMeshes = [];
    photos = Array.isArray(newList) ? newList : [];
    const total = photos.length;
    if (!total) return;

    photos.forEach((item, idx) => {
      const t = total === 1 ? 0.45 : (0.08 + (idx / (total - 1)) * 0.78);
      const y = TREE_BASE_Y + t * TREE_HEIGHT;
      const r = (1 - t) * TREE_BASE_R + 0.44;
      const angle = idx * 2.39996 + 0.5;
      const baseSize = PHOTO_SIZES[idx % PHOTO_SIZES.length] * (1.12 - t * 0.28);

      const fh = baseSize * 1.38;
      const fw = fh * FRAME_ASPECT;
      const pw = fw * 0.765;
      const ph = fh * 0.745;
      const boxAsp = pw / ph;

      const cardGroup = new THREE.Group();
      cardGroup.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      cardGroup.scale.setScalar(introTime >= LEAD_END ? 1.0 : 0.001);

      const rimMat = new THREE.MeshBasicMaterial({ map: realFrameTex, transparent: true, alphaTest: 0.03, depthWrite: false });
      const rimMesh = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), rimMat);
      rimMesh.position.z = 0.014;

      const picMat = new THREE.MeshBasicMaterial({ color: 0xdddddd });
      const picMesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), picMat);
      picMesh.position.set(0, -fh * 0.058, 0.004);
      picMesh.userData = { photoIndex: idx, item };
      rimMesh.userData = { photoIndex: idx, item };
      cardGroup.add(picMesh, rimMesh);

      const applyTex = (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        const img = tex.image;
        if (img?.width && img?.height) {
          const imgAsp = img.width / img.height;
          if (imgAsp > boxAsp) {
            tex.repeat.set(boxAsp / imgAsp, 1);
            tex.offset.set((1 - boxAsp / imgAsp) / 2, 0);
          } else {
            tex.repeat.set(1, imgAsp / boxAsp);
            tex.offset.set(0, (1 - imgAsp / boxAsp) / 2);
          }
        }
        picMat.color.setRGB(0.92, 0.92, 0.92);
        picMat.map = tex;
        picMat.needsUpdate = true;
      };
      loader.load(item.url, applyTex, undefined, () => {
        if (item.fallbackUrl) loader.load(item.fallbackUrl, applyTex);
      });

      const nebAng = idx * 2.39996, nebR = 6.8 + (idx % 3) * 2.0;
      cardGroup.userData = {
        heightNorm: t,
        tilt: ((idx % 5) - 2) * 0.045,
        treePos: cardGroup.position.clone(),
        nebulaPos: new THREE.Vector3(Math.cos(nebAng) * nebR, -1.5 + t * 9.5, Math.sin(nebAng) * nebR),
      };
      photoGroup.add(cardGroup);
      photoMeshes.push(picMesh, rimMesh);
    });
  }

  // 主题、形态与开场导演状态机
  let activeTheme = 'silver', activeShape = 'tree', introTime = 0, introLandedBurst = false;
  const introTiming = introBoundaries();
  let introFrame = sampleIntro(0, INTRO_CONFIG, introTiming), arrivalBurst = false;
  let treeSpin = 0;
  let ringBlend = 0;
  let nebulaBlend = 0;
  let galaxyBlend = 0;
  let shapeElapsed = SHAPE_TRANSITION.duration;
  let nebulaBurstTransition = false;
  const shapeFrom = new THREE.Vector3();
  const shapeTo = new THREE.Vector3();
  const introCamera = createIntroCamera();
  const cameraAimMatrix = new THREE.Matrix4();
  const cameraAim = new THREE.Vector3();
  const cameraOriginalPosition = new THREE.Vector3();
  const cameraFollowQuaternion = new THREE.Quaternion();
  const cameraOriginalQuaternion = new THREE.Quaternion();
  let cameraFollowInitialized = false;
  let referenceTime = 0;
  let skyTime = 0;
  let skyAudioTime = 0;

  function replayIntro() {
    introClock?.rewind();
    introTime = introClock ? introClock.sample().time : 0;
    referenceTime = introTime;
    skyTime = 0;
    skyAudioTime = introClock?.sample().audioTime ?? 0;
    treeSpin = 0;
    introLandedBurst = false;
    arrivalBurst = false;
    introFrame = sampleIntro(introTime, INTRO_CONFIG, introTiming);
    introCamera.reset(camera.aspect, camera.fov);
    cameraFollowInitialized = false;
    ctrl.rotX = ctrl.targetRotX = 0.02;
    ctrl.rotY = ctrl.targetRotY = 0;
    ctrl.zoom = ctrl.targetZoom = 30.2;
    root.rotation.set(0, 0, 0);
    curPos.set(shapes.tree);
    treeGeo.attributes.position.needsUpdate = true;
    treeMat.uniforms.uPresence.value = 0;
    treeMat.uniforms.uGrow.value = 0;
    treeMat.uniforms.uSweep.value = 0;
    seaMat.uniforms.uSeaReveal.value = 0;
    seaMat.uniforms.uPulseR.value = 0;
    ribbonGeo1.setDrawRange(0, 0);
    ribbonGeo2.setDrawRange(0, 0);
    veil.update(0, 0);
    effects.resetIntroEffects(Infinity);
    fallingStar.reset();
    aurora.reset();
    photoGroup.children.forEach((cg) => cg.scale.setScalar(0.001));
    activeShape = 'tree'; ringBlend = 0; nebulaBlend = 0; galaxyBlend = 0;
    SHAPE_UNIFORMS.uNebulaRelease.value=0; nebulaBurstTransition=false;
    shapeFrom.set(0,0,0);shapeTo.set(0,0,0);shapeElapsed=SHAPE_TRANSITION.duration;
    treeMat.uniforms.uRingBlend.value=0;treeMat.uniforms.uNebulaBlend.value=0;orbitTrails.visible=false;
    treeMat.uniforms.uGalaxyBlend.value=0;
    ribbonMat1.uniforms.uRingBlend.value=0;ribbonMat1.uniforms.uNebulaBlend.value=0;
    ribbonMat1.uniforms.uGalaxyBlend.value=0;
    polaris.group.position.set(0,TREE_BASE_Y+TREE_HEIGHT+0.52,0);
    ornaments.update(0,1,0,0);
    ribbon1.visible = veil.group.visible = polaris.group.visible = true;
    ribbon2.visible = TREE_STYLE.auxiliaryRibbonOpacity > 0;
    foliagePresence = 1;
  }

  function setTheme(key) {
    if (!THEMES[key]) return;
    activeTheme = key;
    const th = THEMES[key];
    document.documentElement.style.setProperty('--bg-top', th.bgTop);
    document.documentElement.style.setProperty('--bg-mid', th.bgMid);
    document.documentElement.style.setProperty('--bg-bot', th.bgBot);
    document.documentElement.style.setProperty('--accent', th.accent);
    document.documentElement.style.setProperty('--accent-soft', th.accent + '20');
    document.documentElement.style.setProperty('--title-glow', th.titleGlow);
    scene.background.set(th.sceneBg);
    aurora.setTheme(th);
    scene.fog.color.set(th.sceneBg);

    shapeRibbon.setTheme(th);
    treeMat.uniforms.uRingCore.value.set(th.ringCore);
    treeMat.uniforms.uHighlight.value.set(th.needleTip);
    orbitTrailMaterial.uniforms.uColor.value.set(th.dustColors[0]);
    veil.setTheme(th);
    foliage.setTheme(th);
    polaris.setTheme(th);
    diamondSnow.setTheme(th);
    effects.setEffectTheme(key, th);

    const tc = new THREE.Color();
    const colAttr = treeGeo.attributes.color;
    for (let i = 0; i < TREE_COUNT; i++) {
      tc.set(th.treeColors[i % th.treeColors.length]);
      colAttr.setXYZ(i, tc.r, tc.g, tc.b);
    }
    colAttr.needsUpdate = true;

    const cDeep = new THREE.Color(th.seaDeep), cMid = new THREE.Color(th.seaMid), cCrest = new THREE.Color(th.seaCrest);
    const seaCol = seaGeo.attributes.color;
    for (let i = 0; i < SEA_COUNT; i++) {
      const w = seaData.crestWeights[i];
      if (w < 0.55) tc.copy(cDeep).lerp(cMid, w / 0.55);
      else tc.copy(cMid).lerp(cCrest, (w - 0.55) / 0.45);
      seaCol.setXYZ(i, tc.r, tc.g, tc.b);
    }
    seaCol.needsUpdate = true;
  }

  function setShape(key) {
    if (!shapes[key] || (introFrame.active && key !== 'tree')) return false;
    if (key === activeShape) return true;
    const settled = shapeElapsed >= SHAPE_TRANSITION.duration;
    nebulaBurstTransition = settled && key === 'nebula' && activeShape === 'tree';
    if (settled) SHAPE_UNIFORMS.uNebulaRelease.value = nebulaBurstTransition ? 1 : 0;
    shapeFrom.set(ringBlend,nebulaBlend,galaxyBlend);
    shapeTo.set(key === 'ring' ? 1 : 0,key === 'nebula' ? 1 : 0,key === 'galaxy' ? 1 : 0);
    shapeElapsed=0;
    activeShape = key;
    const isTree = key === 'tree';
    ribbon1.visible = ringBlend+nebulaBlend+galaxyBlend<SHAPE_RIBBON.dissolveEnd;
    ribbon2.visible = isTree && TREE_STYLE.auxiliaryRibbonOpacity > 0;
    veil.group.visible = true;
    polaris.group.visible = veil.group.visible;
    return true;
  }

  function setPhotosVisible(v) { photosVisible = v; photoGroup.visible = v; }
  function setPhotoHiddenIndex(idx) { hiddenPhotoIdx = idx; }

  // 算出树上第 idx 张照片在屏幕中心坐标系下的实时偏移像素（供 360° 旋飞出入使用）
  const projVec = new THREE.Vector3();
  function getPhotoScreenOffset(idx) {
    const cg = photoGroup.children[idx];
    if (!cg) return { dx: 0, dy: 80 };
    root.updateMatrixWorld();
    cg.getWorldPosition(projVec);
    projVec.project(camera);
    return {
      dx: projVec.x * (window.innerWidth * 0.5),
      dy: -projVec.y * (window.innerHeight * 0.5),
    };
  }

  const ctrl = {
    rotY: 0, rotX: 0.02, targetRotY: 0, targetRotX: 0.02,
    zoom: 30.2, targetZoom: 30.2, autoSpin: true, gestureActive: false,
  };
  setTheme('silver');
  replayIntro();

  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  function hitTestPhoto(clientX, clientY) {
    if (!photosVisible) return false;
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(photoMeshes, false);
    if (hits.length && hits[0].object.userData.photoIndex !== undefined) {
      onPhotoClick(hits[0].object.userData.photoIndex);
      return true;
    }
    return false;
  }

  function updateViewport() {
    viewport = viewportVisuals();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(window.innerWidth, window.innerHeight);
    treeMat.uniforms.uPixelRatio.value = seaMat.uniforms.uPixelRatio.value = pixelRatio;
    treeMat.uniforms.uParticleStyle.value.set(viewport.treeSize,viewport.treeOpacity,viewport.treeWhiteMix);
    veil.setViewport(viewport,pixelRatio);
    foliage.setViewport(viewport);
    diamondSnow.setViewport(viewport,pixelRatio);
  }
  updateViewport();
  window.addEventListener('resize', updateViewport);

  const invRootQuat = new THREE.Quaternion();
  const viewRotation = new THREE.Quaternion();
  const viewEuler = new THREE.Euler();
  const viewPivot = new THREE.Vector3(...INTRO_CONFIG.cameraFinalTarget);
  const viewOffset = new THREE.Vector3();
  const portraitOffset = new THREE.Vector3();
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    if (!ctrl.gestureActive) SHAPE_UNIFORMS.uOrbitTime.value += dt;
    const previousIntroTime = introTime;
    const musicFrame = introClock && introFrame.active ? introClock.sample() : null;
    introTime = musicFrame ? Math.max(introTime, musicFrame.time) : introTime + dt;
    const introDelta = introTime - previousIntroTime;
    if (musicFrame && Number.isFinite(musicFrame.audioTime)) {
      skyTime += Math.max(0,musicFrame.audioTime-skyAudioTime);
      skyAudioTime = musicFrame.audioTime;
    } else if (!musicFrame || introDelta > 0) skyTime += dt;
    introFrame = sampleIntro(introTime, INTRO_CONFIG, introTiming);
    referenceTime = previousIntroTime < introTiming.end ? introTime : referenceTime + dt;
    greetingTitle.update(introTime, introFrame.boundaries.crowned);
    shapeElapsed=Math.min(SHAPE_TRANSITION.duration,shapeElapsed+dt);
    const linearProgress=shapeElapsed/SHAPE_TRANSITION.duration;
    const shapeProgress=nebulaBurstTransition ? 1-Math.pow(1-linearProgress,3) : THREE.MathUtils.smootherstep(shapeElapsed,0,SHAPE_TRANSITION.duration);
    ringBlend=THREE.MathUtils.lerp(shapeFrom.x,shapeTo.x,shapeProgress);
    nebulaBlend=THREE.MathUtils.lerp(shapeFrom.y,shapeTo.y,shapeProgress);
    galaxyBlend=THREE.MathUtils.lerp(shapeFrom.z,shapeTo.z,shapeProgress);
    treeMat.uniforms.uRingBlend.value=ringBlend;
    treeMat.uniforms.uNebulaBlend.value=nebulaBlend;
    treeMat.uniforms.uGalaxyBlend.value=galaxyBlend;
    ribbonMat1.uniforms.uRingBlend.value=ringBlend;
    ribbonMat1.uniforms.uNebulaBlend.value=nebulaBlend;
    orbitTrailMaterial.uniforms.uTime.value=SHAPE_UNIFORMS.uOrbitTime.value;orbitTrailMaterial.uniforms.uPresence.value=ringBlend;
    orbitTrails.visible=ringBlend>0.002;
    if (document.documentElement.dataset.introPhase !== introFrame.phase) document.documentElement.dataset.introPhase = introFrame.phase;

    treeMat.uniforms.uTime.value = elapsed;
    seaMat.uniforms.uTime.value = elapsed;

    // Fall, land and rise share one star sprite and one continuous timeline.
    const { grow, phase, boundaries, afterCrown } = introFrame;
    seaMat.uniforms.uSeaReveal.value = introFrame.seaReveal;
    treeMat.uniforms.uGrow.value = grow;
    treeMat.uniforms.uPresence.value = introFrame.dustPresence;
    treeMat.uniforms.uVortex.value = introFrame.vortex;
    treeMat.uniforms.uTurn.value = Math.max(0, introFrame.impactAge-INTRO_CONFIG.transition.vortexStart)*INTRO_VISUAL.impact.rotation;
    ribbonGeo1.setDrawRange(0, ribbonGeo1.index.count);
    ribbonMat1.uniforms.uHead.value = grow;
    ribbonMat1.uniforms.uTime.value = elapsed;
    ribbonGeo2.setDrawRange(0, Math.floor(Math.max(0, grow - 0.06) / 0.94 * 421));
    let starOpacity = 0, starScale = 0.001;

    if (!arrivalBurst && introTime >= boundaries.contact) {
      arrivalBurst = true;
      // Contact response now belongs to the deposited snow, not a separate burst.
    }
    if (introTime < boundaries.crowned) {
      seaMat.uniforms.uPulseR.value = Math.min(28, Math.max(0, introFrame.impactAge) * 9);
      const moving = phase === 'rise';
      const handoff = Math.min(1,Math.max(0,(introTime-boundaries.landed)/0.35));
      effects.updateLeadStar(grow, phase !== 'fall', handoff, moving, introFrame.starPosition, 1, introTime, introDelta);
    } else {
      const leadFade = Math.max(0, 1 - afterCrown / 0.85);
      effects.updateLeadStar(1, leadFade > 0.01, leadFade, false, introFrame.starPosition, 1, introTime, introDelta);
      const pop = Math.min(1, afterCrown / 0.85);
      const easeOut = 1 - Math.pow(1 - pop, 3);
      starOpacity = easeOut;
      starScale = easeOut;
      treeMat.uniforms.uSweep.value = Math.min(1.2, afterCrown * 0.75);
      seaMat.uniforms.uPulseR.value = Math.min(28, afterCrown * 14);
    }

    veil.update(elapsed, grow, ringBlend, nebulaBlend, galaxyBlend);
    const completeShape=activeShape==='tree'||activeShape==='ring'||activeShape==='nebula'||activeShape==='galaxy';
    veil.group.visible = grow > 0.001 && (completeShape || ringBlend+nebulaBlend>0.002);
    ribbon1.visible = grow > 0.001 && (completeShape || ringBlend+nebulaBlend>0.002);
    // 枝叶只属于树形：切到其他形态时散开淡出，碎钻恢复满亮度
    foliagePresence += ((completeShape ? 1 : 0) - foliagePresence) * Math.min(1, dt * 3.2);
    treeMat.uniforms.uSand.value = THREE.MathUtils.lerp(1+(TREE_STYLE.sandAlpha-1)*foliagePresence,RING_STYLE.sandOpacity,ringBlend);
    treeMat.uniforms.uSand.value=THREE.MathUtils.lerp(treeMat.uniforms.uSand.value,NEBULA_STYLE.sandOpacity,nebulaBlend);
    treeMat.uniforms.uSand.value=THREE.MathUtils.lerp(treeMat.uniforms.uSand.value,GALAXY_STYLE.sandOpacity,galaxyBlend);
    foliage.update({ time: elapsed, grow, presence: foliagePresence, sweep: treeMat.uniforms.uSweep.value,
      pixelScale: renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)), ringBlend, nebulaBlend, galaxyBlend });

    ornaments.update(grow, foliagePresence, ringBlend, elapsed, nebulaBlend, galaxyBlend);
    shapeRibbon.update({time:elapsed,grow,ringBlend,nebulaBlend,galaxyBlend,
      pixelScale:renderer.domElement.height/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov)/2))});

    // 缓缓优雅自转
    if (ctrl.autoSpin && !ctrl.gestureActive && introTime >= introFrame.boundaries.rise) treeSpin += (introFrame.active ? introDelta * 0.08 : dt * 0.16);
    ctrl.rotY += (ctrl.targetRotY - ctrl.rotY) * 0.08;
    ctrl.targetRotX = THREE.MathUtils.clamp(ctrl.targetRotX, ORBIT_CAMERA.minPitch, ORBIT_CAMERA.maxPitch);
    ctrl.targetZoom = THREE.MathUtils.clamp(ctrl.targetZoom, ORBIT_CAMERA.minZoom, ORBIT_CAMERA.maxZoom);
    ctrl.rotX += (ctrl.targetRotX - ctrl.rotX) * 0.08;
    ctrl.zoom += (ctrl.targetZoom - ctrl.zoom) * 0.08;
    // Tree spin is independent of the user's observation direction.
    root.rotation.set(introTime < introFrame.boundaries.rise ? 0 : 0.02 * Math.min(1, grow * 4), treeSpin, 0);
    seaPoints.rotation.y = SHAPE_UNIFORMS.uOrbitTime.value * 0.045;
    if (introFrame.active) {
      const followFrame = introCamera.update(introFrame, camera.aspect, camera.fov);
      camera.position.fromArray(followFrame.cameraPosition);
      cameraAim.fromArray(followFrame.followTarget);
      cameraAimMatrix.lookAt(cameraOriginalPosition.fromArray(followFrame.followPosition), cameraAim, camera.up);
      const desiredQuaternion = cameraOriginalQuaternion.setFromRotationMatrix(cameraAimMatrix);
      if (!cameraFollowInitialized) {
        cameraFollowQuaternion.copy(desiredQuaternion);
        cameraFollowInitialized = true;
      } else {
        const angle=cameraFollowQuaternion.angleTo(desiredQuaternion);
        const response=1-Math.exp(-introDelta/INTRO_CONFIG.cameraFollow.rotationSmoothTime);
        cameraFollowQuaternion.slerp(desiredQuaternion, Math.min(response,INTRO_CONFIG.cameraFollow.maxRotationSpeed*introDelta/Math.max(angle,1e-8)));
      }
      cameraOriginalPosition.fromArray(introFrame.cameraPosition);
      cameraAim.fromArray(introFrame.cameraTarget);
      cameraAimMatrix.lookAt(cameraOriginalPosition, cameraAim, camera.up);
      cameraOriginalQuaternion.setFromRotationMatrix(cameraAimMatrix);
      camera.quaternion.copy(cameraOriginalQuaternion).slerp(cameraFollowQuaternion, followFrame.followWeight);
      const portraitScale = 1+(viewport.cameraScale-1)*THREE.MathUtils.smootherstep(grow,0,1);
      const portraitDistance = camera.position.distanceTo(cameraAim)*(portraitScale-1);
      camera.position.add(portraitOffset.set(0,0,portraitDistance).applyQuaternion(camera.quaternion));
    } else {
      // Existing drag/hand inputs now orbit the camera through the whole scene.
      // Inverse rotation preserves the original drag direction.
      viewEuler.set(ctrl.rotX - 0.02, ctrl.rotY, 0, 'XYZ');
      viewRotation.setFromEuler(viewEuler).invert();
      viewPivot.y=INTRO_CONFIG.cameraFinalTarget[1]*(1-ringBlend-nebulaBlend-galaxyBlend)+RING_STYLE.centerY*ringBlend+NEBULA_STYLE.centerY*nebulaBlend+GALAXY_STYLE.centerY*galaxyBlend;
      viewOffset.set(0, INTRO_CONFIG.cameraFinalPosition[1] * (ctrl.zoom / INTRO_CONFIG.cameraFinalPosition[2]) - viewPivot.y, ctrl.zoom);
      const halfFov=THREE.MathUtils.degToRad(camera.fov/2);
      const limitingFov=Math.min(halfFov,Math.atan(Math.tan(halfFov)*camera.aspect));
      const ringRadius=RING_STYLE.outerBand[1]+TREE_ORNAMENTS.radius[1]*RING_STYLE.ornamentScale;
      const fitDistance=ringRadius*RING_STYLE.framePadding/Math.sin(limitingFov);
      const baseDistance=Math.hypot(INTRO_CONFIG.cameraFinalPosition[2],INTRO_CONFIG.cameraFinalPosition[1]-RING_STYLE.centerY);
      const nebulaBaseDistance=Math.hypot(INTRO_CONFIG.cameraFinalPosition[2],INTRO_CONFIG.cameraFinalPosition[1]-NEBULA_STYLE.centerY);
      const galaxyFit=GALAXY_STYLE.radius*GALAXY_STYLE.framePadding/Math.sin(limitingFov);
      const galaxyBaseDistance=Math.hypot(INTRO_CONFIG.cameraFinalPosition[2],INTRO_CONFIG.cameraFinalPosition[1]-GALAXY_STYLE.centerY);
      viewOffset.multiplyScalar(1+(Math.max(1,fitDistance/baseDistance)-1)*ringBlend+(NEBULA_STYLE.cameraDistance/nebulaBaseDistance-1)*nebulaBlend+(Math.max(1,galaxyFit/galaxyBaseDistance)-1)*galaxyBlend);
      viewOffset.multiplyScalar(1+(viewport.cameraScale-1)*Math.max(0,1-ringBlend-nebulaBlend-galaxyBlend));
      camera.position.copy(viewOffset.applyQuaternion(viewRotation)).add(viewPivot);
      const floor = heightAt(camera.position.x, camera.position.z) + GROUND_SNOW.thickness + ORBIT_CAMERA.groundClearance;
      const gap = camera.position.y - floor;
      const blend = Math.max(0.001, ORBIT_CAMERA.groundBlend);
      if (gap < blend) camera.position.y = floor + Math.max(0, gap + blend) ** 2 / (4 * blend);
      camera.lookAt(viewPivot);
    }

    if (!introLandedBurst && introTime >= boundaries.crowned && activeShape === 'tree') {
      introLandedBurst = true;
      effects.referenceEffects.crown(referenceTime-afterCrown, camera);
      effects.skyMeteors.cue(skyTime);
    }
    invRootQuat.copy(root.quaternion).invert();
    polaris.update(elapsed, starOpacity, starScale, invRootQuat, camera.quaternion,ringBlend);
    polaris.group.position.y=(TREE_BASE_Y+TREE_HEIGHT+0.52)*(1-ringBlend-nebulaBlend-galaxyBlend)+RING_STYLE.centerY*ringBlend+NEBULA_STYLE.centerY*nebulaBlend+GALAXY_STYLE.centerY*galaxyBlend;
    polaris.group.visible=completeShape||ringBlend+nebulaBlend>0.002;

    const speed = Math.min(1, dt * 3.6);

    const targetPhotoScale = activeShape === 'tree' ? 1.0 : 2.15;
    photoGroup.children.forEach((cg, idx) => {
      const dst = activeShape === 'tree' ? cg.userData.treePos : cg.userData.nebulaPos;
      cg.position.lerp(dst, speed * 0.9);
      cg.position.y += Math.sin(elapsed * 1.3 + idx) * 0.0016;
      const shouldShow = grow >= cg.userData.heightNorm && idx !== hiddenPhotoIdx;
      const goal = shouldShow ? targetPhotoScale : 0.001;
      cg.scale.setScalar(THREE.MathUtils.lerp(cg.scale.x, goal, Math.min(1, dt * 6.0)));
      cg.quaternion.copy(invRootQuat).multiply(camera.quaternion);
      cg.rotateZ(cg.userData.tilt + Math.sin(elapsed * 1.1 + idx) * 0.03);
    });

    diamondSnow.update(dt, elapsed);
    introSnow.update(introFrame, camera, renderer);
    fallingStar.update(introFrame, introDelta, camera);
    riseTrail.update(introFrame,
      renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)), activeShape === 'tree');
    aurora.update(introFrame);
    effects.updateTransients(dt, elapsed, introDelta, introTime, skyTime);
    effects.referenceEffects.update(referenceTime,
      renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)), activeShape === 'tree');
    composer.render();
  }
  const startAnimation = () => {
    const hidden = [];
    scene.traverse(object => { if (!object.visible) { hidden.push(object); object.visible = true; } });
    renderer.setRenderTarget(composer.renderTarget1);
    try { renderer.render(scene, camera); }
    finally {
      for (const object of hidden) object.visible = false;
      renderer.setRenderTarget(null);
    }
    clock.start();
    animate();
  };
  renderer.setRenderTarget(composer.renderTarget1);
  const programsReady = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  const ready = programsReady.then(startAnimation, startAnimation);

  return {
    ready,
    get isIntroActive() { return introFrame.active; },
    get introState() { return { ...introFrame, cameraPosition: camera.position.toArray(), cameraQuaternion: camera.quaternion.toArray(), treeRotation: root.rotation.toArray(), treeScale: root.scale.toArray() }; },
    get auroraState() { return aurora.state; },
    get skyMeteorState() { return effects.skyMeteors.state; },
    get groundSnowState() { return introSnow.state; },
    get referenceEffectsState() { return effects.referenceEffects.state; },
    get shapeState() { return { nebulaRelease:SHAPE_UNIFORMS.uNebulaRelease.value, nebulaBurstTransition, activeShape, ringBlend, nebulaBlend, galaxyBlend, shapeProgress:Math.min(1,shapeElapsed/SHAPE_TRANSITION.duration), foliagePresence, starVisible:polaris.group.visible,
      starPosition:polaris.group.position.toArray(), veilVisible:veil.group.visible, foliageVisible:foliage.group.visible,
      particleCounts:{sand:TREE_COUNT,veil:veil.group.children[0].geometry.attributes.position.count,needles:foliage.group.children[0].geometry.attributes.position.count/2},
      ribbonVisible:ribbon1.visible||shapeRibbon.state.dustVisible, ribbonPresence:shapeRibbon.state.linePresence, ribbon:shapeRibbon.state,
      starCoreGain:1+(RING_STYLE.starCoreGain-1)*ringBlend, ornaments:ornaments.state }; },
    setTheme, setShape, setPhotosVisible, setPhotoHiddenIndex, getPhotoScreenOffset, replayIntro, rebuildPhotos,
    triggerDiamondRain: () => effects.triggerDiamondRain(8.0),
    spawnFirework: () => effects.spawnFirework(),
    launchWishStar: () => effects.launchWishStar(activeTheme),
    hitTestPhoto, ctrl,
    get photos() { return photos; },
  };
}
