import { useEffect, useRef, useState } from 'react'
import {
  AmbientLight,
  CanvasTexture,
  Clock,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
} from 'three'

/* ------------------------------------------------------------------ *
 * Tokens
 *
 * The ground is manila — a warm, saturated paper rather than an
 * off-white. Cards sit *lighter* than the ground so they read as
 * physical things resting on a desk. Stamp blue is structural (labels,
 * numbers, rules); the green belongs to WhatsApp and is used nowhere
 * except the buttons that open it.
 * ------------------------------------------------------------------ */
const C = {
  paper: '#EAE0CF',
  paperDeep: '#E0D4BE',
  card: '#FCF8F1',
  ink: '#241B12',
  muted: '#6E5C48',
  rule: '#D2C4AC',
  stamp: '#27357E',
  action: '#0E6B37',
}

const DISPLAY = "'Fraunces', Georgia, serif"
const BODY = "'Karla', system-ui, sans-serif"

const WHATSAPP = 'https://wa.me/27682531230'
const EMAIL = 'ezechiasmulamba@gmail.com'

const NAV = [
  ['#top', 'Home'],
  ['#services', 'What I build'],
  ['#process', 'How it works'],
  ['#contact', 'Message me'],
]

const SERVICES = [
  {
    n: '01',
    name: 'Websites',
    line: 'The site your business should already have.',
    body: "Fast, mobile-first, and built to be found. Whether it's a few pages that explain what you do or a full online store, you own the code and the hosting — no monthly ransom to a page-builder you can't leave.",
    tags: ['Marketing sites', 'Online stores', 'Landing pages', 'SEO basics'],
  },
  {
    n: '02',
    name: 'Web apps',
    line: 'Software that fits how you actually work.',
    body: "Booking systems, dashboards, internal tools, client portals. The kind of thing you're currently doing in five spreadsheets and a WhatsApp group. Built around your process instead of forcing your process into someone else's product.",
    tags: ['Dashboards', 'Booking systems', 'Internal tools', 'Client portals'],
  },
  {
    n: '03',
    name: 'Progressive web apps',
    line: 'App-like, without the app store.',
    body: "Installs to the home screen, works offline, sends notifications — but it's a website underneath. One build for iOS, Android and desktop. No review queues, no 30% cut, no separate codebases to maintain.",
    tags: ['Offline-first', 'Installable', 'Push notifications', 'One codebase'],
  },
  {
    n: '04',
    name: 'AI automation',
    line: 'Take the repetitive work off your team.',
    body: "Document processing, lead research, support triage, content generation, data extraction. I look at what's eating your hours, work out whether AI genuinely solves it, and tell you honestly when it doesn't.",
    tags: ['Document processing', 'Lead research', 'Support triage', 'Integrations'],
  },
]

const PROCESS = [
  {
    n: '01',
    t: 'We talk',
    b: 'A short call or a WhatsApp conversation. You describe the problem, I ask questions. No charge, no pitch deck.',
  },
  {
    n: '02',
    t: 'You get a quote',
    b: "A fixed price in writing, with scope and timeline spelled out. If I think the project is a bad idea, I'll say so before you spend anything.",
  },
  {
    n: '03',
    t: 'I build',
    b: "You see progress as it happens, not at the end. Changes are easier early, so I'd rather you look often.",
  },
  {
    n: '04',
    t: 'You own it',
    b: "Code, hosting, domains, accounts — all in your name. I'll walk you through it. If you want me for maintenance, that's a separate choice, not a dependency.",
  },
]

/* ------------------------------------------------------------------ *
 * Reveal — IntersectionObserver with a timeout fallback so content
 * still appears if the observer never fires.
 * ------------------------------------------------------------------ */
function Reveal({ children, delay = 0 }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const fallback = setTimeout(() => setShown(true), 1400)
    if (!('IntersectionObserver' in window)) {
      setShown(true)
      return () => clearTimeout(fallback)
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          clearTimeout(fallback)
        }
      },
      { threshold: 0.12 }
    )
    if (ref.current) io.observe(ref.current)
    return () => {
      io.disconnect()
      clearTimeout(fallback)
    }
  }, [])

  return (
    <div
      ref={ref}
      className="reveal"
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? 'none' : 'translateY(20px)',
        transition: `opacity .7s cubic-bezier(.2,.7,.3,1) ${delay}s, transform .7s cubic-bezier(.2,.7,.3,1) ${delay}s`,
      }}
    >
      {children}
    </div>
  )
}

