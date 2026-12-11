import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { FILM, lightShot } from './firstLight'

// A projective set. Intersect the viewing ray with the floor, roof and side
// walls before looking up their material in the original hero artwork.
// At the end the rendering eye and the original projection eye coincide.
const vertex = `
  varying vec2 screen;
  void main(){
    screen=vec2(uv.x,1.-uv.y);
    gl_Position=vec4(position.xy,.999,1.);
  }`
const fragment = `
  varying vec2 screen;
  uniform sampler2D factory, landscape;
  uniform vec4 gate;
  uniform float depth, seconds, aspect, daylight, portal, portrait;
  vec3 bay(vec2 p){
    return texture2D(factory,vec2(p.x,1.-p.y)).rgb;
  }
  float bell(float v){return exp(-v*v);}
  float hash(vec2 p) {
    vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    v+=dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
  }
  float noise(vec2 p){
    vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
      mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
  }
  void main(){
    vec2 ray=(screen-.5)*gate.zw;
    vec2 farHit=gate.xy+ray;
    vec2 principal=vec2(.703,.435);
    vec2 direction=farHit-principal;
    // The doorway is one unit from the hero camera. The floor and trusses
    // are closer than the portal and cross the lens at different speeds.
    vec2 bounds=mix(vec2(-.228,-.316),vec2(.287,.294),step(vec2(0.),direction));
    vec2 travel=bounds/(abs(direction)+.00001)*sign(direction);
    vec2 hit;
    float dist=1.;
    if(direction.x<-.228 || direction.x>.287)dist=min(dist,travel.x);
    if(direction.y<-.316 || direction.y>.294)dist=min(dist,travel.y);
    hit=principal+direction*dist/(1.-depth+depth*dist);
    // Continue the right-hand return wall outside the original photograph.
    vec2 tex=hit;
    if(tex.x>1.) tex.x=.494-(tex.x-1.)*.92;
    vec3 base=bay(tex);
    if(hit.x>1.)base*=.52+.19*smoothstep(1.,1.055,hit.x);
    if(hit.y<.05)base=mix(vec3(.063,.114,.126),base,smoothstep(-.035,.05,hit.y));
    float top=.2317-(hit.x-.522)*.138;
    float sill=.725+(hit.x-.522)*.012;
    vec2 margin=min(vec2(hit.x-.522,hit.y-top),vec2(.977-hit.x,sill-hit.y));
    float aperture=smoothstep(0.,.002,min(margin.x,margin.y));
    // Preserve the real trolley, hook and its fine suspension lines in front
    // of the sky. These details sit inside the rectangular aperture.
    if(hit.x>.80 && hit.x<.868 && hit.y<.279){
      float dark=1.-smoothstep(.25,.49,dot(base,vec3(.22,.66,.12)));
      float block=1.-smoothstep(.000,.0015,max(abs(hit.x-.846)-(.017-.040*(hit.y-.179)),hit.y-.219));
      aperture*=1.-max(dark,block);
    }
    float view=aspect/2.0237;
    vec2 size=min(vec2(1.),vec2(view,1./view));
    vec2 uv;
    // A distant mountain plane remains visible through the physical opening.
    // Changes to its perspective are much smaller than the near-field motion.
    vec2 sun=(vec2(.656,.457)-gate.xy)/gate.zw+.5;
    float skim=smoothstep(0.,2.35,seconds);
    vec2 startPos=vec2(.332+.071*skim,.60-.046*skim);
    vec2 source=mix(startPos,sun,portal);
    vec2 footprint=size*(.998-.16*skim);
    // Reserve enough landscape outside the gate to cover the lens at any
    // aspect ratio. The far field never samples past the painted horizon.
    vec2 visibleStart=clamp((vec2(.52,.164)-gate.xy)/gate.zw+.5,0.,1.);
    vec2 visibleEnd=clamp((vec2(.98,.734)-gate.xy)/gate.zw+.5,0.,1.);
    vec2 origin=clamp(vec2(.332,.60)-source*footprint,
                      .001-visibleStart*footprint,.999-visibleEnd*footprint);
    uv=origin+screen*footprint;
    source=(vec2(.332,.60)-origin)/footprint;

    vec3 sky=texture2D(landscape,vec2(uv.x,1.-uv.y)).rgb;
    vec2 light=(screen-source)*vec2(aspect,1.);
    float radius=length(light);
    float fog=noise(uv*vec2(9.,13.)+vec2(seconds*.082,0.));
    float fogDetail=noise(uv*vec2(25.,41.)+vec2(seconds*.24,0.));
    float mist=bell((uv.y-.86)*8.)*fog*(.55+fogDetail);
    // Distant swifts bank in the warm updraft. Moving their wing joints and
    // bodies independently keeps the silhouette legible at a few pixels.
    vec2 air=(uv-vec2(.55-.051*seconds,.54-.016*seconds))*vec2(2.024,1.);
    if(abs(air.y)<.11 && abs(air.x)<.23){
      float flock=0.;
      for(int i=0;i<6;i++){
        float k=float(i);
        float phase=k*2.57+seconds*(4.4+.26*k);
        vec2 bird=air-vec2(k*.034-.084,.021*sin(k*1.54)+.007*cos(phase*.42)-.008*k);
        float span=.012+.003*cos(k*2.);
        float wing=abs(bird.x)/span;
        float flap=sin(phase)*.5+.5;
        float lift=span*(.58*wing*flap+.13*sin(wing*3.14)-.06*wing);
        float bank=bird.x*(.18*cos(phase*.36));
        float line=abs(bird.y+lift-bank);
        flock=max(flock,(1.-smoothstep(.00032,.00173,line))*(1.-smoothstep(.53,1.,wing)));
      }
      sky=mix(sky,vec3(.115,.088,.09),flock*.75);
    }
    sky+=vec3(.12,.095,.074)*mist;
    sky+=vec3(.32,.17,.065)*exp(-radius*10.)*(.8+.24*fog);
    float visibility=daylight*aperture;
    vec3 color=mix(base,sky,visibility);
    // Low sun through the aperture. A broken specular path follows its
    // reflection across the factory floor as the camera moves.
    float floorMask=smoothstep(sill-.005,sill+.012,hit.y);
    float down=max(0.,hit.y-sill);
    float streak=bell((hit.x-.656)/(.018+.18*down));
    float grain=noise(hit*vec2(34.,440.));
    float gleam=streak*(.32+.68*grain)+.19*bell((hit.x-.65)*7.);
    color+=vec3(1.,.57,.20)*gleam*floorMask*daylight*.68;
    float halo=(exp(-radius*8.)*.28+bell(light.y*110.)*bell(light.x*3.6)*.17);
    float slant=light.y+.54*light.x;
    float shafts=(bell(slant*8.)+.5*bell((slant-.068)*90.))*smoothstep(.0,.35,-light.x);
    color+=vec3(1.,.56,.19)*daylight*(halo+shafts*.16)*exp(-radius*.9);
    float edge=dot(screen-.5,screen-.5);
    color*=1.-.37*edge*daylight;
    // For the last few frames the unmodified hero plate is pixel registered.
    // Match the mobile hero's graduated roof before retiring the set.
    float roof=portrait*smoothstep(3.28,4.6,seconds)*(1.-clamp((screen.y-.25)/.315,0.,1.));
    color=mix(color,vec3(.063,.114,.126),roof);
    gl_FragColor=vec4(color,1.-smoothstep(4.6,4.8,seconds));
  }`

