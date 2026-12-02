import * as THREE from 'three'
import { storyK } from '../lib/story'

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
const sm = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t

export const ZOOM_MIN = 0.6
export const ZOOM_MAX = 2.6

export type Stats = { grants: number; verified: number; risk: number; revoked: number }

export interface EngineEvents {
  onStats?: (s: Stats) => void
  onZoom?: (z: number) => void
  onReady?: () => void
}

const C = {
  bg: new THREE.Color('#06080d'),
  dim: new THREE.Color('#1c2433'),
  sky: new THREE.Color('#7aa2ff'),
  mint: new THREE.Color('#6ff2c1'),
  alert: new THREE.Color('#ff5f56'),
  amber: new THREE.Color('#ffb547'),
  bone: new THREE.Color('#e9e6de'),
  revoked: new THREE.Color('#3a2a2c'),
}

const N_APPS = 92
const R_APPS = 3.2
const R_TOOLS = 1.95
const BAR_COLS = [17, 15, 13, 12, 11, 10, 8, 6]

const pointVert = /* glsl */ `
attribute float size;
attribute vec3 color;
attribute float ring;
uniform float uPx;
uniform float uDist;
varying vec3 vColor;
varying float vRing;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.5, size * uPx / -mv.z);
  float f = smoothstep(uDist + 4.0, uDist - 3.0, -mv.z);
  vColor = color * mix(0.35, 1.0, f);
  vRing = ring;
}`

const pointFrag = /* glsl */ `
varying vec3 vColor;
varying float vRing;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float d = length(p);
  if (d > 1.0) discard;
  float core = smoothstep(0.36, 0.22, d);
  float glow = exp(-d * d * 5.0) * 0.5;
  float ring = vRing * smoothstep(0.08, 0.0, abs(d - 0.78));
  gl_FragColor = vec4(vColor * (core + glow + ring), 1.0);
}`

const fresnelVert = /* glsl */ `
varying vec3 vN; varying vec3 vV;
void main(){
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`
const fresnelFrag = /* glsl */ `
uniform vec3 uColor; uniform float uAlpha;
varying vec3 vN; varying vec3 vV;
void main(){
  float f = pow(1.0 - abs(dot(vN, vV)), 2.2);
  gl_FragColor = vec4(uColor * (0.18 + f * 1.3) * uAlpha, 1.0);
}`

function fib(n: number, r: number, i: number) {
  const y = 1 - ((i + 0.5) / n) * 2
  const rad = Math.sqrt(1 - y * y)
  const th = i * Math.PI * (3 - Math.sqrt(5))
  return new THREE.Vector3(Math.cos(th) * rad * r, y * r, Math.sin(th) * rad * r)
}

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function circle(r: number, seg = 128) {
  const pts: number[] = []
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2
    pts.push(Math.cos(a) * r, 0, Math.sin(a) * r)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  return g
}

function addMat(opacity = 1) {
  return new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
}

type PointsSet = {
  obj: THREE.Points
  pos: Float32Array
  col: Float32Array
  size: Float32Array
  ring: Float32Array
}

export class Engine {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
  private root = new THREE.Group()
  private pointMat: THREE.ShaderMaterial

  private apps: PointsSet
  private tools: PointsSet
  private pulses: PointsSet
  private edges: THREE.LineSegments
  private edgePos: Float32Array
  private edgeCol: Float32Array

  private sphereP: THREE.Vector3[] = []
  private barP: THREE.Vector3[] = []
  private barCol: THREE.Color[] = []
  private order: number[] = []
  private phase: number[] = []
  private riskSet = new Set<number>()
  private revokeSet = new Set<number>()
  private toolP: THREE.Vector3[] = []
  private cur: THREE.Vector3[] = []

  private core = new THREE.Group()
  private coreMat: THREE.ShaderMaterial
  private ico: THREE.LineSegments
  private rings: THREE.LineLoop[] = []
  private scan: THREE.LineLoop
  private scanDisc: THREE.Mesh
  private grid: THREE.PolarGridHelper
  private baseline: THREE.Line

