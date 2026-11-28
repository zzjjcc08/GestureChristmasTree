import * as THREE from 'three';
import { TREE_BASE_Y, TREE_HEIGHT, INTRO_VISUAL, INTRO_CONFIG } from './config.js';

const ease = (x) => { const t = Math.max(0, Math.min(1, x)); return t*t*(3-2*t); };

// Overlapping wind-shaped drifts and sparse outskirts, without a shared disc edge.
function snowDeposit() {
  const cfg = INTRO_VISUAL.groundSnow;
  const gaussian = () => Math.sqrt(-2*Math.log(Math.max(0.0001,Math.random())))*Math.cos(Math.random()*Math.PI*2);
  const drifts = [[-3,-1,2.7,1.8],[2,2,2.2,2.9],[-1,4,3.4,1.7],[4,-3,2.4,2],[-4,-3,2.8,2.1]];
  const drift=drifts[Math.floor(Math.random()*drifts.length)];
  const scattered=Math.random()<0.28;
  const x=(scattered?gaussian()*5:drift[0]+gaussian()*drift[2])*cfg.spread;
  const z=(scattered?gaussian()*4.3:drift[1]+gaussian()*drift[3])*cfg.spread;
  const a=Math.atan2(z,x);
  const edge=1+cfg.edgeVariation*(0.55*Math.sin(a*3+0.8)+0.3*Math.sin(a*5-1.2)+0.15*Math.cos(a*9));
  return [a,Math.hypot(x,z)*edge];
}

// Pure motion sampler shared by rendering and contact-frame verification.
export function sampleImpactMotion(hit, r, s, q, cfg=INTRO_VISUAL.impact, chain=INTRO_CONFIG.transition) {
  const age = Math.max(0,hit-chain.burst);
  const high = s > 1-cfg.highFraction;
  const nearContact = r < cfg.radius*0.4;
  // The centre responds immediately; only the surrounding snow contracts.
  const compression = ease(hit/chain.compress)*cfg.contraction*(nearContact?0.1:1)*Math.exp(-age*7);
  const force = 0.5+0.5*Math.pow(Math.max(0,1-r/cfg.radius),0.5);
  const kick = cfg.kick*(high?0.75+q*0.45:0.16+s*0.75)*force;
  const travel = (1-Math.exp(-age*cfg.drag))/cfg.drag;
  const splash = travel*cfg.horizontalSpeed*(0.4+q*0.9)*force*(high?0.75:1);
  const delay = high?cfg.highVortexDelay:0;
  const vortex = ease((hit-chain.vortexStart-delay)/(chain.vortexReady-chain.vortexStart));
  return { radius:r*(1-compression)+splash,
    airborne:Math.max(0,kick*age-0.5*cfg.gravity*age*age)*(1-vortex),
    vortex, age, high };
}