const Shell = ({ children, id, style }) => (
  <section
    id={id}
    style={{
      maxWidth: 1120,
      margin: '0 auto',
      padding: 'clamp(60px,7.5vw,96px) clamp(20px,5vw,44px)',
      ...style,
    }}
  >
    {children}
  </section>
)

const Eyebrow = ({ children }) => (
  <div
    style={{
      font: `600 12px/1 ${BODY}`,
      letterSpacing: '.18em',
      textTransform: 'uppercase',
      color: C.stamp,
      marginBottom: 'clamp(16px,2vw,22px)',
    }}
  >
    {children}
  </div>
)

const SectionTitle = ({ children }) => (
  <h2
    style={{
      font: `500 clamp(30px,4.6vw,54px)/1.08 ${DISPLAY}`,
      fontVariationSettings: "'SOFT' 40, 'WONK' 1, 'opsz' 90",
      letterSpacing: '-.015em',
      color: C.ink,
      margin: 0,
    }}
  >
    {children}
  </h2>
)

const Lede = ({ children, style }) => (
  <p
    style={{
      font: `400 clamp(16px,1.5vw,18px)/1.65 ${BODY}`,
      color: C.muted,
      maxWidth: 620,
      margin: 'clamp(16px,2vw,20px) 0 0',
      ...style,
    }}
  >
    {children}
  </p>
)

function WhatsAppButton({ children, size = 'md' }) {
  const big = size === 'lg'
  return (
    <a
      className="wa"
      href={WHATSAPP}
      target="_blank"
      rel="noreferrer"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        background: C.action,
        color: '#FCF8F1',
        textDecoration: 'none',
        font: `700 ${big ? 'clamp(16px,1.7vw,18px)' : '15px'}/1 ${BODY}`,
        padding: big ? '18px 28px' : '13px 20px',
        borderRadius: 999,
        boxShadow: '0 10px 24px -12px rgba(14,107,55,.75)',
      }}
    >
      <svg width={big ? 20 : 17} height={big ? 20 : 17} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.22 8.22 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.15.16-.29.18-.53.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.44.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.47c-.16 0-.43.06-.65.31-.22.25-.85.83-.85 2.03s.87 2.35.99 2.51c.12.16 1.71 2.62 4.15 3.67.58.25 1.03.4 1.39.51.58.19 1.11.16 1.53.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.11-.22-.17-.47-.29Z" />
      </svg>
      {children}
    </a>
  )
}

/* ------------------------------------------------------------------ *
 * Card — the page's through-line. Lighter than the ground, with a
 * warm shadow so it reads as a physical object resting on paper.
 * ------------------------------------------------------------------ */
const cardBase = {
  background: C.card,
  border: `1px solid ${C.rule}`,
  borderRadius: 18,
  boxShadow: '0 1px 0 rgba(36,27,18,.04), 0 22px 44px -26px rgba(36,27,18,.42)',
}

function Nav() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        background: solid ? 'rgba(234,224,207,.86)' : 'transparent',
        backdropFilter: solid ? 'blur(12px)' : 'none',
        WebkitBackdropFilter: solid ? 'blur(12px)' : 'none',
        borderBottom: `1px solid ${solid ? C.rule : 'transparent'}`,
        transition: 'background .3s, border-color .3s',
      }}
    >
      <nav
        style={{
          maxWidth: 1120,
          margin: '0 auto',
          padding: '14px clamp(20px,5vw,44px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <a
          href="#top"
          style={{
            font: `600 17px/1 ${DISPLAY}`,
            fontVariationSettings: "'SOFT' 40, 'WONK' 1",
            color: C.ink,
            textDecoration: 'none',
            letterSpacing: '-.01em',
          }}
        >
          Ezechias Mulamba
        </a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(14px,2.4vw,30px)' }}>
          {NAV.slice(1, 3).map(([href, label]) => (
            <a
              key={href}
              className="navlink"
              href={href}
              style={{
                font: `500 15px/1 ${BODY}`,
                color: C.muted,
                textDecoration: 'none',
              }}
            >
              {label}
            </a>
          ))}
          <WhatsAppButton>Message me</WhatsAppButton>
        </div>
      </nav>
    </header>
  )
}