  private labels: HTMLElement[] = []
  private labelW: number[] = []
  private k = -1
  private kS = -1
  private yaw = 0.6
  private yawVel = 0
  private pitch = 0.16
  private pitchUser = 0
  private zoom = 1
  private zoomTarget = 1
  private selected: number | null = null
  private dragging = false
  private lastX = 0
  private lastY = 0
  private pinch: { d0: number; z0: number } | null = null
  private gestureZ0 = 1
  private time = 0
  private last = performance.now()
  private raf = 0
  private active = true
  private statsAt = 0
  private lastStats = ''
  private readyFired = false
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  private landMq = window.matchMedia('(min-width: 640px) and (orientation: landscape)')
  private frameN = 0
  private safeHero = 0
  private safeCard = 0
  private fr = { cx: 0.5, cy: 0.4, aw: 1, ah: 0.5, init: false }
  private tmp = new THREE.Vector3()
  private tmpC = new THREE.Color()

  constructor(private canvas: HTMLCanvasElement, private ev: EngineEvents = {}) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.setClearColor(C.bg, 1)
    this.scene.add(this.root)

    this.pointMat = new THREE.ShaderMaterial({
      vertexShader: pointVert,
      fragmentShader: pointFrag,
      uniforms: { uPx: { value: 600 }, uDist: { value: 12 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const rand = rng(7)
    for (let i = 0; i < N_APPS; i++) {
      this.sphereP.push(fib(N_APPS, R_APPS, i))
      this.cur.push(this.sphereP[i].clone())
      this.order.push(rand())
      this.phase.push(rand())
    }
    // risk + revoke picks, spread around the sphere
    for (let i = 5; i < N_APPS; i += 10) this.riskSet.add(i)
    ;[15, 45, 75].forEach((i) => this.revokeSet.add(i))

    // bar layout: apps stack into a column chart in the last act
    const byOrder = [...Array(N_APPS).keys()].sort((a, b) => this.order[a] - this.order[b])
    let n = 0
    BAR_COLS.forEach((count, c) => {
      for (let j = 0; j < count; j++) {
        const i = byOrder[n++]
        this.barP[i] = new THREE.Vector3((c - (BAR_COLS.length - 1) / 2) * 0.92, -2.25 + j * 0.27, 0)
        this.barCol[i] = C.sky.clone().lerp(C.mint, c / (BAR_COLS.length - 1))
      }
    })

    this.apps = this.makePoints(N_APPS)
    this.pulses = this.makePoints(N_APPS)
    this.tools = this.makePoints(14)
    for (let i = 0; i < 14; i++) {
      const p = fib(14, R_TOOLS, i)
      this.toolP.push(p)
    }

    // edges: core->app for each app, core->tool for each tool
    const E = N_APPS + 14
    this.edgePos = new Float32Array(E * 6)
    this.edgeCol = new Float32Array(E * 6)
    const eg = new THREE.BufferGeometry()
    eg.setAttribute('position', new THREE.BufferAttribute(this.edgePos, 3).setUsage(THREE.DynamicDrawUsage))
    eg.setAttribute('color', new THREE.BufferAttribute(this.edgeCol, 3).setUsage(THREE.DynamicDrawUsage))
    const em = addMat(1)
    em.vertexColors = true
    this.edges = new THREE.LineSegments(eg, em)
    this.edges.frustumCulled = false
    this.root.add(this.edges)
    this.root.add(this.apps.obj, this.pulses.obj, this.tools.obj)

    // identity core
    this.coreMat = new THREE.ShaderMaterial({
      vertexShader: fresnelVert,
      fragmentShader: fresnelFrag,
      uniforms: { uColor: { value: C.mint.clone() }, uAlpha: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    this.core.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 32), this.coreMat))
    this.ico = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.78, 1)), addMat(0.55))
    ;(this.ico.material as THREE.LineBasicMaterial).color.copy(C.mint)
    this.core.add(this.ico)
    ;[1.08, 1.28, 1.5].forEach((r, i) => {
      const l = new THREE.LineLoop(circle(r), addMat(0.25))
      ;(l.material as THREE.LineBasicMaterial).color.copy(i === 1 ? C.amber : C.mint)
      l.rotation.set(0.5 + i * 0.7, i * 0.9, 0.3 * i)
      this.rings.push(l)
      this.core.add(l)
    })
    this.root.add(this.core)

    // recertification scan
    this.scan = new THREE.LineLoop(circle(1, 160), addMat(0))
    ;(this.scan.material as THREE.LineBasicMaterial).color.copy(C.mint)
    this.scanDisc = new THREE.Mesh(
      new THREE.CircleGeometry(1, 96),
      new THREE.ShaderMaterial({
        uniforms: { uA: { value: 0 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
        fragmentShader: `uniform float uA; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; gl_FragColor = vec4(vec3(0.43,0.95,0.76)*uA*(0.025+0.28*pow(d,10.0)),1.0);}`,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    )
    this.scanDisc.rotation.x = -Math.PI / 2
    this.root.add(this.scan, this.scanDisc)

    const bl = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.9, -2.45, 0), new THREE.Vector3(3.9, -2.45, 0)])
    this.baseline = new THREE.Line(bl, addMat(0))
    ;(this.baseline.material as THREE.LineBasicMaterial).color.copy(C.bone)
    this.root.add(this.baseline)

    // floor + dust (world space, not rotated with the graph)
    this.grid = new THREE.PolarGridHelper(7, 16, 6, 96, 0x1d2636, 0x141b27)
    this.grid.position.y = -4.1
    this.scene.add(this.grid)
    const dust = new Float32Array(600 * 3)
    const r2 = rng(3)
    for (let i = 0; i < 600; i++) {
      const v = new THREE.Vector3(r2() * 2 - 1, r2() * 2 - 1, r2() * 2 - 1).normalize().multiplyScalar(6 + r2() * 12)
      dust.set([v.x, v.y, v.z], i * 3)
    }
    const dg = new THREE.BufferGeometry()
    dg.setAttribute('position', new THREE.BufferAttribute(dust, 3))
    const dustPts = new THREE.Points(
      dg,
      new THREE.PointsMaterial({ color: 0x3a4766, size: 0.05, sizeAttenuation: true, transparent: true, opacity: 0.7, depthWrite: false }),
    )
    this.scene.add(dustPts)

    this.bind()
    this.resize()
    this.loop()
  }

  private makePoints(n: number): PointsSet {
    const pos = new Float32Array(n * 3)
    const col = new Float32Array(n * 3)
    const size = new Float32Array(n)
    const ring = new Float32Array(n)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage))
    g.setAttribute('size', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage))
    g.setAttribute('ring', new THREE.BufferAttribute(ring, 1).setUsage(THREE.DynamicDrawUsage))
    const obj = new THREE.Points(g, this.pointMat)
    obj.frustumCulled = false
    return { obj, pos, col, size, ring }
  }

  // ---------------------------------------------------------------- input
  private bind() {
    const c = this.canvas
    window.addEventListener('resize', this.resize)
    window.visualViewport?.addEventListener('resize', this.resize)

    // mouse / pen: drag to orbit
    c.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return
      this.dragging = true
      this.lastX = e.clientX
      this.lastY = e.clientY
      c.setPointerCapture(e.pointerId)
      document.body.classList.add('grabbing')
    })
    c.addEventListener('pointermove', (e) => {
      if (!this.dragging) return
      const dx = e.clientX - this.lastX
      const dy = e.clientY - this.lastY
      this.lastX = e.clientX
      this.lastY = e.clientY
      this.yaw += dx * 0.006
      this.yawVel = dx * 0.006 * 60
      this.pitchUser = clamp(this.pitchUser + dy * 0.004, -0.55, 0.55)
    })
    const up = () => {
      this.dragging = false
      document.body.classList.remove('grabbing')
    }
    c.addEventListener('pointerup', up)
    c.addEventListener('pointercancel', up)

    // ctrl+wheel (trackpad pinch on Chrome/Edge/Firefox) zooms the graph
    c.addEventListener(
      'wheel',
      (e) => {
        if (!e.ctrlKey) return
        e.preventDefault()
        this.setZoom(this.zoomTarget * Math.exp(-e.deltaY * 0.012))
      },
      { passive: false },
    )
    // Safari desktop trackpad pinch
    const fine = window.matchMedia('(hover: hover)').matches
    if (fine) {
      c.addEventListener('gesturestart', ((e: Event) => {
        e.preventDefault()
        this.gestureZ0 = this.zoomTarget
      }) as EventListener)
      c.addEventListener('gesturechange', ((e: Event & { scale: number }) => {
        e.preventDefault()
        this.setZoom(this.gestureZ0 * e.scale)
      }) as EventListener)
    }

    // touch: two-finger pinch zooms (starting on the graph or one of its labels);
    // one finger is left to scroll / swipe navigation
    const onGraph = (t: EventTarget | null) => t === c || !!(t as HTMLElement | null)?.closest?.('.label-node')
    window.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 2 && onGraph(e.target) && !document.body.classList.contains('locked')) {
          this.pinch = { d0: this.touchDist(e.touches), z0: this.zoomTarget }
          document.body.dataset.pinching = '1'
        }
      },
      { passive: true },
    )
    window.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length === 2 && this.pinch) {
          e.preventDefault()
          this.setZoom((this.pinch.z0 * this.touchDist(e.touches)) / Math.max(1, this.pinch.d0))
        }
      },
      { passive: false },
    )
    const tend = (e: TouchEvent) => {
      if (e.touches.length < 2 && this.pinch) {
        this.pinch = null
        // keep the flag briefly so the lifting finger isn't read as a swipe
        setTimeout(() => delete document.body.dataset.pinching, 350)
      }
    }
    window.addEventListener('touchend', tend)
    window.addEventListener('touchcancel', tend)
  }

  private touchDist(t: TouchList) {
    return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY)
  }

  // ---------------------------------------------------------------- api
  setZoom(z: number) {
    this.zoomTarget = clamp(z, ZOOM_MIN, ZOOM_MAX)
    this.ev.onZoom?.(this.zoomTarget)
  }
  zoomBy(f: number) {
    this.setZoom(this.zoomTarget * f)
  }
  resetView() {
    this.setZoom(1)
    this.pitchUser = 0
    this.yawVel = 0
  }
  getZoom() {
    return this.zoomTarget
  }
  setLabels(els: HTMLElement[]) {
    this.labels = els
  }
  select(i: number | null) {
    this.selected = i
  }
  setActive(on: boolean) {
    if (on === this.active) return
    this.active = on
    if (on) {
      this.last = performance.now()
      this.loop()
    } else cancelAnimationFrame(this.raf)
  }

  resize = () => {
    this.labelW = []
    const w = window.innerWidth
    const h = window.innerHeight
    const mobile = Math.min(w, h) < 600
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2))
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.pointMat.uniforms.uPx.value =
      (h * this.renderer.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)))
    this.camera.updateProjectionMatrix()
  }

  // ---------------------------------------------------------------- frame
  private loop = () => {
    this.raf = requestAnimationFrame(this.loop)
    const now = performance.now()
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    this.time += dt
    this.update(dt)
    this.renderer.render(this.scene, this.camera)
    if (!this.readyFired) {
      this.readyFired = true
      this.ev.onReady?.()
    }
  }

  private update(dt: number) {
    this.k = storyK()
    this.kS += (this.k - this.kS) * (1 - Math.exp(-dt * 7))
    if (Math.abs(this.k - this.kS) > 3) this.kS = this.k // jump (e.g. resize, anchor)
    const k = this.kS
    const t = this.time
    const W = window.innerWidth
    const H = window.innerHeight
    const aspect = W / H
    const portrait = !this.landMq.matches
    if (this.frameN++ % 30 === 0) this.measure()

    // --- stage weights
    const hero = 1 - sm(-0.6, -0.05, k)
    const bars = sm(5.0, 5.45, k)
    const auth = sm(1.9, 2.3, k) * (1 - sm(2.9, 3.3, k))
    const scanOn = sm(2.95, 3.1, k) * (1 - sm(3.9, 4.1, k))
    const scanY = mix(R_APPS + 0.2, -R_APPS - 0.2, sm(3.05, 3.85, k))
    const riskOn = sm(3.95, 4.25, k)
    const resolved = sm(4.55, 4.9, k)

    // --- orbit
    if (!this.dragging) {
      this.yawVel *= Math.exp(-dt * 2.5)
      const auto = this.reduced ? 0.03 : 0.11
      this.yaw += (auto * (1 - bars * 0.95) + this.yawVel) * dt
    }
    if (this.selected !== null && bars < 0.5) {
      const p = this.toolP[this.selected]
      const want = -Math.atan2(p.x, p.z)
      let d = want - this.yaw
      d = Math.atan2(Math.sin(d), Math.cos(d))
      this.yaw += d * (1 - Math.exp(-dt * 4))
    }
    const faced = Math.round(this.yaw / (Math.PI * 2)) * Math.PI * 2
    this.root.rotation.y = mix(this.yaw, faced, bars)
    this.root.rotation.x = mix(this.pitch * 0.4 + this.pitchUser, 0, bars)

    // --- core
    const coreA = (1 - bars * 0.85) * (0.75 + 0.25 * Math.sin(t * 2.2))
    this.coreMat.uniforms.uAlpha.value = coreA
    this.ico.rotation.y = t * 0.25
    this.ico.rotation.x = t * 0.11
    ;(this.ico.material as THREE.LineBasicMaterial).opacity = 0.5 * (1 - bars)
    this.core.scale.setScalar(1 + 0.12 * sm(-0.1, 0.4, k) * (1 - sm(0.9, 1.3, k)) * Math.sin(t * 4) + auth * 0.15)
    this.rings.forEach((r, i) => {
      r.rotation.z += dt * (0.2 + i * 0.12) * (1 + auth * 4)
      r.rotation.y += dt * 0.15 * (i - 1)
      r.scale.setScalar(1 + auth * (0.4 + i * 0.25))
      ;(r.material as THREE.LineBasicMaterial).opacity = (0.2 + auth * 0.7) * (1 - bars)
    })

    ;(this.baseline.material as THREE.LineBasicMaterial).opacity = bars * 0.35

    // --- scan
    const scanR = Math.sqrt(Math.max(0, (R_APPS + 0.25) ** 2 - scanY * scanY))
    this.scan.position.y = scanY
    this.scan.scale.setScalar(Math.max(0.01, scanR))
    ;(this.scan.material as THREE.LineBasicMaterial).opacity = scanOn * 0.9
    this.scanDisc.position.y = scanY
    this.scanDisc.scale.setScalar(Math.max(0.01, scanR))
    ;((this.scanDisc.material as THREE.ShaderMaterial).uniforms.uA as { value: number }).value = scanOn

    // --- apps, pulses, edges
    const A = this.apps
    const P = this.pulses
    let grants = 0
    let verified = 0
    let risk = 0
    let revoked = 0
    const col = this.tmpC
    for (let i = 0; i < N_APPS; i++) {
      const o = this.order[i]
      const prov = Math.max(hero, sm(1.0 + o * 0.75, 1.0 + o * 0.75 + 0.18, k))
      const sp = this.sphereP[i]
      const bp = this.barP[i]
      // stagger the morph so bars "stack up"
      const m = sm(0, 1, bars * 1.6 - o * 0.6)
      const p = this.cur[i].copy(sp).lerp(bp, m)
      // gentle breathing on the sphere
      if (m < 1) p.multiplyScalar(1 + (1 - m) * 0.015 * Math.sin(t * 1.3 + i))

      // verified once the scan has passed (top -> bottom), and stays verified
      const ver = k >= 3 ? sm(scanY - 0.05, scanY + 0.25, sp.y) * (k < 4.1 ? 1 : 0) + (k >= 4.1 ? 1 : 0) : 0
      const isRisk = this.riskSet.has(i) ? riskOn : 0
      const isRevoked = this.revokeSet.has(i) ? resolved : 0

      // colour
      col.copy(C.dim).lerp(hero > 0.5 && i % 3 === 0 ? C.mint : C.sky, prov)
      col.lerp(C.mint, ver * (1 - hero))
      col.lerp(C.alert, isRisk * (1 - resolved) * (0.75 + 0.25 * Math.sin(t * 9)))
      col.lerp(C.revoked, isRevoked)
      col.lerp(this.barCol[i], m)
      const bright = 0.45 + 0.55 * prov
      A.pos.set([p.x, p.y, p.z], i * 3)
      A.col.set([col.r * bright, col.g * bright, col.b * bright], i * 3)
      A.size[i] = mix(0.11 + prov * 0.07 + isRisk * (1 - resolved) * 0.14, 0.2, m)
      A.ring[i] = isRisk * (1 - resolved) + (m > 0.9 ? 0 : 0)

      // edge intensity
      const e = prov * (1 - isRevoked) * (1 - m) * (0.18 + 0.25 * hero + isRisk * (1 - resolved) * 0.6)
      const j = i * 6
      this.edgePos.set([0, 0, 0, p.x, p.y, p.z], j)
      this.edgeCol.set([col.r * e * 0.25, col.g * e * 0.25, col.b * e * 0.25, col.r * e, col.g * e, col.b * e], j)

      // pulse: outward while provisioning, inward while authenticating
      const speed = 0.35 + this.phase[i] * 0.35
      let f = (t * speed + this.phase[i]) % 1
      if (auth > 0.5) f = 1 - f
      const pv = prov * (1 - m) * (1 - isRevoked) * (0.35 + 0.65 * Math.max(hero, sm(0.95, 1.4, k)))
      P.pos.set([p.x * f, p.y * f, p.z * f], i * 3)
      const pc = auth > 0.5 ? C.amber : col
      P.col.set([pc.r * pv, pc.g * pv, pc.b * pv], i * 3)
      P.size[i] = 0.075 * pv

      if (prov > 0.5) grants++
      if (ver > 0.5) verified++
      if (isRisk > 0.5 && resolved < 0.5) risk++
      if (isRevoked > 0.5) revoked++
    }
    if (hero > 0.5) {
      grants = N_APPS
      verified = 0
    }

    // --- tools (inner shell, labelled)
    const T = this.tools
    for (let i = 0; i < 14; i++) {
      const p = this.toolP[i]
      const sel = this.selected === i ? 1 : 0
      const a = 1 - bars
      T.pos.set([p.x, p.y, p.z], i * 3)
      const c = sel ? C.amber : C.bone
      const b = (0.55 + 0.45 * sel + 0.15 * Math.sin(t * 2 + i)) * a
      T.col.set([c.r * b, c.g * b, c.b * b], i * 3)
      T.size[i] = (0.17 + sel * 0.12) * a
      T.ring[i] = sel
      const e = a * (sel ? 0.9 : 0.12)
      const j = (N_APPS + i) * 6
      this.edgePos.set([0, 0, 0, p.x, p.y, p.z], j)
      const ec = sel ? C.amber : C.bone
      this.edgeCol.set([0, 0, 0, ec.r * e, ec.g * e, ec.b * e], j)
    }

    for (const s of [A, P, T]) {
      const g = s.obj.geometry
      g.attributes.position.needsUpdate = true
      g.attributes.color.needsUpdate = true
      g.attributes.size.needsUpdate = true
      g.attributes.ring.needsUpdate = true
    }
    this.edges.geometry.attributes.position.needsUpdate = true
    this.edges.geometry.attributes.color.needsUpdate = true

    // --- camera framing: where on screen the graph lives, per layout
    let cx: number, cy: number, aw: number, ah: number
    if (portrait) {
      // fit the graph into the free band between the header and the text below it
      const top = mix(124, 70, hero)
      const heroB = this.safeHero > 0 ? this.safeHero : H * 0.56
      const cardB = this.safeCard > 0 ? this.safeCard + 28 : H * 0.6
      const bottom = Math.max(top + H * 0.25, mix(cardB, heroB, hero) - 6)
      cx = 0.5
      cy = (top + bottom) / 2 / H
      aw = 0.84
      ah = (bottom - top) / H
    } else {
      cx = mix(0.66, 0.68, hero)
      cy = 0.52
      aw = mix(0.6, 0.56, hero)
      ah = 0.86
    }
    const f = this.fr
    if (!f.init) Object.assign(f, { cx, cy, aw, ah, init: true })
    const e = 1 - Math.exp(-dt * 5)
    f.cx += (cx - f.cx) * e
    f.cy += (cy - f.cy) * e
    f.aw += (aw - f.aw) * e
    f.ah += (ah - f.ah) * e
    cx = f.cx
    cy = f.cy
    aw = f.aw
    ah = f.ah
    const r = mix(3.75, 4.1, bars)
    const tan = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))
    const fit = Math.max(r / (tan * ah), r / (tan * aspect * aw)) * 1.02
    this.zoom += (this.zoomTarget - this.zoom) * (1 - Math.exp(-dt * 8))
    const dist = fit / this.zoom
    const elev = mix(0.14, 0.05, bars)
    this.camera.position.set(0, Math.sin(elev) * dist, Math.cos(elev) * dist)
    this.camera.lookAt(0, 0, 0)
    this.camera.updateMatrixWorld()
    this.camera.setViewOffset(W, H, (0.5 - cx) * W, (0.5 - cy) * H, W, H)
    this.pointMat.uniforms.uDist.value = dist
    this.grid.position.y = mix(-4.1, -2.6, bars)

    // --- labels
    const labelA = (1 - bars) * (1 - sm(5.9, 6.2, k))
    this.root.updateMatrixWorld()
    for (let i = 0; i < this.labels.length; i++) {
      const el = this.labels[i]
      const v = this.tmp.copy(this.toolP[i]).applyMatrix4(this.root.matrixWorld)
      const depth = v.clone().sub(this.camera.position).length()
      v.project(this.camera)
      const x = (v.x * 0.5 + 0.5) * W
      const y = (-v.y * 0.5 + 0.5) * H
      const front = clamp((dist + 0.8 - depth) / 2.6, 0, 1)
      const sel = this.selected === i
      const a = labelA * (sel ? 1 : W < 700 ? 0.08 + 0.92 * front * front : 0.25 + 0.75 * front)
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      el.style.opacity = a.toFixed(3)
      el.style.zIndex = String(sel ? 99 : Math.round(front * 50))
      // labels on the right half read leftwards so they never run off-screen
      const lw = this.labelW[i] || (this.labelW[i] = (el.firstElementChild as HTMLElement | null)?.offsetWidth || 0)
      const side = x + 10 + lw > W - 12 ? 'l' : 'r'
      if (el.dataset.side !== side) el.dataset.side = side
      el.style.pointerEvents = a > 0.3 ? 'auto' : 'none'
    }

    // --- stats (throttled)
    if (t - this.statsAt > 0.12) {
      this.statsAt = t
      const key = `${grants}|${verified}|${risk}|${revoked}`
      if (key !== this.lastStats) {
        this.lastStats = key
        this.ev.onStats?.({ grants, verified, risk, revoked })
      }
    }
  }

  /** Where the overlay text starts, so the graph can use the space above it on tall screens. */
  private measure() {
    const h = document.querySelector<HTMLElement>('[data-safe="hero"]')
    const c = document.querySelector<HTMLElement>('[data-safe="card"]')
    // position inside its viewport-sized container (hero section / sticky stage)
    const rel = (el: HTMLElement | null, box: Element | null | undefined) => {
      if (!el || !box || !el.offsetParent) return 0
      return el.getBoundingClientRect().top - box.getBoundingClientRect().top
    }
    this.safeHero = rel(h, h?.closest('section'))
    this.safeCard = rel(c, c?.closest('.sticky'))
  }

  dispose() {
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.resize)
    window.visualViewport?.removeEventListener('resize', this.resize)
    this.renderer.dispose()
  }
}