// The same deposited crystals are displaced at contact, fall back, then spiral in.
export function createIntroSnow(scene) {
  const cfg = INTRO_VISUAL.impact;
  const positions = new Float32Array(cfg.count * 3);
  const seeds = new Float32Array(cfg.count * 4);
  const brightness = new Float32Array(cfg.count);
  const phases = Float32Array.from({length:cfg.count},()=>Math.random()*Math.PI*2);
  const soft = Float32Array.from({length:cfg.count},()=>Math.random()<INTRO_VISUAL.groundSnow.softFraction?1:0);
  const sizes = Float32Array.from({length: cfg.count}, () => 1.6 + Math.pow(Math.random(), 3) * 6.5);
  for (let i = 0; i < cfg.count; i++) {
    const [a,r]=snowDeposit();
    seeds[i * 4] = a;
    seeds[i * 4 + 1] = r;
    seeds[i * 4 + 2] = Math.random();
    seeds[i * 4 + 3] = Math.random();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aBrightness', new THREE.BufferAttribute(brightness, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aSoft', new THREE.BufferAttribute(soft, 1));
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uGround: {value:1}, uSoftSize: {value:INTRO_VISUAL.groundSnow.softSize}, uDpr: { value: Math.min(devicePixelRatio, 2) } },
    vertexShader: `
      attribute float aBrightness, aSize, aPhase, aSoft;
      uniform float uTime, uDpr, uGround, uSoftSize;
      varying float vLight, vSoft;
      void main() {
        vSoft = aSoft*uGround;
        float glint=pow(0.5+0.5*sin(uTime*(2.0+sin(aPhase))+aPhase),12.0);
        vLight = aBrightness * mix(0.78+0.22*glint,1.0,vSoft);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float size=mix(aSize*(0.8+vLight),uSoftSize,vSoft);
        gl_PointSize = clamp(size*uDpr*20.0/max(1.0,-mv.z),1.0,mix(12.0,30.0,vSoft));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uOpacity;
      varying float vLight, vSoft;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p); if(d > 0.5) discard;
        float core = exp(-d*d*55.0);
        float rays = exp(-abs(p.x)*48.0-abs(p.y)*9.0) + exp(-abs(p.y)*48.0-abs(p.x)*9.0);
        float bed=exp(-d*d*16.0)*0.13;
        float shape=mix(core+rays*0.35,bed,vSoft);
        gl_FragColor = vec4(mix(vec3(0.64,0.84,1.0),vec3(1.0),min(vLight,0.9)), shape*vLight*uOpacity);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);
  return {
    update(frame) {
      const t = frame.time, hit = frame.impactAge;
      const snow = INTRO_VISUAL.groundSnow;
      const chain = INTRO_CONFIG.transition;
      material.uniforms.uTime.value = t;
      material.uniforms.uGround.value = 1-ease(Math.max(0,hit)/0.32);
      material.uniforms.uOpacity.value = ease(t / 3.5)*(1-ease((frame.grow-0.8)/0.2));
      points.visible = material.uniforms.uOpacity.value > 0.001;
      if (!points.visible) return;
      for(let i=0; i<cfg.count; i++) {
        const a = seeds[i*4], r = seeds[i*4+1], s = seeds[i*4+2], q = seeds[i*4+3];
        const motion = sampleImpactMotion(hit,r,s,q);
        const {age,vortex} = motion;
        const blastRadius = motion.radius;
        const groundRadius = 0.35+Math.sqrt(q)*cfg.radius*1.25;
        const spiralAngle = (i%cfg.arms)*Math.PI*2/cfg.arms + groundRadius/cfg.radius*Math.PI*2*cfg.turns;
        // Unwrap angles to the nearest spiral arm; no teleport or angular flip.
        const offset = Math.atan2(Math.sin(spiralAngle-a), Math.cos(spiralAngle-a));
        const turn = Math.max(0,hit-chain.vortexStart)*cfg.rotation;
        const radius = blastRadius*(1-vortex)+groundRadius*vortex;
        const angle = a+offset*vortex+turn*vortex+(s-0.5)*0.12;
        const airborne = motion.airborne;
        const deposited = s<snow.settledFraction?1:ease((t-q*snow.depositionTime)/(1.2+s*1.5));
        const deposit = (1-deposited)*(0.5+q*2.2);
        const x=Math.cos(a)*r, z=Math.sin(a)*r;
        const drifts=0.5+0.25*Math.sin(x*0.55+z*0.22)+0.25*Math.cos(z*0.7-x*0.16);
        const relief = snow.relief*(0.45+0.55*drifts)*Math.exp(-r*r/180);
        const born = 0.08+q*0.87;
        const lift = ease((frame.grow-born+0.16)/0.24)*vortex;
        const h = q*0.97, treeRadius=(1-h)*5.35*(0.8+0.2*s);
        const treeAngle=a+turn;
        positions[i*3] = Math.cos(angle)*radius*(1-lift)+Math.cos(treeAngle)*treeRadius*lift;
        positions[i*3+1] = TREE_BASE_Y+0.045+deposit+relief*(1-vortex)+airborne+lift*h*TREE_HEIGHT;
        positions[i*3+2] = Math.sin(angle)*radius*(1-lift)+Math.sin(treeAngle)*treeRadius*lift;
        const contact = hit<0?0:hit*Math.exp(-hit*16)*8;
        positions[i*3+1]+=contact*(0.5+s);
        const patch = 0.4+0.6*(0.5+0.5*Math.sin(a*3+r*0.8)*Math.cos(a*2-r*0.4));
        const quiet = snow.baseBrightness*deposited*(0.7+0.3*patch)*(0.65+0.35*Math.exp(-r*r/95));
        const struck = ease(Math.max(0,hit)/0.035);
        brightness[i] = (0.3+0.7*s)*(1-0.45*lift)*(quiet+(1-quiet)*struck);
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.aBrightness.needsUpdate = true;
    },
  };
}
