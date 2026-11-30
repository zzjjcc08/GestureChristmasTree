import * as THREE from 'three';
import { AURORA, WINTER_LANDSCAPE } from './config.js';

// Curtain/rib shading adapted from Aurora Noël and fold concentration from
// Borealis (both MIT). See THIRD_PARTY_NOTICES.md. The enclosing world-space
// sky, camera integration and localized violet band are local implementations.
// Kept as a diagnostic API: light is always on, independent of intro phase.
export function auroraReveal() { return 1; }

export function createAurora(scene) {
  // Fixed environment, never parented to or repositioned by the camera.
  const uniforms = {
    uTime:{value:0},
    uFloor:{value:new THREE.Vector2(AURORA.floorHeight,AURORA.floorFeather)},
    uLowArc:{value:new THREE.Vector3(AURORA.lowArcDepth,AURORA.lowArcAngle,AURORA.lowArcWidth)},
    uHeight:{value:AURORA.baseHeight}, uRise:{value:AURORA.layerRise},
    uSpan:{value:AURORA.height}, uSway:{value:AURORA.sway},
    uLayers:{value:AURORA.layers}, uIntensity:{value:AURORA.intensity},
    uVioletMix:{value:AURORA.violetMix}, uContrast:{value:AURORA.beamContrast},
    uFolds:{value:AURORA.folds}, uFine:{value:AURORA.fine},
    uDecay:{value:AURORA.decay}, uRim:{value:AURORA.rim},
    uSpeed:{value:AURORA.speed}, uFlow:{value:AURORA.flowSpeed},
    uAtmosphere:{value:AURORA.atmosphere},
    uMint:{value:new THREE.Color(AURORA.mint)},
    uBlue:{value:new THREE.Color(AURORA.blue)},
    uViolet:{value:new THREE.Color(AURORA.violet)},
    uTop:{value:new THREE.Color()}, uMid:{value:new THREE.Color()},
    uBottom:{value:new THREE.Color()},
    uHorizonHaze:{value:new THREE.Color(WINTER_LANDSCAPE.horizonHaze)},
    uHorizonHazeStrength:{value:WINTER_LANDSCAPE.horizonHazeStrength},
  };
  const material=new THREE.ShaderMaterial({
    uniforms,side:THREE.BackSide,depthWrite:false,depthTest:false,
    vertexShader:`varying vec3 vSky;
      void main(){vSky=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`precision highp float;
      varying vec3 vSky;
      uniform float uTime,uHeight,uRise,uSpan,uSway,uLayers;
      uniform float uIntensity,uVioletMix,uContrast,uFolds,uFine,uDecay,uRim;
      uniform float uSpeed,uFlow,uAtmosphere;
      uniform vec3 uMint,uBlue,uViolet,uTop,uMid,uBottom;
      uniform vec3 uHorizonHaze;
      uniform float uHorizonHazeStrength;
      uniform vec3 uLowArc;
      uniform vec2 uFloor;
      // Periodic angular noise keeps the all-around sky seam continuous.
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);}
      float angularNoise(float a,float scale,float t){return noise(vec2(cos(a),sin(a))*scale+vec2(t,t*.31));}
      float fbm(float a,float t){float v=0.,s=1.,w=.5;
        for(int j=0;j<4;j++){v+=w*angularNoise(a,s,t);s*=2.;w*=.5;}return v/.9375;}
      float warp(float a,float t,float id){return a+.18*angularNoise(a,1.6,t*.09+id*5.);}
      void main(){
        vec3 p=normalize(vSky);
        float angle=atan(p.x,-p.z),t=uTime*uSpeed;
        vec3 night=mix(uBottom,uMid,smoothstep(-.65,.12,p.y));
        night=mix(night,uTop,smoothstep(.18,.85,p.y));
        float haze=smoothstep(-.25,.015,p.y)*(1.-smoothstep(.015,.24,p.y));
        night=mix(night,uHorizonHaze,haze*uHorizonHazeStrength);
        vec3 curtains=vec3(0.);
        for(int i=0;i<4;i++){
          float id=float(i);if(id>=uLayers)break;
          float flow=angle-t*uFlow;
          // Boundary shape is fixed in space; only light inside it flows.
          float arc=2.*sin((angle-uLowArc.y)*.5);
          float dip=uLowArc.x*exp(-pow(arc/uLowArc.z,2.));
          float edge=uHeight+id*uRise-dip
            +uSway*(.55*sin(3.*angle+id*.9)
                    +.45*sin(5.*angle+id*1.5));
          float h=(vSky.y-edge)/uSpan;
          float w=warp(flow,t,id)+.018*sin(h*5.+14.*sin(flow)+id);
          float dw=warp(flow+.01,t,id)-warp(flow,t,id);
          float fold=clamp(.01/max(abs(dw),.0025),0.,3.5);
          float grain=pow(.12+.88*angularNoise(w,uFolds,id*5.3+t*.025),1.8);
          // Only reduce the strongest bright/dark contrast; retain the beams.
          float ribs=mix(.36,grain,uContrast);
          float fine=angularNoise(w,uFine,h*7.+t*.09);
          float vein=.5+.5*sin(63.*sin(w)+id*7.);
          float reach=mix(.50,1.55,fbm(w*1.,t*.06+id*9.));
          float rays=smoothstep(-.065,.075,h)*exp(-max(h,0.)*uDecay/reach);
          float band=exp(-abs(h)*25.);
          float variation=.38+.62*fbm(flow,t*.09+id*9.);
          float body=rays*(.045+1.8*ribs*mix(.35,1.,vein))*(.80+.20*fold);
          vec3 shade=mix(uMint,uBlue,smoothstep(.01,.24,h));
          vec3 light=shade*(body+band*uRim*(.40+.60*fine));
          // A faint violet arc confined to the upper/side curtain, not a tint wash.
          float violetArc=exp(-pow((h-.27)/.10,2.))
            *pow(.5+.5*cos(flow+.55),8.);
          light+=uViolet*violetArc*uVioletMix;
          light+=uMint*exp(-abs(h)*20.)*.025;
          float envelope=1.-smoothstep(.65,1.,h);
          curtains+=light*variation*envelope/(1.+id*.48);
        }
        vec3 air=mix(uMint,uBlue,.25)*exp(-pow((vSky.y-uHeight-10.)/35.,2.))*uAtmosphere;
        // Spatial boundary, never a timeline fade. All aurora light lives above
        // the same fixed world height, including atmospheric/violet accents.
        float highSky=smoothstep(uFloor.x,uFloor.x+uFloor.y,vSky.y);
        vec3 light=(curtains*uIntensity+air)*highSky;
        gl_FragColor=vec4(night+vec3(1.)-exp(-light),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const sky=new THREE.Mesh(new THREE.SphereGeometry(AURORA.radius,96,48),material);
  sky.name='aurora-sky-dome';sky.renderOrder=-1000;sky.frustumCulled=false;
  scene.add(sky);
  function reset(){uniforms.uTime.value=0;}
  return {
    reset,
    setTheme(theme){
      uniforms.uTop.value.set(theme.bgTop);uniforms.uMid.value.set(theme.bgMid);
      uniforms.uBottom.value.set(theme.bgBot);
    },
    get state(){return {reveal:1,time:uniforms.uTime.value,visible:sky.visible,worldMatrix:sky.matrixWorld.toArray(),radius:AURORA.radius,floorHeight:AURORA.floorHeight};},
    update(frame){
      uniforms.uTime.value=frame.time;
    },
  };
}
