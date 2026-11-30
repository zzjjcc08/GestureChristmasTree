// One clock directs the same star, camera, sea and gathering particles.
// This module is independent of WebGL so boundaries can be checked numerically.
import { INTRO_CONFIG, GROUND_SNOW, WINTER_LANDSCAPE, TREE_STYLE, TREE_BASE_Y, TREE_HEIGHT, TREE_BASE_R } from './config.js';

const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => { const t = clamp(v); return t * t * t * (t * (t * 6 - 15) + 10); };
const mix = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

// Arc-length lookup is cached: short smooth departure, then constant travel speed.
let pathCache;
function descentTable(config) {
  const key = `${config.startHeight},${config.startX},${config.curve}`;
  if (pathCache?.key === key) return pathCache;
  const lengths = [0]; let previous = descentPosition(0, config);
  for (let i=1;i<=256;i++) {
    const point=descentPosition(i/256,config);
    lengths.push(lengths[i-1]+Math.hypot(...point.map((v,j)=>v-previous[j])));
    previous=point;
  }
  return pathCache={key,lengths,total:lengths[256]};
}
export function sampleDescent(progress, config = INTRO_CONFIG) {
  const u = clamp(progress);
  const ramp = Math.min(0.3,Math.max(0.01,config.departure/config.fall));
  // Integrated smoothstep velocity: zero acceleration at both ends of the ramp.
  const x=clamp(u/ramp);
  const distance=(u<ramp?ramp*(x*x*x-0.5*x*x*x*x):u-ramp*0.5)/(1-ramp*0.5);
  const {lengths,total}=descentTable(config); const target=distance*total;
  let low=0,high=256;
  while(high-low>1){const mid=(low+high)>>1;if(lengths[mid]<target)low=mid;else high=mid;}
  return (low+(target-lengths[low])/(lengths[high]-lengths[low]))/256;
}

function descentPosition(fall, config) {
  return [(1-fall)*config.startX+Math.sin(fall*Math.PI)*config.curve,
    mix(config.startHeight,TREE_BASE_Y,fall),-Math.sin(fall*Math.PI)*2];
}

// 流星入场：从画外高速斜向飞入，沿一条平滑弧线减速并入下落主轨迹。
// 起点由“入场速度 + 接轨点状态”反推（匀变速的梯形公式），保证整段是一条不打弯的弧线；
// 接轨处位置、速度、加速度都与下落轨迹一致。镜头跟随的也是这条轨迹。
function incomingPosition(t, config) {
  const e=config.entry, duration=e.join-e.start;
  const u=clamp((t-e.start)/duration);
  const at=time=>descentPosition(sampleDescent((time-config.emerge)/config.fall,config),config);
  const end=at(e.join), before=at(e.join-0.001), after=at(e.join+0.001);
  const velocity=end.map((_,i)=>(after[i]-before[i])/0.002);
  const acceleration=end.map((v,i)=>(after[i]-2*v+before[i])/0.000001);
  return end.map((p,i)=>{
    const a=e.startPosition ? e.startPosition[i] : p-(e.startVelocity[i]+velocity[i])*duration/2;
    const b=e.startVelocity[i]*duration;
    const d=p-a-b, v=velocity[i]*duration-b, acc=acceleration[i]*duration*duration;
    const c3=10*d-4*v+acc/2, c4=-15*d+7*v-acc, c5=6*d-3*v+acc/2;
    return a+b*u+c3*u**3+c4*u**4+c5*u**5;
  });
}

export function introBoundaries(config = INTRO_CONFIG) {
  const revealed = config.emerge;
  const landed = revealed + config.fall;
  // Solve the actual trajectory against the top of the deposited snow.
  const contactProgress = 1-(GROUND_SNOW.thickness-WINTER_LANDSCAPE.groundDrop)/(config.startHeight-TREE_BASE_Y);
  let low=0, high=1;
  for(let i=0;i<32;i++){const mid=(low+high)/2;if(sampleDescent(mid,config)<contactProgress)low=mid;else high=mid;}
  const contact = revealed + (low+high)/2*config.fall;
  const pullback = landed + config.landing;
  const rise = contact + config.transition.lift;
  const crowned = landed + config.transition.crown;
  return { revealed, contact, landed, pullback, rise, crowned, end: landed + config.transition.finish };
}

// 只取主星位置（拖尾光带逐点回溯用）：与 sampleIntro 的 starPosition 完全一致。
export function starPositionAt(time, config = INTRO_CONFIG, boundaries = introBoundaries(config)) {
  const b = boundaries, t = Math.max(0, time);
  if (t >= b.rise) {
    const p = clamp((t - b.rise) / (b.crowned - b.rise));
    const grow = 0.25 * p + 0.75 * (0.5 - 0.5 * Math.cos(p * Math.PI));
    const radius = TREE_BASE_R * TREE_STYLE.spiralRadius, angle = grow * Math.PI * 2 * TREE_STYLE.turns;
    const opening = smooth(grow / config.spiralOpen);
    return [Math.cos(angle) * (1 - grow) * radius * opening,
      TREE_BASE_Y + grow * (TREE_HEIGHT + 0.52), Math.sin(angle) * (1 - grow) * radius * opening];
  }
  if (t >= b.landed) return [0, TREE_BASE_Y, 0];
  if (t < config.entry.join) return incomingPosition(t, config);
  return descentPosition(sampleDescent(clamp((t - b.revealed) / config.fall), config), config);
}

