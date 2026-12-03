import * as THREE from 'three';
import { TREE_STYLE, RING_STYLE, NEBULA_STYLE, GALAXY_STYLE, SHAPE_RIBBON } from './config.js';
import { buildSpiralRibbonGeometry } from './shaders.js';
import { spiralPoint } from './spiral-path.js';
import { seededRandom } from './tree-form.js';
import { SHAPE_GLSL, SHAPE_UNIFORMS, nebulaArmPoint, nebulaArmWidth } from './shape-motion.js';

export function ribbonTarget(progress, shape, arm = 0) {
  const settings = SHAPE_RIBBON;
  if (shape === 'ring') {
    const radius = THREE.MathUtils.lerp(6.5, 10.0, THREE.MathUtils.smoothstep(progress, 0.43, 0.57));
    const angle = progress * Math.PI * 4;
    const flatZ = Math.sin(angle) * radius;
    return new THREE.Vector3(Math.cos(angle) * radius, RING_STYLE.centerY - flatZ * Math.sin(RING_STYLE.tilt), flatZ * Math.cos(RING_STYLE.tilt));
  }
  if (shape === 'galaxy') {
    const radius = 1.4 + progress * (GALAXY_STYLE.radius - 1.4);
    const angle = radius * GALAXY_STYLE.winding + arm * Math.PI * 2 / GALAXY_STYLE.arms;
    const flatZ = Math.sin(angle) * radius;
    return new THREE.Vector3(Math.cos(angle) * radius, GALAXY_STYLE.centerY - flatZ * Math.sin(GALAXY_STYLE.tilt), flatZ * Math.cos(GALAXY_STYLE.tilt));
  }
  const radius = NEBULA_STYLE.armInnerRadius + Math.pow(progress, 0.8) * (NEBULA_STYLE.radius[1] - NEBULA_STYLE.armInnerRadius);
  return new THREE.Vector3().fromArray(nebulaArmPoint(radius,arm));
}

