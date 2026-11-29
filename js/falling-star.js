import * as THREE from 'three';
import { FALLING_STAR as cfg, STAR_STYLE, INTRO_CONFIG } from './config.js';

// Project-local implementation: independent attributes, orbit drift and lifetime envelopes.
// References (concepts only, no third-party code copied): see MODIFICATIONS.md.
export function createFallingStar(root, starTexture) {
  const group = new THREE.Group(); root.add(group);
  const coreMat = new THREE.SpriteMaterial({ map: starTexture, color: STAR_STYLE.core, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending, opacity: cfg.coreOpacity });
  const core = new THREE.Sprite(coreMat); group.add(core);
  const haloMat = coreMat.clone(); haloMat.color.set(STAR_STYLE.halo);
  const halo = new THREE.Sprite(haloMat); group.add(halo);
  const orbitCount = cfg.innerCount + cfg.outerCount, count = orbitCount + cfg.trailCapacity;
  const positions = new Float32Array(count*3), sizes = new Float32Array(count), alphas = new Float32Array(count);
  const phases = Float32Array.from({length:count},()=>Math.random()*Math.PI*2);
  const random = Float32Array.from({length:count*4},()=>Math.random());
  const velocity = new Float32Array(cfg.trailCapacity*3), age = new Float32Array(cfg.trailCapacity);
  const lifetime = new Float32Array(cfg.trailCapacity); age.fill(100);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
  geometry.setAttribute('aSize',new THREE.BufferAttribute(sizes,1));
  geometry.setAttribute('aAlpha',new THREE.BufferAttribute(alphas,1));
  geometry.setAttribute('aPhase',new THREE.BufferAttribute(phases,1));
  const material = new THREE.ShaderMaterial({
    uniforms:{uGold:{value:new THREE.Color(STAR_STYLE.particle)},uGlint:{value:new THREE.Color(STAR_STYLE.glint)},uTime:{value:0},uFade:{value:1},uHz:{value:cfg.twinkleHz},uDpr:{value:Math.min(devicePixelRatio,2)}},
    vertexShader:`attribute float aSize, aAlpha, aPhase;
      uniform float uTime,uHz,uDpr; varying float vAlpha,vFlash,vTint;
      void main(){
        float wave=0.5+0.5*sin(uTime*uHz*6.283*(0.65+0.35*sin(aPhase))+aPhase);
        vFlash=pow(wave,14.0); vAlpha=aAlpha*(0.5+0.22*wave+0.28*vFlash);
        vTint=0.5+0.5*sin(aPhase*3.7);
        vec4 mv=modelViewMatrix*vec4(position,1.0);
        gl_PointSize=clamp(aSize*(0.85+vFlash*0.8)*uDpr*23.0/max(1.0,-mv.z),0.7,12.0);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`uniform vec3 uGold,uGlint; uniform float uFade; varying float vAlpha,vFlash,vTint;
      void main(){vec2 p=gl_PointCoord-0.5;float d=length(p);if(d>0.5||vAlpha<0.001)discard;
        float c=exp(-d*d*65.0);
        float rays=(exp(-abs(p.x)*55.0-abs(p.y)*8.0)+exp(-abs(p.y)*55.0-abs(p.x)*8.0));
        vec3 color=mix(uGold,uGlint,0.25+0.65*vTint);
        gl_FragColor=vec4(color,(c+rays*(0.16+0.5*vFlash))*vAlpha*uFade);
      }`,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry,material); points.frustumCulled=false; root.add(points);
  let cursor=0,budget=0,previous=null;
  const smooth=(x)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
  function reset(){age.fill(100);alphas.fill(0);cursor=0;budget=0;previous=null;group.visible=points.visible=false;}
  reset();
  return { reset, update(frame,dt){
    const t=frame.time,falling=frame.starFlying;
    const reveal=frame.starReveal;
    const fade=(1-smooth((t-frame.boundaries.landed)/0.35))*reveal;
    group.visible=fade>0; points.visible=t<frame.boundaries.landed+cfg.trailLife*1.5;
    if(!points.visible)return;
    const [x,y,z]=frame.starPosition;
    group.position.set(x,y,z); material.uniforms.uTime.value=t;
    core.scale.setScalar(cfg.coreSize*(1+cfg.pulseAmount*Math.sin(t*cfg.pulseHz*Math.PI*2)));
    coreMat.opacity=cfg.coreOpacity*fade*(0.94+0.06*Math.sin(t*19.1)*Math.sin(t*13.7));
    coreMat.rotation=t*cfg.rotationSpeed+Math.sin(t*1.9)*cfg.wobble;
    halo.scale.setScalar(cfg.coreSize*2.6);haloMat.rotation=-t*0.2;
    haloMat.opacity=cfg.haloStrength*fade*(0.85+0.15*Math.sin(t*2.3));
    for(let i=0;i<orbitCount;i++){
      const inner=i<cfg.innerCount, j=i*4, a=phases[i]+t*cfg.orbitSpeed*(0.4+random[j]*1.2)*(i%3===0?-1:1);
      const radius=(inner?cfg.innerRadius:cfg.outerRadius)*(0.3+0.7*random[j+1])*(1+(1-reveal)*2.2);
      const drift=cfg.drift*Math.sin(t*(0.8+random[j+2])+phases[i]*2);
      positions[i*3]=x+Math.cos(a)*radius+drift;
      positions[i*3+1]=y+Math.sin(a*(0.75+random[j+3]*0.5))*radius*0.72+drift*0.5;
      positions[i*3+2]=z+Math.sin(a)*radius*(0.4+0.6*random[j+2]);
      sizes[i]=cfg.particleSize*(inner?1.1+random[j]*2:1.6+random[j]*3.8);
      const particleReveal=reveal*smooth((t-INTRO_CONFIG.entry.start-random[j+2]*0.15)/0.35);
      alphas[i]=(1-smooth((t-frame.boundaries.landed)/0.35))*particleReveal*(inner?0.4:0.6)*(0.4+random[j+3]*0.6);
    }
    if(falling){
      const travel=previous ? [x,y,z].map((v,i)=>(v-previous[i])/Math.max(dt,0.001)) : [0,0,0];
      const speed=Math.hypot(...travel);
      const speedFactor=Math.min(1.45,0.65+speed/16);
      budget+=dt*cfg.emissionRate*speedFactor*(0.92+0.08*Math.sin(t*7.1));
      const n=Math.floor(budget);budget-=n;const prev=previous||[x,y,z];
      for(let k=0;k<n;k++){
        const slot=cursor++%cfg.trailCapacity,i=orbitCount+slot,j=i*4,f=(k+Math.random())/n;
        const scattered=random[j]<cfg.scatterFraction,spread=scattered?cfg.scatterRange:cfg.ribbonSpread;
        for(let axis=0;axis<3;axis++){
          const now=[x,y,z][axis];
          positions[i*3+axis]=prev[axis]+(now-prev[axis])*f+(Math.random()-0.5)*spread;
          velocity[slot*3+axis]=(Math.random()-0.5)*spread*(scattered?2.4:1.2)
            -travel[axis]*cfg.velocityStretch*(0.15+random[j+1]*0.85);
        }
        velocity[slot*3]-=0.35;velocity[slot*3+1]+=0.35;
        age[slot]=dt*(1-f);lifetime[slot]=cfg.trailLife*(0.55+Math.random()*0.65);
        sizes[i]=cfg.particleSize*(scattered?2+Math.random()*4:1+Math.random()*3.5);
      }
    }
    for(let slot=0;slot<cfg.trailCapacity;slot++){
      const i=orbitCount+slot;age[slot]+=dt;
      const life=lifetime[slot]||1,remaining=Math.max(0,1-age[slot]/life);
      alphas[i]=remaining*remaining;
      if(remaining<=0)continue;
      const a=phases[i];
      velocity[slot*3]+=Math.sin(t*2.7+a)*dt*cfg.driftStrength;
      velocity[slot*3+2]+=Math.cos(t*2.1+a)*dt*cfg.driftStrength;
      for(let axis=0;axis<3;axis++){
        velocity[slot*3+axis]*=Math.exp(-dt*0.7);
        positions[i*3+axis]+=velocity[slot*3+axis]*dt;
      }
    }
    previous=[x,y,z];
    geometry.attributes.position.needsUpdate=true;
    geometry.attributes.aSize.needsUpdate=true;geometry.attributes.aAlpha.needsUpdate=true;
  }};
}