export function FirstLight({ motion }) {
  const layer = useRef()
  const uniforms = useMemo(
    () => ({
      landscape: { value: new T.Texture() },
      factory: { value: new T.Texture() },
      gate: { value: new T.Vector4() },
      depth: { value: 0 },
      seconds: { value: 0 },
      aspect: { value: 1 },
      portrait: { value: 0 },
      daylight: { value: 1 },
      portal: { value: 0 },
    }),
    [],
  )
  useEffect(
    () => () => {
      uniforms.landscape.value.dispose()
      uniforms.factory.value.dispose()
    },
    [uniforms],
  )
  useFrame(({ size }) => {
    const m = motion.current
    const t = m.seconds
    const visible = t < FILM && !!m.plates
    layer.current.visible = visible
    if (!visible) return
    for (const key of ['landscape', 'factory']) {
      const tex = uniforms[key].value
      if (!tex.image) {
        tex.image = m.plates[key]
        tex.needsUpdate = true
      }
    }
    const q = lightShot(t, size.width, size.height)
    uniforms.gate.value.set(q.x, q.y, q.spanX, q.spanY)
    uniforms.depth.value = q.depth
    uniforms.seconds.value = t
    uniforms.aspect.value = size.width / size.height
    uniforms.portrait.value = size.width <= 760 ? 1 : 0
    uniforms.daylight.value = q.daylight
    uniforms.portal.value = q.portal
    if (m.startFilm) {
      const start = m.startFilm
      m.startFilm = null
      requestAnimationFrame(start)
    }
  })
  return (
    <mesh ref={layer} frustumCulled={false} renderOrder={-20}>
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