/* ------------------------------------------------------------------ *
 * Hero scene — the four things I build, as physical cards in 3D.
 *
 * Deliberately NOT the studio site's raymarched blob: this is real
 * geometry, matte paper, warm directional light. Cards catch the light
 * and lean toward the cursor. Same identity as the rest of the page,
 * with actual depth behind it.
 * ------------------------------------------------------------------ */
function roundRect(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}

function wrapLines(g, text, maxWidth) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (g.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

function makeCardTexture(service) {
  const W = 620
  const H = 860
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')

  g.clearRect(0, 0, W, H)
  roundRect(g, 6, 6, W - 12, H - 12, 52)
  g.fillStyle = C.card
  g.fill()
  g.strokeStyle = C.rule
  g.lineWidth = 3
  g.stroke()

  // Paper tooth, so the face isn't a flat fill under the light.
  g.save()
  roundRect(g, 6, 6, W - 12, H - 12, 52)
  g.clip()
  for (let n = 0; n < 2600; n++) {
    g.fillStyle = `rgba(36,27,18,${Math.random() * 0.04})`
    g.fillRect(Math.random() * W, Math.random() * H, 1.8, 1.8)
  }
  g.restore()

  const pad = 58

  g.fillStyle = C.stamp
  g.font = "600 34px Karla, system-ui, sans-serif"
  g.fillText(service.n, pad, pad + 40)

  g.fillStyle = C.ink
  g.font = "500 74px Fraunces, Georgia, serif"
  const titleLines = wrapLines(g, service.name, W - pad * 2)
  titleLines.forEach((line, k) => g.fillText(line, pad, 260 + k * 80))

  g.fillStyle = C.stamp
  g.font = "500 36px Karla, system-ui, sans-serif"
  const lineY = 260 + titleLines.length * 80 + 44
  wrapLines(g, service.line, W - pad * 2).forEach((line, k) =>
    g.fillText(line, pad, lineY + k * 48)
  )

  g.strokeStyle = C.rule
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(pad, H - 210)
  g.lineTo(W - pad, H - 210)
  g.stroke()

  g.fillStyle = C.muted
  g.font = "400 31px Karla, system-ui, sans-serif"
  service.tags.slice(0, 3).forEach((tag, k) => g.fillText(tag, pad, H - 155 + k * 45))

  const tex = new CanvasTexture(c)
  tex.anisotropy = 8
  return tex
}

/** Soft contact shadow, so the cards sit in space instead of floating. */
function makeShadowTexture() {
  const S = 256
  const c = document.createElement('canvas')
  c.width = S
  c.height = S
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
  grd.addColorStop(0, 'rgba(36,27,18,.26)')
  grd.addColorStop(0.42, 'rgba(36,27,18,.09)')
  grd.addColorStop(1, 'rgba(36,27,18,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, S, S)
  return new CanvasTexture(c)
}

function HeroScene() {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let renderer
    let raf
    let disposed = false

    const start = async () => {
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready
        } catch {
          /* fall through to system fonts */
        }
      }
      if (disposed) return

      let width = mount.clientWidth
      let height = mount.clientHeight
      if (!width || !height) return

      try {
        renderer = new WebGLRenderer({ antialias: true, alpha: true })
      } catch {
        return // no WebGL: the page still reads fine without the scene
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(width, height)
      mount.appendChild(renderer.domElement)

      const scene = new Scene()
      const camera = new PerspectiveCamera(40, width / height, 0.1, 100)
      camera.position.set(0, -0.05, 5.15)

      // Kept low: the paper should read as warm off-white, not blown-out.
      scene.add(new AmbientLight(0xfff3e2, 1.85))
      const key = new DirectionalLight(0xfff6ea, 1.5)
      key.position.set(2.2, 3, 4)
      scene.add(key)
      const fill = new DirectionalLight(0xaab8ff, 0.32)
      fill.position.set(-3, 1, 2.4)
      scene.add(fill)

      const group = new Group()
      const BASE_ROT = -0.14
      group.rotation.y = BASE_ROT
      scene.add(group)

      const shadowTex = makeShadowTexture()
      const shadowGeo = new PlaneGeometry(1.95, 2.6)
      const cardGeo = new PlaneGeometry(1.55, 2.15)

      const cards = SERVICES.map((service, i) => {
        const holder = new Group()
        // Spread wide enough that every card's title stays readable.
        // Fanned like cards held in a hand: the front one reads in full,
        // the rest peek out behind it. Hovering brings one forward.
        const f = i - 1.5
        holder.position.set(f * 0.42, -Math.abs(f) * 0.07, -i * 0.05)
        holder.rotation.z = -f * 0.15
        holder.rotation.y = f * 0.05

        const shadow = new Mesh(
          shadowGeo,
          new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
        )
        shadow.position.set(0.07, -0.12, -0.04)
        holder.add(shadow)

        const card = new Mesh(
          cardGeo,
          new MeshStandardMaterial({
            map: makeCardTexture(service),
            transparent: true,
            roughness: 0.95,
            metalness: 0,
          })
        )
        holder.add(card)

        holder.userData = { baseY: holder.position.y, baseZ: holder.position.z, lift: 0, card }
        group.add(holder)
        return holder
      })

      const pointer = new Vector2(-10, -10)
      const raycaster = new Raycaster()
      const targetRot = { x: 0, y: BASE_ROT }

      const onMove = (e) => {
        const rect = mount.getBoundingClientRect()
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
        const gx = (e.clientX / window.innerWidth - 0.5) * 2
        const gy = (e.clientY / window.innerHeight - 0.5) * 2
        targetRot.y = BASE_ROT + gx * 0.3
        targetRot.x = gy * 0.16
      }
      window.addEventListener('mousemove', onMove)

      const resize = () => {
        width = mount.clientWidth
        height = mount.clientHeight
        if (!width || !height) return
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        renderer.setSize(width, height)
      }
      window.addEventListener('resize', resize)

      const clock = new Clock()
      const render = () => {
        const t = clock.getElapsedTime()

        group.rotation.y += (targetRot.y - group.rotation.y) * 0.06
        group.rotation.x += (targetRot.x - group.rotation.x) * 0.06

        raycaster.setFromCamera(pointer, camera)
        const faces = cards.map((h) => h.userData.card)
        const hit = raycaster.intersectObjects(faces)[0]

        cards.forEach((holder, i) => {
          const hovered = hit && hit.object === holder.userData.card
          holder.userData.lift += ((hovered ? 1 : 0) - holder.userData.lift) * 0.12
          const bob = Math.sin(t * 0.65 + i * 1.2) * 0.04
          holder.position.y = holder.userData.baseY + bob + holder.userData.lift * 0.12
          holder.position.z = holder.userData.baseZ + holder.userData.lift * 0.85
          const s = 1 + holder.userData.lift * 0.07
          holder.scale.set(s, s, 1)
        })

        renderer.render(scene, camera)
      }

      if (reduced) {
        render()
      } else {
        const loop = () => {
          raf = requestAnimationFrame(loop)
          render()
        }
        loop()
      }

      renderer.userData = { onMove, resize, cardGeo, shadowGeo, shadowTex, cards }
    }

    start()

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      if (renderer) {
        const d = renderer.userData || {}
        window.removeEventListener('mousemove', d.onMove)
        window.removeEventListener('resize', d.resize)
        d.cardGeo?.dispose()
        d.shadowGeo?.dispose()
        d.shadowTex?.dispose()
        d.cards?.forEach((h) => {
          h.children.forEach((m) => {
            if (m.material.map && m.material.map !== d.shadowTex) m.material.map.dispose()
            m.material.dispose()
          })
        })
        renderer.domElement.remove()
        renderer.dispose()
      }
    }
  }, [])

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      style={{
        width: '100%',
        height: 'clamp(420px,48vw,620px)',
        pointerEvents: 'none',
      }}
    />
  )
}