export function createShapeRibbon(root) {
  const settings = SHAPE_RIBBON;
  const curve = new class extends THREE.Curve {
    getPoint(progress, target = new THREE.Vector3()) {
      return target.fromArray(spiralPoint(progress));
    }
  }();
  curve.arcLengthDivisions = 2400;
  const geometry = new THREE.TubeGeometry(curve, 420, TREE_STYLE.ribbonThickness, 6, false);
  const attributes = { aU: [] };
  const vertices = geometry.attributes.position;
  for (let index = 0; index < vertices.count; index++) {
    const progress = curve.getUtoTmapping(Math.floor(index / 7) / 420);
    const center = curve.getPoint(progress);
    const normalOffset = new THREE.Vector3().fromBufferAttribute(vertices,index).sub(center);
    const taper = 0.15 + 0.85 * THREE.MathUtils.smoothstep(progress, 0, settings.treeBaseTaper);
    vertices.setXYZ(index, center.x + normalOffset.x * taper, center.y + normalOffset.y * taper, center.z + normalOffset.z * taper);
    attributes.aU.push(progress);
  }
  for (const [name, values] of Object.entries(attributes)) geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, name === 'aU' ? 1 : 3));
  const uniforms = {
    ...SHAPE_UNIFORMS,
    uTime: { value: 0 }, uHead: { value: 0 }, uRingBlend: { value: 0 }, uNebulaBlend: { value: 0 }, uGalaxyBlend: { value: 0 },
    uColor: { value: new THREE.Color('#eef4ff') }, uLineGain: { value: TREE_STYLE.ribbonOpacity / 0.45 },
    uHeadGlow: { value: TREE_STYLE.ribbonHeadGlow }, uShimmer: { value: TREE_STYLE.ribbonShimmer }, uScale: { value: 1000 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `
      ${SHAPE_GLSL}
      attribute float aU;
      uniform float uHead, uLineGain, uHeadGlow, uShimmer;
      uniform vec3 uColor;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        float head = uHead;
        float on = smoothstep(aU-0.012, aU+0.012, head) * step(0.0001,head);
        float behind = max(head-aU,0.0);
        float glow = 1.0+uHeadGlow*exp(-behind*30.0)*step(uHead,0.999);
        float shimmer = 1.0-uShimmer+uShimmer*sin(aU*160.0-uTime*4.0);
        float away = clamp(uRingBlend + uNebulaBlend + uGalaxyBlend, 0.0, 1.0);
        float section = fract(sin(floor(aU*180.0)*127.1)*43758.5453);
        float linePresence = 1.0 - smoothstep(${settings.dissolveStart.toFixed(6)} + section * ${settings.dissolveScatter.toFixed(6)}, ${settings.dissolveEnd.toFixed(6)}, away);
        vColor = uColor * glow * shimmer;
        vAlpha = on * 0.45 * uLineGain * smoothstep(0.0,0.02,behind+0.004)
          * smoothstep(0.0,${TREE_STYLE.ribbonTipFade.toFixed(6)},aU)
          * linePresence;
      }`,
    fragmentShader: `varying vec3 vColor; varying float vAlpha;
      void main(){ if(vAlpha<0.001)discard; gl_FragColor=vec4(vColor,vAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'morphing-spiral-ribbon';
  mesh.frustumCulled = false;
  root.add(mesh);
  const random = seededRandom(settings.seed);
  const count = innerWidth < 768 ? settings.mobileParticles : settings.particles;
  const dustAttributes = { position: [], aRing: [], aNebula: [], aGalaxy: [], aProgress: [], aSeed: [], aColor: [] };
  const palette = [settings.white, settings.blue, settings.violet].map(color => new THREE.Color(color));
  for (let index = 0; index < count; index++) {
    const progress = random();
    const arm = index % settings.arms;
    const offset = new THREE.Vector3((random()-0.5), (random()-0.5), (random()-0.5));
    const spread = Math.pow(random(), 1.4) * (0.3 + progress);
    dustAttributes.position.push(...curve.getPoint(progress).addScaledVector(offset, 0.045).toArray());
    const band = index % 2 === 0 ? RING_STYLE.innerBand : RING_STYLE.outerBand;
    const radius = THREE.MathUtils.lerp(band[0], band[1], 0.12 + random() * 0.76);
    const angle = progress * Math.PI * 4;
    const flatZ = Math.sin(angle) * radius;
    const ringHeight = offset.y * 0.24;
    dustAttributes.aRing.push(Math.cos(angle)*radius, RING_STYLE.centerY + ringHeight*Math.cos(RING_STYLE.tilt)-flatZ*Math.sin(RING_STYLE.tilt), ringHeight*Math.sin(RING_STYLE.tilt)+flatZ*Math.cos(RING_STYLE.tilt));
    const nebula = ribbonTarget(progress,'nebula',arm);
    const tipTaper = nebulaArmWidth(NEBULA_STYLE.armInnerRadius + Math.pow(progress,0.8) * (NEBULA_STYLE.radius[1] - NEBULA_STYLE.armInnerRadius));
    const outerSpread = 1 + progress * progress * (NEBULA_STYLE.armOuterSpread - 1);
    const armSpread = index % 10 < 6 ? 0.52 : outerSpread;
    nebula.x += offset.x * settings.armWidth * spread * 4.2 * tipTaper * NEBULA_STYLE.dustWidth * armSpread;
    nebula.y += offset.y * settings.armDepth * spread * 3.6 * tipTaper * Math.sqrt(armSpread);
    nebula.z += offset.z * settings.armWidth * spread * 4.2 * tipTaper * NEBULA_STYLE.dustWidth * armSpread;
    dustAttributes.aNebula.push(...nebula.toArray());
    dustAttributes.aGalaxy.push(...ribbonTarget(progress,'galaxy',arm).addScaledVector(offset, settings.armWidth * spread).toArray());
    dustAttributes.aProgress.push(progress);
    dustAttributes.aSeed.push(random());
    dustAttributes.aColor.push(...palette[index % 10 < 6 ? 0 : index % 10 < 9 ? 1 : 2].toArray());
  }
  const dustGeometry = new THREE.BufferGeometry();
  for (const [name, values] of Object.entries(dustAttributes)) dustGeometry.setAttribute(name, new THREE.Float32BufferAttribute(values, name === 'aProgress' || name === 'aSeed' ? 1 : 3));
  const dustMaterial = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `
      ${SHAPE_GLSL}
      attribute vec3 aRing, aNebula, aGalaxy, aColor;
      attribute float aProgress, aSeed;
      uniform float uScale, uHead;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec4 weights = shapeWeights(aProgress);
        vec3 point = morphShape(position, aRing, aNebula, aGalaxy, aProgress);
        float transfer = clamp(2.0*(1.0-dot(weights,weights)),0.0,1.0);
        float phase = aSeed*71.0;
        point += vec3(sin(phase+aProgress*19.0),cos(phase*1.7),sin(phase*2.3+aProgress*13.0)) * transfer * ${settings.scatterRange.toFixed(6)};
        vec4 view = modelViewMatrix * vec4(point,1.0);
        gl_Position = projectionMatrix * view;
        float flicker = 0.76+0.24*sin(uTime*(0.6+aSeed)+aSeed*61.0);
        float size = mix(${settings.pointSize[0].toFixed(6)},${settings.pointSize[1].toFixed(6)},aSeed*aSeed);
        size *= mix(1.0,${NEBULA_STYLE.dustSize.toFixed(6)},uNebulaBlend);
        gl_PointSize = clamp(size*uScale/max(0.5,-view.z)*mix(1.0,${NEBULA_STYLE.pointScale.toFixed(6)},uNebulaBlend),1.0,${settings.maxPixels.toFixed(6)}*mix(1.0,${NEBULA_STYLE.pointScale.toFixed(6)},uNebulaBlend));
        float proximity = smoothstep(${settings.nearFade[0].toFixed(6)},${settings.nearFade[1].toFixed(6)},-view.z);
        float reveal = smoothstep(aProgress-0.015,aProgress+0.015,uHead);
        float away = clamp(uRingBlend+uNebulaBlend+uGalaxyBlend,0.0,1.0);
        float dustPresence = smoothstep(0.0,${settings.dissolveEnd.toFixed(6)},away);
        float ringFacing = shapeBrightness(aRing,aProgress);
        float layerGain = weights.x + weights.y*${settings.ringDustGain.toFixed(6)}*ringFacing + weights.z*${NEBULA_STYLE.dustGain.toFixed(6)} + weights.w*0.8;
        float glint = pow(max(0.0,sin(uTime*1.6+aSeed*85.0)),18.0)*step(${(1-settings.glintFraction).toFixed(6)},aSeed);
        vAlpha = dustPresence*layerGain*${settings.dustOpacity.toFixed(6)}*flicker*proximity*reveal*nebulaTipFade(aNebula);
        vColor = aColor * (1.05 + ${settings.glintGain.toFixed(6)} * glint);
      }`,
    fragmentShader: `varying vec3 vColor; varying float vAlpha;
      void main(){vec2 offset=gl_PointCoord-0.5;float radius=dot(offset,offset);
        if(radius>0.25||vAlpha<0.001)discard;
        gl_FragColor=vec4(vColor,exp(-radius*30.0)*vAlpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const dust = new THREE.Points(dustGeometry,dustMaterial);
  dust.name = 'ribbon-galactic-stardust';
  dust.frustumCulled = false;
  root.add(dust);
  const auxGeometry = buildSpiralRibbonGeometry(TREE_STYLE.auxiliaryTurns,Math.PI,TREE_STYLE.spiralRadius,420);
  const auxMaterial = new THREE.LineBasicMaterial({color:0xb7e4ff,transparent:true,opacity:TREE_STYLE.auxiliaryRibbonOpacity});
  const auxMesh = new THREE.Line(auxGeometry,auxMaterial);
  root.add(auxMesh);
  return {
    curve, geometry, material, mesh, auxGeometry, auxMaterial, auxMesh,
    setTheme(theme) {
      uniforms.uColor.value.set(theme.ribbonColor);
      auxMaterial.color.set(theme.accent);
      palette.forEach((color, index) => color.set(theme.dustColors[index]));
      const colors = dustGeometry.attributes.aColor;
      for (let index = 0; index < count; index++) {
        const color = palette[index % 10 < 6 ? 0 : index % 10 < 9 ? 1 : 2];
        colors.setXYZ(index, color.r, color.g, color.b);
      }
      colors.needsUpdate = true;
    },
    update({time,grow,ringBlend,nebulaBlend,galaxyBlend,pixelScale}) {
      uniforms.uTime.value=time;uniforms.uHead.value=grow;uniforms.uScale.value=pixelScale;
      uniforms.uRingBlend.value=ringBlend;uniforms.uNebulaBlend.value=nebulaBlend;uniforms.uGalaxyBlend.value=galaxyBlend;
      mesh.visible=grow>0.001&&ringBlend+nebulaBlend+galaxyBlend<settings.dissolveEnd;
      dust.visible=grow>0.001&&ringBlend+nebulaBlend+galaxyBlend>0.0001;
      auxMesh.visible=grow>0.001&&ringBlend+nebulaBlend+galaxyBlend<0.001&&TREE_STYLE.auxiliaryRibbonOpacity>0;
    },
    get state(){const away=uniforms.uRingBlend.value+uniforms.uNebulaBlend.value+uniforms.uGalaxyBlend.value;return {visible:mesh.visible,dustVisible:dust.visible,dustCount:count,linePresence:1-THREE.MathUtils.smoothstep(away,settings.dissolveStart,settings.dissolveEnd),dustPresence:THREE.MathUtils.smoothstep(away,0,settings.dissolveEnd),solidMorph:false,ringBlend:uniforms.uRingBlend.value,nebulaBlend:uniforms.uNebulaBlend.value,galaxyBlend:uniforms.uGalaxyBlend.value};},
  };
}
