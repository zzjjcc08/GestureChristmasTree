// Cinematic follow only. The star, sky and post-contact timeline remain untouched.
// References: camera-controls SmoothDamp (MIT), Three.js lookAhead example (MIT).
// This controller uses an exact critically damped step, not a new dependency.
import { INTRO_CONFIG, TREE_BASE_Y } from './config.js';
import { sampleIntro } from './intro.js';

const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => { const t = clamp(x); return t*t*t*(t*(t*6-15)+10); };
const add = (a,b) => a.map((x,i)=>x+b[i]);
const sub = (a,b) => a.map((x,i)=>x-b[i]);
const scale = (a,s) => a.map(x=>x*s);
const mix = (a,b,t) => a.map((x,i)=>x+(b[i]-x)*t);
const dot = (a,b) => a.reduce((s,x,i)=>s+x*b[i],0);
const unit = a => scale(a,1/Math.max(1e-8,Math.hypot(...a)));
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

function spring(position, velocity, target, time, maxSpeed, dt) {
  const omega = 2 / Math.max(0.001, time);
  let error = sub(position,target);
  const length = Math.hypot(...error), limit = maxSpeed*time;
  if(length>limit) error=scale(error,limit/length);
  const anchor=sub(position,error), decay=Math.exp(-omega*dt);
  const c=add(velocity,scale(error,omega));
  const next=add(anchor,scale(add(error,scale(c,dt)),decay));
  const nextVelocity=scale(sub(velocity,scale(c,omega*dt)),decay);
  return [next,nextVelocity];
}

export function createIntroCamera(config = INTRO_CONFIG) {
  const settings=config.cameraFollow;
  const first=sampleIntro(0,config);
  let position, target, positionVelocity, targetVelocity, starVelocity, previousTime;
  let aspect=1, fov=44;

  function desired(frame) {
    const follow=smooth((frame.time-settings.trackingStart)/settings.trackingDuration);
    const strength=settings.entryFollowStrength+(1-settings.entryFollowStrength)*follow;
    const dolly=settings.dollyAmount*Math.sin(clamp(frame.descentTime/config.fall)*Math.PI)**2;
    const cameraPosition=mix(first.cameraPosition,frame.cameraPosition,strength);
    cameraPosition[2]-=dolly;
    const forward=unit(sub(frame.cameraTarget,frame.cameraPosition));
    const right=unit(cross(forward,[0,1,0])), up=cross(right,forward);
    const subject=frame.cameraSubject;
    const distance=Math.max(4,dot(sub(subject,cameraPosition),forward));
    const halfHeight=distance*Math.tan(fov*Math.PI/360);
    const anchor=settings.screenAnchor;
    let lead=scale(starVelocity,settings.leadTime*follow);
    const leadLength=Math.hypot(...lead);
    if(leadLength>settings.maxLeadDistance) lead=scale(lead,settings.maxLeadDistance/leadLength);
    const focus=add(subject,lead);
    focus[1]=Math.max(TREE_BASE_Y,focus[1]);
    const offset=add(scale(right,(anchor[0]*2-1)*halfHeight*aspect),scale(up,(1-anchor[1]*2)*halfHeight));
    const environmentFocus=[config.startX,config.startHeight,0];
    const environmentHalfHeight=dot(sub(environmentFocus,first.cameraPosition),forward)*Math.tan(fov*Math.PI/360);
    // 入场定格画面单独取景：让流星从右上角沿对角线划到 entryAnchor 附近，再交给跟随。
    const entry=(aspect<1 && settings.entryAnchorPortrait) || settings.entryAnchor || anchor;
    const environmentOffset=add(scale(right,(entry[0]*2-1)*environmentHalfHeight*aspect),scale(up,(1-entry[1]*2)*environmentHalfHeight));
    const environmentTarget=sub(environmentFocus,environmentOffset);
    let cameraTarget=mix(environmentTarget,sub(focus,offset),follow);
    if(target && follow>.99){
      // Small screen errors are tolerated; soft zone increases pursuit continuously.
      const error=sub(cameraTarget,target);
      for(const [axis,basis,extent] of [[0,right,halfHeight*aspect*2],[1,up,halfHeight*2]]){
        const component=dot(error,basis), screenError=Math.abs(component)/extent;
        const gain=smooth((screenError-settings.deadZone[axis])/settings.softZone[axis]);
        cameraTarget=sub(cameraTarget,scale(basis,component*(1-gain)));
      }
    }
    return {cameraPosition,cameraTarget};
  }

  function reset(viewAspect=1, viewFov=44) {
    aspect=viewAspect; fov=viewFov; previousTime=0;
    positionVelocity=[0,0,0];targetVelocity=[0,0,0];starVelocity=[0,0,0];
    target=undefined;
    const initial=desired(first);
    position=initial.cameraPosition; target=initial.cameraTarget;
  }

  function update(frame, viewAspect=aspect, viewFov=fov) {
    aspect=viewAspect; fov=viewFov;
    if(previousTime===undefined || frame.time<previousTime) reset(aspect,fov);
    // Small substeps keep spring/lead behaviour comparable at 30/60/120 Hz.
    const blendEnd = frame.boundaries.contact + settings.landingBlendDuration;
    const until = Math.min(frame.time, blendEnd);
    while(previousTime<until-1e-9) {
      const dt=Math.min(1/120,until-previousTime);
      const current=sampleIntro(previousTime+dt,config,frame.boundaries);
      const before=sampleIntro(previousTime,config,frame.boundaries);
      const velocity=scale(sub(current.cameraSubject,before.cameraSubject),1/dt);
      starVelocity=mix(starVelocity,velocity,1-Math.exp(-dt/settings.velocitySmoothTime));
      const goal=desired(current);
      [position,positionVelocity]=spring(position,positionVelocity,goal.cameraPosition,settings.positionSmoothTime,settings.maxPositionSpeed,dt);
      [target,targetVelocity]=spring(target,targetVelocity,goal.cameraTarget,settings.targetSmoothTime,settings.maxTargetSpeed,dt);
      previousTime+=dt;
    }
    // Follow through contact, then ease into the ground shot while the spring is still moving.
    const weight = 1 - smooth((frame.time - frame.boundaries.contact) / settings.landingBlendDuration);
    return { cameraPosition: mix(frame.cameraPosition, position, weight),
      followPosition: position, followTarget: target, followWeight: weight };
  }
  return {reset,update};
}