function Hero() {
  return (
    <Shell id="top" style={{ paddingTop: 'clamp(28px,5vw,56px)' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0,1.25fr) minmax(0,1fr)',
          gap: 'clamp(20px,3vw,44px)',
          alignItems: 'center',
        }}
        className="herogrid"
      >
        <div>
          <Reveal>
            <h1
              style={{
                font: `500 clamp(38px,5.9vw,72px)/1.04 ${DISPLAY}`,
                fontVariationSettings: "'SOFT' 50, 'WONK' 1, 'opsz' 144",
                letterSpacing: '-.025em',
                color: C.ink,
                margin: 0,
              }}
            >
              Websites, apps and AI&nbsp;automation —{' '}
              <em
                style={{
                  fontStyle: 'italic',
                  color: C.stamp,
                  fontVariationSettings: "'SOFT' 60, 'WONK' 1",
                }}
              >
                built properly.
              </em>
            </h1>
          </Reveal>
          <Reveal delay={0.08}>
            <Lede style={{ fontSize: 'clamp(17px,1.7vw,20px)', color: C.ink, opacity: 0.78 }}>
              I'm a full-stack developer in Cape Town. I work with businesses that need something real
              built — not a template with their logo dropped on it.
            </Lede>
          </Reveal>
          <Reveal delay={0.14}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 14,
                alignItems: 'center',
                marginTop: 'clamp(24px,3vw,34px)',
              }}
            >
              <WhatsAppButton size="lg">Message me on WhatsApp</WhatsAppButton>
              <a
                className="ghost"
                href="#services"
                style={{
                  font: `600 15px/1 ${BODY}`,
                  color: C.ink,
                  textDecoration: 'none',
                  padding: '17px 22px',
                  borderRadius: 999,
                  border: `1px solid ${C.rule}`,
                }}
              >
                See what I build ↓
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <dl
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'clamp(18px,3vw,38px)',
                margin: 'clamp(28px,3.4vw,40px) 0 0',
                paddingTop: 'clamp(20px,2.6vw,26px)',
                borderTop: `1px solid ${C.rule}`,
              }}
            >
              {[
                ['Available', 'Taking work now'],
                ['Quotes', 'Fixed price, in writing'],
                ['Handover', 'Everything in your name'],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt
                    style={{
                      font: `600 11px/1 ${BODY}`,
                      letterSpacing: '.16em',
                      textTransform: 'uppercase',
                      color: C.stamp,
                      marginBottom: 7,
                    }}
                  >
                    {k}
                  </dt>
                  <dd style={{ font: `400 14.5px/1.4 ${BODY}`, color: C.muted, margin: 0 }}>{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <HeroScene />
      </div>
    </Shell>
  )
}

function TiltCard({ children, style }) {
  const ref = useRef(null)

  const onMove = (e) => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    el.style.transform = `perspective(1000px) rotateY(${(px - 0.5) * 8}deg) rotateX(${
      (0.5 - py) * 8
    }deg) translateY(-5px)`
    el.style.setProperty('--sx', `${px * 100}%`)
    el.style.setProperty('--sy', `${py * 100}%`)
  }

  const onLeave = () => {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    <article ref={ref} className="svc" onMouseMove={onMove} onMouseLeave={onLeave} style={style}>
      <span className="sheen" aria-hidden="true" />
      {children}
    </article>
  )
}

