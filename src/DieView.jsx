import React, { useState, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { FirstLight } from './FirstLight.jsx'
import { Atmosphere } from './Atmosphere.jsx'
import { dieShot } from './camera.js'
import { makeTool } from './tooling.js'

const mix = T.MathUtils.lerp
const fadeVertex =
  'varying vec2 point; void main(){point=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}'
const fadeFragment =
  'uniform float layerOpacity;varying vec2 point; void main(){vec2 v=abs((point-.5)*2.); float a=1.-smoothstep(.49,1.,pow(pow(v.x,5.)+pow(v.y,5.),.2)); gl_FragColor=vec4(.012,.009,.006,a*.92*layerOpacity);}'
function Assembly({ motion, ready, lost }) {
  const { scene, gl, invalidate, camera } = useThree()
  const { model, env, tag, surface, update } = useMemo(makeTool, [])
  const key = useRef(),
    fill = useRef(),
    rim = useRef(),
    shadow = useRef()
  const state = useRef({ x: 0, y: 0, t: 0, p: -1, painted: false })
  useEffect(() => {
    const el = gl.domElement
    const lose = (e) => {
      e.preventDefault()
      lost()
    }
    el.addEventListener('webglcontextlost', lose)
    motion.current.render = invalidate
    scene.environment = env
    // Ask the driver to prepare the die materials while only the sky is in view.
    // A cold program compile when the first corner enters would break the dolly.
    if (!motion.current.enter && gl.compileAsync) {
      gl.compileAsync(model, camera, scene).catch(() => {})
    }
    invalidate()
    return () => {
      el.removeEventListener('webglcontextlost', lose)
      motion.current.render = null
      scene.environment = null
      model.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      env.dispose()
      surface.dispose()
      tag.dispose()
    }
  }, [env, model, tag, surface, gl, scene, camera, invalidate, motion, lost])
  useFrame(({ camera, size }, delta) => {
    const s = state.current,
      m = motion.current
    const p = m.p
    const shot = dieShot(p, m.enter, size.width, size.height)
    const leave = m.handoff || 0
    if (leave) {
      shot.distance *= 1 - 0.21 * leave
      shot.pitch += 0.15 * leave
      shot.yaw -= 0.24 * leave
      shot.x = mix(shot.x, size.width > 760 ? 0.59 : 0.5, leave)
      shot.y = mix(shot.y, size.width > 760 ? 0.5 : 0.76, leave)
    }
    const { distance, x, y, targetY, targetZ, intro, detail, night } = shot
    if (!m.paused) s.t += Math.min(delta, 0.05)
    const drift = m.paused ? 0 : Math.sin(s.t * 0.51) * 0.018
    const follow = 1 - Math.exp(-delta * 4)
    s.x = mix(s.x, m.paused ? 0 : m.x, follow)
    s.y = mix(s.y, m.paused ? 0 : m.y, follow)
    const parallax = (1 - detail * 0.9) * (1 - intro) * (m.paused ? 0 : 1)

    // Fly the camera around the fixed assembly. Inverting the view rotation
    // keeps the original start and end compositions and rolls around the lens.
    camera.rotation.set(
      shot.pitch + s.y * 0.026 * parallax,
      shot.yaw + (s.x * 0.063 + drift) * parallax,
      shot.bank,
    )
    camera.quaternion.invert()
    camera.position.set(0, 0, distance).applyQuaternion(camera.quaternion)
    camera.position.y += targetY
    camera.position.z += targetZ
    camera.setViewOffset(
      size.width,
      size.height,
      (0.5 - x) * size.width,
      (0.5 - y) * size.height,
      size.width,
      size.height,
    )
    // Studio lights travel with the camera rig. The bay remains world-locked.
    key.current.position.set(-5, 4, 3).applyQuaternion(camera.quaternion)
    fill.current.position.set(6, 7, 2).applyQuaternion(camera.quaternion)
    rim.current.position.set(-4, 2, -5).applyQuaternion(camera.quaternion)
    if (p !== s.p || s.enter !== m.enter || s.inscription !== m.inscription) {
      update(p, m.enter, m.inscription)
      s.inscription = m.inscription
      s.p = p
      s.enter = m.enter
    }
    scene.environmentIntensity = mix(0.332, 0.197, night) + 0.12 * detail
    scene.environmentRotation.y = mix(-0.84, 1.6, shot.sweep) - shot.yaw + intro * 0.64 + drift * 2
    key.current.color.set(0xffc187).lerp(fill.current.color, night)
    key.current.intensity = 1.97 + drift * 5 + detail * 1.05
    rim.current.intensity = 5.9 - night * 4.8 + detail * 2
    shadow.current.material.uniforms.layerOpacity.value = 1 - Math.max(night, detail)
    model.visible = m.enter > 0
    shadow.current.visible = night < 0.93 && detail < 0.99
    if (!s.painted) {
      s.painted = true
      requestAnimationFrame(ready)
    }
  })
  return (
    <>
      <FirstLight motion={motion} />
      <Atmosphere motion={motion} />
      <hemisphereLight args={['#cfe1eb', '#6c4732', 0.26]} />
      <directionalLight ref={key} position={[-5, 4, 3]} color="#ffcb93" intensity={3.45} />
      <directionalLight ref={fill} position={[6, 7, 2]} color="#cfe1f5" intensity={0.64} />
      <directionalLight ref={rim} position={[-4, 2, -5]} color="#ffad56" intensity={6.7} />
      <primitive object={model}>
        <mesh ref={shadow} position={[0, -2.139, 0.14]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10, 6.7]} />
          <shaderMaterial
            uniforms={{ layerOpacity: { value: 1 } }}
            transparent
            depthWrite={false}
            vertexShader={fadeVertex}
            fragmentShader={fadeFragment}
          />
        </mesh>
      </primitive>
    </>
  )
}
export default function DieView({ motion, ready, lost, active }) {
  const [valid] = useState(() => {
    try {
      return !!document.createElement('canvas').getContext('webgl2')
    } catch {
      return false
    }
  })
  useEffect(() => {
    if (!valid) motion.current.useStill?.()
  }, [valid, motion])
  if (!valid) return null
  return (
    <Canvas
      frameloop={active ? 'always' : 'demand'}
      dpr={[1, 1.35]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 27, near: 0.5, far: 120, position: [0, 0, 22] }}
      fallback={null}
    >
      <Assembly motion={motion} ready={ready} lost={lost} />
    </Canvas>
  )
}
