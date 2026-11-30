import * as THREE from 'three';
import { GROUND_SNOW, WINTER_LANDSCAPE, INTRO_CONFIG, INTRO_VISUAL, TREE_BASE_Y, TREE_HEIGHT } from './config.js';
import { heightAt } from './winter-landscape.js';
import { SNOW_DRIFT_GLSL } from './snow-surface.js';

// Shared with collision sampling: the star contacts the top of the central drift.
export function snowContactHeight() {
  return GROUND_SNOW.thickness - WINTER_LANDSCAPE.groundDrop;
}

const VERT = `
  ${SNOW_DRIFT_GLSL}
  attribute vec4 aSeed, aMotion;
  attribute float aCapture;
  attribute float aImpactOnly;
  uniform float uTime, uHit, uGrow, uAfterCrown, uScale;
  uniform vec4 uImpact; // radius, gravity, air drag, ground friction
  uniform vec4 uChain; // vortex start, ready, turn speed, blend duration
  uniform vec4 uSnow; // thickness relief, breath amplitude, twinkle Hz, strength
  uniform vec2 uSize;
  uniform float uMaxPixels, uCrater, uTreeHeight, uTreeBase, uGroundY;
  uniform float uArms, uTurns;
  uniform float uRestOpacity,uImpactOpacity,uRestSize;
  varying float vLight, vAlpha, vSpark, vDepth;
  const float TAU = 6.28318530718;
  void main() {
    float r = length(position.xz), seed = aSeed.x;
    vec3 p = position;
    p.y += sin(uTime * 0.43 + seed * TAU) * uSnow.y;
    float alpha = 1.0;
    float age = max(0.0, uHit);
    float activity = 0.0;
    if (uHit >= 0.0 && aCapture > 0.5) {
      float angle = atan(position.z, position.x);
      float travelTime = min(age, aMotion.w);
      float travel = (1.0-exp(-uImpact.z*travelTime))/uImpact.z;
      float slideTime = max(0.0, age-aMotion.w);
      travel += exp(-uImpact.z*aMotion.w)*(1.0-exp(-uImpact.w*slideTime))/uImpact.w;
      float theta = angle + (aSeed.z-0.5)*0.75;
      p.xz += vec2(cos(theta),sin(theta))*aMotion.x*travel;
      // Integral of velocity under gravity and linear air resistance.
      float height = (aMotion.y+uImpact.y/uImpact.z)*(1.0-exp(-uImpact.z*travelTime))/uImpact.z
        - uImpact.y*travelTime/uImpact.z;
      p.y += max(0.0,height);
      float crater = uCrater*pow(max(0.0,1.0-r/uImpact.x),2.0);
      p.y -= crater*(1.0-exp(-age*15.0))*exp(-age*0.65);
      // High flakes keep their ballistic arc longer; low flakes feed the vortex first.
      float start = max(uChain.x, aMotion.w*0.62);
      float vortex = smoothstep(start, max(uChain.y,start+uChain.w), age);
      float targetR = 0.35+sqrt(aSeed.y)*uImpact.x*1.05;
      float targetA = floor(seed*uArms)*TAU/uArms + targetR/uImpact.x*TAU*uTurns;
      float currentA = atan(p.z,p.x);
      float angleDelta = atan(sin(targetA-currentA),cos(targetA-currentA));
      float turn = max(0.0,age-uChain.x)*uChain.z;
      float spiralA = currentA + angleDelta*vortex + turn*vortex + (aSeed.z-0.5)*0.26*vortex;
      float spiralR = mix(length(p.xz),targetR,vortex);
      p.xz = vec2(cos(spiralA),sin(spiralA))*spiralR;
      p.y = mix(p.y,uGroundY+snowDriftHeight(p.xz)+0.16+sin(spiralA*2.0+seed*TAU)*0.12,vortex);
      float born = 0.08+aSeed.y*0.87;
      float lift = smoothstep(born-0.16,born+0.08,uGrow)*vortex;
      float h = aSeed.y*0.97;
      float treeR = (1.0-h)*5.35*(0.8+0.2*aSeed.z);
      float treeA = angle+turn;
      vec3 tree = vec3(cos(treeA)*treeR,uTreeBase+h*uTreeHeight,sin(treeA)*treeR);
      p = mix(p,tree,lift);
      activity = max(smoothstep(0.01,0.25,max(0.0,height)),vortex*(1.0-lift));
      alpha = 1.0-smoothstep(0.68,1.0,uGrow);
      // Refill the disturbed bed only after the captured flakes have faded at the tree.
      if (uGrow >= 1.0) {
        p = position;
        alpha = smoothstep(0.8,4.0,uAfterCrown);
        activity = 0.0;
      }
    }
    float twinkle = pow(0.5+0.5*sin(uTime*uSnow.z*TAU*(0.7+seed*0.6)+aSeed.w*TAU),16.0);
    vLight = 0.68+aSeed.z*0.24+twinkle*uSnow.w;
    float pulse = uHit < 0.0 ? 0.0 : exp(-age*3.5)*aCapture;
    vLight += pulse*0.6;
    vAlpha = alpha*mix(uRestOpacity,uImpactOpacity,activity);
    vAlpha *= mix(1.0,activity,aImpactOnly);
    vSpark = 0.0;
    vec4 mv = modelViewMatrix*vec4(p,1.0);
    vDepth = length(mv.xyz);
    float size = mix(uSize.x,uSize.y,aSeed.z*aSeed.z);
    size *= mix(uRestSize,1.0,activity);
    gl_PointSize = clamp(size*uScale/max(0.5,-mv.z),1.0,uMaxPixels);
    gl_Position = projectionMatrix*mv;
  }
`;

