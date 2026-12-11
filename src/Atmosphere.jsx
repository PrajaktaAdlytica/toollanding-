import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'

// A procedural haze layer behind the actual geometry. Cloud density is evaluated
// in the window plane. The factory, mountains and their straight edges stay still.
const vertex = `
  varying vec2 frame;
  void main() {
    frame=vec2(uv.x,1.-uv.y);
    gl_Position=vec4(position.xy, .9999, 1.);
  }`
const fragment = `
  varying vec2 frame;
  uniform float aspect, elapsed, opacity, entrance, mobile;
  float hash(vec2 p) {
    vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    v+=dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
  }
  float field(vec2 v) {
    vec2 i=floor(v),u=fract(v);
    u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
               mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
  }
  float clouds(vec2 p) {
    float n=0.,a=.55;
    for(int i=0;i<5;i++){
      n+=a*field(p);
      p=mat2(1.73,1.1,-1.1,1.73)*p+5.33;
      a*=.49;
    }
    return n;
  }
  void main() {
    float ratio=aspect/1.598;
    vec2 uv=frame;
    if(mobile>.5) {uv.y=(frame.y-.25)/.75;ratio/=.75;}
    uv=(uv-vec2(.5+.14*mobile,.48))*min(vec2(1.),vec2(ratio,1./ratio))+vec2(.5+.14*mobile,.48);
    vec2 p=(uv-vec2(.519,.326))*vec2(1.598,1.);
    float angle=atan(p.y,-p.x);
    float aperture=smoothstep(.525,.57,uv.x)*(1.-smoothstep(.92,.976,uv.x))
                   *smoothstep(.233,.269,uv.y+.11*(uv.x-.5))*(1.-smoothstep(.351,.443,uv.y));
    float sky=0.;
    if(aperture>.001) {
      vec2 q=uv*vec2(14.,12.)-vec2(elapsed*.073,elapsed*.006);
      sky=smoothstep(.35,.80,clouds(q)+.12*field(q*3.-elapsed*.029))*aperture;
    }
    float d=length(p);
    float light=smoothstep(.27,.41,angle)*(1.-smoothstep(.66,.94,angle));
    float shaft=0.;
    if(light>.001) {
      float phase=angle+.024*sin(.49*elapsed);
      shaft=(.2+.58*field(vec2(phase*27.,elapsed*.15))+.22*field(vec2(phase*87.,elapsed*.2)))*light*exp(-d*3.7);
    }
    float dust=.23+.1*sin(elapsed*.84)+.35*entrance;
    float sun=(exp(-d*21.)*.91+shaft)*dust*2.15;
    float a=sun+sky*.28;
    if(a<.001)discard;
    vec3 color=mix(vec3(1.,.67,.32),vec3(1.,.87,.72),sky);
    gl_FragColor=vec4(color,clamp(a*opacity,0.,.9));
  }`
export function Atmosphere({ motion }) {
  const layer = useRef(null)
  const uniforms = useMemo(
    () =>
      Object.fromEntries(
        ['elapsed', 'opacity', 'aspect', 'entrance', 'mobile'].map((k) => [k, { value: 0 }]),
      ),
    [],
  )
  useFrame(({ size }, dt) => {
    const state = motion.current
    if (!state.paused) uniforms.elapsed.value += Math.min(0.048, dt)
    uniforms.opacity.value = state.enter * (1 - T.MathUtils.smoothstep(state.p, 0.05, 0.49))
    layer.current.visible = uniforms.opacity.value > 0
    uniforms.aspect.value = size.width / size.height
    uniforms.entrance.value = 1 - state.enter
    uniforms.mobile.value = size.width <= 760 ? 1 : 0
  })
  return (
    <mesh ref={layer} frustumCulled={false} renderOrder={-5}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </mesh>
  )
}