export function sampleIntro(time, config = INTRO_CONFIG) {
  const b = introBoundaries(config);
  const t = Math.max(0, time);
  const descentTime = Math.max(0,t-b.revealed);
  const progress = clamp(descentTime / config.fall);
  const fall = sampleDescent(progress, config);
  const pullback = smooth((t - b.pullback) / config.pullback);
  const hit = t - b.contact;
  const p = clamp((t - b.rise) / (b.crowned - b.rise));
  // Keep the original slow spiral and its pace through the middle of the tree.
  const grow = 0.25 * p + 0.75 * (0.5 - 0.5 * Math.cos(p * Math.PI));
  const radius = TREE_BASE_R * TREE_STYLE.spiralRadius;
  const landing = [0, TREE_BASE_Y, 0];
  const falling = descentPosition(fall, config);
  const cameraSubject=t<config.entry.join ? incomingPosition(t,config) : falling;
  const entryU=clamp((t-config.entry.start)/(config.entry.join-config.entry.start));
  const tremor=config.entry.jitterAmplitude*Math.sin(entryU*Math.PI)**4;
  const flightPosition=cameraSubject.map((v,i)=>v+tremor*(
    Math.sin((t-config.entry.start)*config.entry.jitterHz*6.283+i*1.8)
    +0.3*Math.sin((t-config.entry.start)*config.entry.jitterHz*10.7+i*2.1)));
  const angle = grow * Math.PI * 2 * TREE_STYLE.turns;
  const opening = smooth(grow / config.spiralOpen);
  const spiral = [Math.cos(angle) * (1 - grow) * radius * opening,
    TREE_BASE_Y + grow * (TREE_HEIGHT + 0.52), Math.sin(angle) * (1 - grow) * radius * opening];
  const starPosition = t < b.landed ? flightPosition : t < b.rise ? landing : spiral;
  // Only the camera brakes: the star keeps its impact speed independently.
  const brake = config.cameraBrakeStart;
  const brakeT = clamp((progress-brake)/(1-brake));
  const brakeStart = sampleDescent(brake, config);
  const tangent = (sampleDescent(brake+0.00001,config)-sampleDescent(brake-0.00001,config))/0.00002*(1-brake);
  // Hermite continuation matches incoming speed, then stops the camera only.
  const cameraFall = progress<=brake ? fall
    : (2*brakeT**3-3*brakeT**2+1)*brakeStart
      +(brakeT**3-2*brakeT**2+brakeT)*tangent+(-2*brakeT**3+3*brakeT**2);
  const cameraPath = descentPosition(cameraFall, config);
  const follow = [cameraPath[0]*0.58+2,
    cameraPath[1]+3.6-config.cameraOpeningDrop*(1-smooth(progress)),cameraPath[2]+16.5];
  const followTarget = [cameraPath[0]*config.cameraHorizontalFollow+Math.sin(cameraFall*Math.PI)*1.5,
    cameraPath[1]-0.6-(1-cameraFall)*3,cameraPath[2]];
  // First reveal the ground vortex, then climb/back away with tree assembly.
  // The fixed high aurora enters the frustum as a consequence of this path.
  const ascent = smooth(grow);
  const groundPosition = mix3(follow, config.cameraGroundPosition, pullback);
  const groundTarget = mix3(followTarget, config.cameraGroundTarget, pullback);
  const cameraPosition = mix3(groundPosition, config.cameraFinalPosition, ascent);
  const cameraTarget = mix3(groundTarget, config.cameraFinalTarget, ascent);
  const phase = t < b.revealed ? 'emerge' : t < b.landed ? 'fall' : t < b.pullback ? 'landing'
    : t < b.rise ? 'pullback' : t < b.crowned ? 'rise' : t < b.end ? 'settle' : 'ready';
  return {
    time: t, descentTime, starReveal: smooth((t-config.entry.start)/config.entry.revealDuration), phase, active: t < b.end, boundaries: b,
    starFlying: t>=config.entry.start && t<b.landed,
    cameraSubject, starPosition, cameraPosition, cameraTarget, grow,
    impactAge: hit,
    vortex: smooth((hit - config.transition.vortexStart) / (config.transition.vortexReady-config.transition.vortexStart)),
    seaReveal: smooth((hit - 1.0) / 4.5),
    dustPresence: smooth((hit - 1.1) / 2.1),
    afterCrown: Math.max(0, t - b.crowned),
  };
}