const FRAG = `
  uniform vec3 uWhite, uBlue;
  uniform float uOpacity, uBrightness;
  uniform vec2 uFade;
  varying float vLight, vAlpha, vSpark, vDepth;
  void main() {
    vec2 p = gl_PointCoord-0.5;
    float r2 = dot(p,p);
    if(r2>0.25) discard;
    float body = exp(-r2*18.0)*(1.0-smoothstep(0.13,0.25,r2));
    float core = exp(-r2*85.0);
    float rays = exp(-abs(p.x)*65.0-abs(p.y)*12.0)+exp(-abs(p.y)*65.0-abs(p.x)*12.0);
    float shape = body*0.72+core*0.2+rays*vSpark*0.15;
    float fade = 1.0-smoothstep(uFade.x,uFade.y,vDepth);
    vec3 color = mix(uBlue,uWhite,clamp(vLight,0.0,1.0))*uBrightness;
    gl_FragColor = vec4(color,shape*uOpacity*vAlpha*fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createGroundSnow(scene) {
  const cfg = GROUND_SNOW;
  const mobile = window.innerWidth < cfg.mobileWidth || matchMedia('(pointer: coarse)').matches;
  const baseCount = mobile ? cfg.mobileCount : cfg.desktopCount;
  const extraCount = mobile ? cfg.mobileImpactExtraCount : cfg.impactExtraCount;
  const count = baseCount + extraCount;
  let state = cfg.seed;
  const random = () => ((state = (Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const positions = new Float32Array(count*3), seeds = new Float32Array(count*4);
  const motions = new Float32Array(count*4), captured = new Float32Array(count);
  const impactOnly = new Float32Array(count);
  let affectedCount=0;
  for (let i=0;i<count;i++) {
    // One continuous density field, independent of impactRadius. The broad plateau
    // keeps the landing patch as dense as its surroundings; only distant snow thins.
    let angle, r;
    if (i >= baseCount) {
      impactOnly[i] = 1;
      angle=random()*Math.PI*2;
      r=Math.sqrt(random())*cfg.impactRadius;
    } else {
      do {
        angle=random()*Math.PI*2;
        r=Math.sqrt(random())*cfg.radius;
      } while(random()>cfg.distantDensity+(1-cfg.distantDensity)*Math.exp(-Math.pow(r/cfg.nearRadius,4)));
    }
    const x = Math.cos(angle)*r, z = Math.sin(angle)*r;
    const s=random(), q=random(), noise=random(), glint=random();
    const relief = cfg.relief*(0.5+0.25*Math.sin(x*0.53+z*0.23)+0.25*Math.cos(z*0.66-x*0.17));
    // Relief/depth vanish at the exact impact centre, matching the shared contact height.
    const centre = 1-Math.exp(-r*r*0.6);
    const y = heightAt(x,z)+cfg.thickness+centre*(relief-noise*cfg.grainDepth);
    positions.set([x,y,z],i*3);
    seeds.set([s,q,noise,glint],i*4);
    captured[i] = r<cfg.impactRadius ? 1:0;
    affectedCount+=captured[i];
    const force = Math.pow(Math.max(0,1-r/cfg.impactRadius),0.55);
    const speed = cfg.radialSpeed*(0.04+Math.pow(q,1.6)*1.4)*force;
    const kick = cfg.kick*(s>0.73?0.85+noise*0.55:0.18+s*0.65)*force;
    const height = t => (kick+cfg.gravity/cfg.airDrag)*(1-Math.exp(-cfg.airDrag*t))/cfg.airDrag-cfg.gravity*t/cfg.airDrag;
    let low=0,high=8;
    for(let j=0;j<24;j++){const mid=(low+high)/2;if(height(mid)>0)low=mid;else high=mid;}
    motions.set([speed,kick,force,(low+high)/2],i*4);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
  geometry.setAttribute('aSeed',new THREE.BufferAttribute(seeds,4));
  geometry.setAttribute('aMotion',new THREE.BufferAttribute(motions,4));
  geometry.setAttribute('aCapture',new THREE.BufferAttribute(captured,1));
  geometry.setAttribute('aImpactOnly',new THREE.BufferAttribute(impactOnly,1));
  const chain = INTRO_CONFIG.transition, impact = INTRO_VISUAL.impact;
  const material = new THREE.ShaderMaterial({
    vertexShader:VERT,fragmentShader:FRAG,
    uniforms:{
      uTime:{value:0},uHit:{value:-1},uGrow:{value:0},uAfterCrown:{value:0},uScale:{value:600},
      uImpact:{value:new THREE.Vector4(cfg.impactRadius,cfg.gravity,cfg.airDrag,cfg.groundFriction)},
      uChain:{value:new THREE.Vector4(chain.vortexStart,chain.vortexReady,impact.rotation,cfg.vortexBlend)},
      uSnow:{value:new THREE.Vector4(cfg.relief,cfg.breatheAmplitude,cfg.twinkleHz,cfg.twinkleStrength)},
      uSize:{value:new THREE.Vector2(...cfg.size)},uMaxPixels:{value:cfg.maxPixels},
      uCrater:{value:cfg.craterDepth},uTreeBase:{value:TREE_BASE_Y},uTreeHeight:{value:TREE_HEIGHT},
      uGroundY:{value:TREE_BASE_Y+snowContactHeight()},
      uArms:{value:impact.arms},uTurns:{value:impact.turns},
      uWhite:{value:new THREE.Color(cfg.white)},uBlue:{value:new THREE.Color(cfg.blue)},
      uOpacity:{value:cfg.opacity},uBrightness:{value:cfg.brightness},
      uRestOpacity:{value:cfg.restingOpacity},uImpactOpacity:{value:cfg.impactOpacity},uRestSize:{value:cfg.restingSize},
      uFade:{value:new THREE.Vector2(cfg.distantFadeStart,cfg.distantFadeEnd)},
    },
    transparent:true,depthWrite:false,blending:THREE.NormalBlending,
  });
  const points = new THREE.Points(geometry,material);
  points.name='ground-particle-snow';
  points.frustumCulled=false; // Shader-displaced particles exceed the static bounds.
  scene.add(points);
  return {
    update(frame,camera,renderer) {
      const u=material.uniforms;
      u.uTime.value=frame.time;u.uHit.value=frame.impactAge;
      u.uGrow.value=frame.grow;u.uAfterCrown.value=frame.afterCrown;
      u.uScale.value=renderer.domElement.height/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
    },
    get state(){return {count,mobile,affectedCount,impactAge:material.uniforms.uHit.value,contactHeight:snowContactHeight()};},
  };
}
