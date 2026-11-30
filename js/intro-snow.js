// Compatibility entry point; the deposited snow and impact now share one GPU system.
import { INTRO_VISUAL, INTRO_CONFIG } from './config.js';
import { createGroundSnow } from './ground-snow.js';
const ease = (x) => { const t = Math.max(0, Math.min(1, x)); return t*t*(3-2*t); };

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

// Kept as the scene entry point; no second burst particle pool.
export function createIntroSnow(scene) { return createGroundSnow(scene); }