function Services() {
  return (
    <Shell id="services">
      <Reveal>
        <Eyebrow>What I build</Eyebrow>
        <SectionTitle>Four things, done thoroughly.</SectionTitle>
        <Lede>
          Most projects are some mix of these. If yours doesn't fit neatly, that's normal — message me
          and we'll work out what it actually needs.
        </Lede>
      </Reveal>

      <div
        className="cardgrid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
          gap: 'clamp(16px,2vw,24px)',
          marginTop: 'clamp(36px,4.6vw,56px)',
        }}
      >
        {SERVICES.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.06}>
            <TiltCard
              style={{
                ...cardBase,
                padding: 'clamp(24px,3vw,34px)',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform .5s cubic-bezier(.2,.7,.3,1), box-shadow .35s, border-color .35s',
              }}
            >
              <h3
                style={{
                  font: `500 clamp(21px,2.2vw,26px)/1.2 ${DISPLAY}`,
                  fontVariationSettings: "'SOFT' 40, 'WONK' 1",
                  color: C.ink,
                  margin: 0,
                  letterSpacing: '-.015em',
                }}
              >
                {s.name}
              </h3>
              <p
                style={{
                  font: `500 clamp(15px,1.5vw,17px)/1.45 ${BODY}`,
                  color: C.stamp,
                  margin: '10px 0 14px',
                }}
              >
                {s.line}
              </p>
              <p style={{ font: `400 15px/1.65 ${BODY}`, color: C.muted, margin: 0, flex: 1 }}>{s.body}</p>
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: '22px 0 0',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                {s.tags.map((t) => (
                  <li
                    key={t}
                    style={{
                      font: `500 12.5px/1 ${BODY}`,
                      color: C.muted,
                      background: C.paper,
                      border: `1px solid ${C.rule}`,
                      borderRadius: 999,
                      padding: '7px 12px',
                    }}
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </Shell>
  )
}

function Process() {
  return (
    <Shell id="process">
      <Reveal>
        <Eyebrow>How it works</Eyebrow>
        <SectionTitle>No surprises, at any point.</SectionTitle>
        <Lede>
          You've probably been burned by a developer before. Most people have. Here's exactly how this
          goes.
        </Lede>
      </Reveal>

      <ol
        style={{
          listStyle: 'none',
          padding: 0,
          margin: 'clamp(36px,4.6vw,56px) 0 0',
          display: 'grid',
          gap: 0,
        }}
      >
        {PROCESS.map((p, i) => (
          <Reveal key={p.n} delay={i * 0.05}>
            <li
              style={{
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0,1fr)',
                gap: 'clamp(18px,3vw,38px)',
                padding: 'clamp(22px,2.8vw,30px) 0',
                borderTop: i === 0 ? 'none' : `1px solid ${C.rule}`,
              }}
              className="step"
            >
              <div
                style={{
                  font: `500 clamp(30px,4vw,46px)/1 ${DISPLAY}`,
                  fontVariationSettings: "'SOFT' 60, 'WONK' 1, 'opsz' 120",
                  color: C.stamp,
                  opacity: 0.42,
                  fontStyle: 'italic',
                  minWidth: '1.6em',
                }}
                aria-hidden="true"
              >
                {p.n}
              </div>
              <div>
                <h3
                  style={{
                    font: `500 clamp(20px,2.2vw,27px)/1.2 ${DISPLAY}`,
                    fontVariationSettings: "'SOFT' 40, 'WONK' 1",
                    color: C.ink,
                    margin: 0,
                    letterSpacing: '-.015em',
                  }}
                >
                  {p.t}
                </h3>
                <p
                  style={{
                    font: `400 clamp(15px,1.5vw,16.5px)/1.65 ${BODY}`,
                    color: C.muted,
                    margin: '9px 0 0',
                    maxWidth: 660,
                  }}
                >
                  {p.b}
                </p>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </Shell>
  )
}

function Contact() {
  return (
    <Shell id="contact" style={{ paddingBottom: 'clamp(80px,9vw,120px)' }}>
      <Reveal>
        <div
          style={{
            ...cardBase,
            padding: 'clamp(32px,5vw,64px)',
            display: 'grid',
            gridTemplateColumns: 'minmax(0,1.25fr) minmax(0,.85fr)',
            gap: 'clamp(28px,4vw,56px)',
            alignItems: 'center',
          }}
          className="contactcard"
        >
          <div>
            <Eyebrow>Start here</Eyebrow>
            <h2
              style={{
                font: `500 clamp(28px,4.2vw,48px)/1.08 ${DISPLAY}`,
                fontVariationSettings: "'SOFT' 50, 'WONK' 1, 'opsz' 110",
                letterSpacing: '-.02em',
                color: C.ink,
                margin: 0,
              }}
            >
              Tell me what you're trying to build.
            </h2>
            <Lede>
              A rough idea is enough to start. I'll ask the questions that turn it into something
              quotable — and I'll tell you if I'm not the right person for it.
            </Lede>
            <div style={{ marginTop: 'clamp(24px,3vw,32px)' }}>
              <WhatsAppButton size="lg">Message me on WhatsApp</WhatsAppButton>
            </div>
          </div>

          <div
            style={{
              background: C.paper,
              border: `1px solid ${C.rule}`,
              borderRadius: 14,
              padding: 'clamp(22px,2.6vw,28px)',
            }}
          >
            <p
              style={{
                font: `500 15px/1.55 ${BODY}`,
                color: C.ink,
                margin: '0 0 18px',
              }}
            >
              No pricing page on purpose — every project is different. Tell me what you need and I'll
              quote you honestly.
            </p>
            <div style={{ height: 1, background: C.rule, margin: '0 0 18px' }} />
            <dl style={{ margin: 0, display: 'grid', gap: 14 }}>
              <div>
                <dt style={{ font: `600 11px/1 ${BODY}`, letterSpacing: '.16em', textTransform: 'uppercase', color: C.stamp, marginBottom: 6 }}>
                  Email
                </dt>
                <dd style={{ margin: 0 }}>
                  <a className="link" href={`mailto:${EMAIL}`} style={{ font: `400 15px/1.4 ${BODY}`, color: C.ink }}>
                    {EMAIL}
                  </a>
                </dd>
              </div>
              <div>
                <dt style={{ font: `600 11px/1 ${BODY}`, letterSpacing: '.16em', textTransform: 'uppercase', color: C.stamp, marginBottom: 6 }}>
                  Based in
                </dt>
                <dd style={{ margin: 0, font: `400 15px/1.4 ${BODY}`, color: C.muted }}>
                  Cape Town — remote work welcome, anywhere in SA
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </Reveal>

      <footer
        style={{
          marginTop: 'clamp(40px,5vw,64px)',
          paddingTop: 22,
          borderTop: `1px solid ${C.rule}`,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          justifyContent: 'space-between',
          font: `400 13.5px/1.5 ${BODY}`,
          color: C.muted,
        }}
      >
        <span>© {new Date().getFullYear()} Ezechias Mulamba</span>
        <a className="link" href="https://github.com/ezechias1" target="_blank" rel="noreferrer" style={{ color: C.muted }}>
          github.com/ezechias1
        </a>
      </footer>
    </Shell>
  )
}

export default function App() {
  return (
    <div style={{ background: C.paper, color: C.ink, minHeight: '100vh', overflowX: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..900,0..100,0..1;1,9..144,300..900,0..100,0..1&family=Karla:wght@300..800&display=swap');

        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; -webkit-font-smoothing: antialiased; background: ${C.paper}; }

        /* A faint paper tooth over the ground — depth without an image. */
        body::before {
          content: '';
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          opacity: .5;
          background-image:
            radial-gradient(circle at 18% 12%, rgba(255,255,255,.55), transparent 46%),
            radial-gradient(circle at 84% 78%, rgba(39,53,126,.05), transparent 52%);
        }
        #root { position: relative; z-index: 1; }

        a.navlink:hover, a.link:hover { color: ${C.stamp}; }
        a.link { text-decoration-color: ${C.rule}; text-underline-offset: 3px; }

        a.wa:hover { filter: brightness(1.08); }
        a.ghost:hover { background: ${C.paperDeep}; border-color: ${C.ink}; }

        .svc { position: relative; will-change: transform; }
        .svc > *:not(.sheen) { position: relative; z-index: 1; }
        .sheen {
          position: absolute;
          inset: 0;
          border-radius: 18px;
          pointer-events: none;
          z-index: 0;
          opacity: 0;
          transition: opacity .4s ease;
          background: radial-gradient(340px circle at var(--sx,50%) var(--sy,0%), rgba(255,255,255,.9), rgba(255,255,255,0) 62%);
        }
        .svc:hover .sheen { opacity: .6; }
        .svc:hover {
          border-color: ${C.stamp};
          box-shadow: 0 1px 0 rgba(36,27,18,.04), 0 34px 60px -26px rgba(36,27,18,.55);
        }
        .herocard:hover { transform: rotate(0deg); }

        :focus-visible {
          outline: 2px solid ${C.stamp};
          outline-offset: 3px;
          border-radius: 4px;
        }

        @media (max-width: 860px) {
          .herogrid, .contactcard { grid-template-columns: minmax(0,1fr) !important; }
          .herocard { transform: rotate(-1deg) !important; }
        }
        @media (max-width: 760px) {
          .cardgrid { grid-template-columns: minmax(0,1fr) !important; }
        }
        @media (max-width: 560px) {
          .step { grid-template-columns: minmax(0,1fr) !important; gap: 6px !important; }
        }

        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
          .reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
          .svc, .herocard { transition: none !important; transform: none !important; }
          .svc:hover { transform: none; }
        }
      `}</style>

      <Nav />
      <main>
        <Hero />
        <Services />
        <Process />
        <Contact />
      </main>
    </div>
  )
}
