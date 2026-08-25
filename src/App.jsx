import { useEffect, useRef, useState } from 'react'
import {
  Clock,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector4,
  WebGLRenderer,
} from 'three'

/* ------------------------------------------------------------------ *
 * Tokens — deep water. Near-black blue, aqua, ice. No warm cast.
 * ------------------------------------------------------------------ */
const C = {
  abyss: '#03080D',
  glass: 'rgba(6,17,25,.70)',
  glassHi: 'rgba(11,27,38,.80)',
  text: '#E9F6F8',
  muted: 'rgba(233,246,248,.60)',
  rule: 'rgba(255,255,255,.13)',
  ruleHi: 'rgba(95,232,208,.45)',
  aqua: '#5FE8D0',
  ice: '#8FD6FF',
  action: '#25D366',
  actionInk: '#03210F',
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

const QUAD_VERT = 'void main(){ gl_Position = vec4(position, 1.0); }'

const MAX_RIPPLES = 14

const WATER_FRAG = `
precision highp float;

uniform vec2  uRes;
uniform float uTime;
uniform float uScroll;
uniform vec2  uMouse;                    // world space, or far away when absent
uniform vec4  uRipples[${MAX_RIPPLES}];  // xy = origin, z = birth time, w = strength

// Height of the surface at p. Ambient swell keeps it alive; each ripple
// is an expanding wavefront that decays with age and distance, so a
// click reads as a splash and a moving cursor drags a wake.
float surface(vec2 p, float t){
  float h = 0.0;

  h += sin(p.x * 1.15 + t * 0.62) * 0.34;
  h += sin(p.y * 0.94 - t * 0.48) * 0.30;
  h += sin((p.x + p.y) * 1.63 + t * 0.85) * 0.20;
  h += sin((p.x - p.y) * 2.42 - t * 1.10) * 0.14;
  h += sin(p.x * 4.10 - t * 1.45) * 0.075;
  h += sin(p.y * 5.30 + t * 1.70) * 0.062;
  h += sin((p.x * 0.7 + p.y * 1.3) * 7.9 + t * 2.15) * 0.030;
  h += sin((p.x * 1.4 - p.y * 0.6) * 10.7 - t * 2.60) * 0.020;

  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = uRipples[i];
    if (r.w <= 0.0) continue;
    float age = t - r.z;
    if (age < 0.0 || age > 7.0) continue;

    float d = distance(p, r.xy);
    float front = age * 1.55;
    float ring = d - front;

    float env = exp(-abs(ring) * 1.9) * exp(-age * 0.46) * exp(-d * 0.16);
    h += sin(ring * 12.5) * env * r.w * 1.35;
  }

  // The cursor keeps a small dimple under it.
  float dm = distance(p, uMouse);
  h += exp(-dm * dm * 3.2) * 0.16 * sin(t * 3.1 - dm * 6.0);

  return h;
}

float caustic(vec2 p, float t){
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float tt = t * 0.30 * (1.0 - (3.0 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return clamp(pow(abs(c), 5.0), 0.0, 1.0);
}

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 6.0;
  float t = uTime;

  float e = 0.012;
  float h  = surface(p, t);
  float hx = surface(p + vec2(e, 0.0), t) - h;
  float hy = surface(p + vec2(0.0, e), t) - h;

  vec3 n = normalize(vec3(-hx * 15.0, -hy * 15.0, 0.34));

  // Depth. Darker toward the bottom of the page, opening up above.
  float depth = clamp(uv.y + uScroll * 0.18, 0.0, 1.4);
  vec3 abyss   = vec3(0.010, 0.030, 0.052);
  vec3 shallow = vec3(0.022, 0.105, 0.150);
  vec3 col = mix(abyss, shallow, smoothstep(-0.1, 1.15, depth));

  // Light bending through the surface.
  vec2 cuv = p * 2.15 + n.xy * 0.40;
  float ca = caustic(cuv, t);
  col += vec3(0.05, 0.26, 0.30) * ca * (0.24 + depth * 0.30);

  // Two speculars: a tight glint and a broader sheen.
  vec3 L1 = normalize(vec3(0.34, 0.60, 0.72));
  float s1 = pow(max(dot(n, normalize(L1 + vec3(0.0, 0.0, 1.0))), 0.0), 84.0);
  col += vec3(0.75, 0.96, 1.00) * min(s1, 1.0) * 1.55;

  vec3 L2 = normalize(vec3(-0.52, 0.28, 0.80));
  float s2 = pow(max(dot(n, normalize(L2 + vec3(0.0, 0.0, 1.0))), 0.0), 26.0);
  col += vec3(0.13, 0.58, 0.70) * min(s2, 1.0) * 0.55;

  // Grazing sheen.
  float fres = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.0);
  col += vec3(0.045, 0.250, 0.330) * fres * 0.60;

  // Foam on the steepest water — where a splash breaks.
  float steep = clamp(length(vec2(hx, hy)) * 34.0, 0.0, 1.0);
  col += vec3(0.74, 0.94, 1.00) * smoothstep(0.36, 0.98, steep) * 0.46;

  // Cool depth low down. No warm cast anywhere.
  col += vec3(0.012, 0.070, 0.135) * (1.0 - smoothstep(0.0, 1.0, depth)) * 0.55;

  float vig = smoothstep(1.45, 0.30, length((uv - 0.5) * vec2(1.15, 1.0)));
  col *= 0.40 + vig * 0.52;

  col += (hash(gl_FragCoord.xy + fract(t) * 71.3) - 0.5) * 0.014;
  col = pow(clamp(col, 0.0, 1.0), vec3(0.95));

  gl_FragColor = vec4(col, 1.0);
}
`

/* ------------------------------------------------------------------ *
 * Water background.
 *
 * The surface is evaluated analytically in the fragment shader: layered
 * swell for the ambient motion, plus a ring buffer of expanding
 * wavefronts. Moving the cursor drags a wake, clicking drops a splash,
 * and droplets land on their own so the water is never still.
 * ------------------------------------------------------------------ */
function WaterBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: false })
    } catch {
      return // no WebGL: the page keeps its flat background and still reads
    }

    const small = window.innerWidth < 700
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.2 : 1.6))
    renderer.setSize(window.innerWidth, window.innerHeight)

    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const quad = new PlaneGeometry(2, 2)

    const ripples = Array.from({ length: MAX_RIPPLES }, () => new Vector4(0, 0, -100, 0))
    const uniforms = {
      uRes: { value: new Vector2() },
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new Vector2(-999, -999) },
      uRipples: { value: ripples },
    }

    const material = new ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: WATER_FRAG,
      uniforms,
    })
    scene.add(new Mesh(quad, material))

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight)
      const dpr = renderer.getPixelRatio()
      uniforms.uRes.value.set(window.innerWidth * dpr, window.innerHeight * dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    const clock = new Clock()
    let cursor = 0
    const addRipple = (x, y, strength) => {
      ripples[cursor].set(x, y, clock.getElapsedTime(), strength)
      cursor = (cursor + 1) % MAX_RIPPLES
    }

    const toWorld = (clientX, clientY) => {
      const aspect = window.innerWidth / window.innerHeight
      return [
        (clientX / window.innerWidth - 0.5) * aspect * 6.0,
        (0.5 - clientY / window.innerHeight) * 6.0,
      ]
    }

    let lastX = 0
    let lastY = 0
    let lastSpawn = 0

    const onMove = (e) => {
      const [x, y] = toWorld(e.clientX, e.clientY)
      uniforms.uMouse.value.set(x, y)
      const moved = Math.hypot(e.clientX - lastX, e.clientY - lastY)
      const now = clock.getElapsedTime()
      if (moved > 26 && now - lastSpawn > 0.06) {
        addRipple(x, y, Math.min(0.05 + moved / 900, 0.13))
        lastSpawn = now
        lastX = e.clientX
        lastY = e.clientY
      }
    }
    const onDown = (e) => {
      const [x, y] = toWorld(e.clientX, e.clientY)
      addRipple(x, y, 0.42) // a proper splash
    }
    const onLeave = () => uniforms.uMouse.value.set(-999, -999)
    const onTouch = (e) => {
      const tt = e.touches[0]
      if (!tt) return
      const [x, y] = toWorld(tt.clientX, tt.clientY)
      uniforms.uMouse.value.set(x, y)
      const now = clock.getElapsedTime()
      if (now - lastSpawn > 0.09) {
        addRipple(x, y, 0.2)
        lastSpawn = now
      }
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mousedown', onDown, { passive: true })
    window.addEventListener('touchstart', onTouch, { passive: true })
    window.addEventListener('touchmove', onTouch, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    let scrollTarget = 0
    const onScroll = () => {
      const range = document.body.scrollHeight - window.innerHeight
      scrollTarget = range > 0 ? window.scrollY / range : 0
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    // Seed a few so the surface has something going on immediately.
    for (let i = 0; i < 4; i++) {
      addRipple((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5, 0.10 + Math.random() * 0.08)
    }

    let raf
    let nextDrop = 0.6
    const frame = () => {
      raf = requestAnimationFrame(frame)
      const t = clock.getElapsedTime()

      if (t > nextDrop) {
        addRipple((Math.random() - 0.5) * 7.6, (Math.random() - 0.5) * 5.4, 0.13 + Math.random() * 0.15)
        nextDrop = t + 0.32 + Math.random() * 0.7
      }

      uniforms.uTime.value = t
      uniforms.uScroll.value += (scrollTarget - uniforms.uScroll.value) * 0.05
      renderer.render(scene, camera)
    }

    if (reduced) {
      uniforms.uTime.value = 2.4
      renderer.render(scene, camera)
    } else {
      frame()
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('touchstart', onTouch)
      window.removeEventListener('touchmove', onTouch)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('mouseleave', onLeave)
      quad.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, zIndex: 0, display: 'block' }}
    />
  )
}

/* ------------------------------------------------------------------ *
 * Presentational pieces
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
        transform: shown ? 'none' : 'translateY(22px)',
        transition: `opacity .8s cubic-bezier(.2,.7,.3,1) ${delay}s, transform .8s cubic-bezier(.2,.7,.3,1) ${delay}s`,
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
      padding: 'clamp(64px,8vw,110px) clamp(20px,5vw,44px)',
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
      letterSpacing: '.2em',
      textTransform: 'uppercase',
      color: C.aqua,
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
      color: C.text,
      margin: 0,
      textShadow: '0 4px 30px rgba(0,0,0,.7)',
    }}
  >
    {children}
  </h2>
)

const Lede = ({ children, style }) => (
  <p
    style={{
      font: `400 clamp(16px,1.5vw,18px)/1.68 ${BODY}`,
      color: C.muted,
      maxWidth: 620,
      margin: 'clamp(16px,2vw,20px) 0 0',
      textShadow: '0 2px 18px rgba(0,0,0,.6)',
      ...style,
    }}
  >
    {children}
  </p>
)

const glass = {
  background: C.glass,
  backdropFilter: 'blur(22px) saturate(1.25)',
  WebkitBackdropFilter: 'blur(22px) saturate(1.25)',
  border: `1px solid ${C.rule}`,
  borderRadius: 16,
  boxShadow: '0 30px 70px -34px rgba(0,0,0,.95), inset 0 1px 0 rgba(255,255,255,.06)',
}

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
        color: C.actionInk,
        textDecoration: 'none',
        font: `700 ${big ? 'clamp(16px,1.7vw,18px)' : '15px'}/1 ${BODY}`,
        padding: big ? '18px 28px' : '13px 20px',
        borderRadius: 999,
        boxShadow: '0 12px 32px -12px rgba(37,211,102,.6)',
      }}
    >
      <svg width={big ? 20 : 17} height={big ? 20 : 17} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.22 8.22 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.15.16-.29.18-.53.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.44.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.47c-.16 0-.43.06-.65.31-.22.25-.85.83-.85 2.03s.87 2.35.99 2.51c.12.16 1.71 2.62 4.15 3.67.58.25 1.03.4 1.39.51.58.19 1.11.16 1.53.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.11-.22-.17-.47-.29Z" />
      </svg>
      {children}
    </a>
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
    el.style.transform = `perspective(1000px) rotateY(${(px - 0.5) * 7}deg) rotateX(${
      (0.5 - py) * 7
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
        background: solid ? 'rgba(3,8,13,.72)' : 'transparent',
        backdropFilter: solid ? 'blur(16px)' : 'none',
        WebkitBackdropFilter: solid ? 'blur(16px)' : 'none',
        borderBottom: `1px solid ${solid ? C.rule : 'transparent'}`,
        transition: 'background .35s, border-color .35s',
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
            color: C.text,
            textDecoration: 'none',
            letterSpacing: '-.01em',
          }}
        >
          Ezechias Mulamba
        </a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(14px,2.4vw,30px)' }}>
          {NAV.slice(1, 3).map(([href, label]) => (
            <a key={href} className="navlink" href={href} style={{ font: `500 15px/1 ${BODY}`, color: C.muted, textDecoration: 'none' }}>
              {label}
            </a>
          ))}
          <WhatsAppButton>Message me</WhatsAppButton>
        </div>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <Shell
      id="top"
      style={{
        minHeight: 'calc(100vh - 66px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        paddingTop: 'clamp(40px,7vw,80px)',
      }}
    >
      <Reveal>
        <h1
          style={{
            font: `500 clamp(40px,7vw,88px)/1.02 ${DISPLAY}`,
            fontVariationSettings: "'SOFT' 50, 'WONK' 1, 'opsz' 144",
            letterSpacing: '-.028em',
            color: C.text,
            margin: 0,
            maxWidth: 15 + 'ch',
            textShadow: '0 6px 44px rgba(0,0,0,.85)',
          }}
        >
          Websites, apps and AI&nbsp;automation —{' '}
          <em
            style={{
              fontStyle: 'italic',
              color: C.aqua,
              fontVariationSettings: "'SOFT' 60, 'WONK' 1",
              textShadow: '0 0 46px rgba(95,232,208,.45)',
            }}
          >
            built properly.
          </em>
        </h1>
      </Reveal>

      <Reveal delay={0.1}>
        <Lede style={{ fontSize: 'clamp(17px,1.7vw,20px)', color: 'rgba(233,246,248,.82)' }}>
          I'm a full-stack developer in Cape Town. I work with businesses that need something real
          built — not a template with their logo dropped on it.
        </Lede>
      </Reveal>

      <Reveal delay={0.18}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', marginTop: 'clamp(26px,3.4vw,38px)' }}>
          <WhatsAppButton size="lg">Message me on WhatsApp</WhatsAppButton>
          <a
            className="ghost"
            href="#services"
            style={{
              font: `600 15px/1 ${BODY}`,
              color: C.text,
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

      <Reveal delay={0.26}>
        <dl
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'clamp(18px,3vw,40px)',
            margin: 'clamp(34px,4.4vw,54px) 0 0',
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
              <dt style={{ font: `600 11px/1 ${BODY}`, letterSpacing: '.18em', textTransform: 'uppercase', color: C.aqua, marginBottom: 7 }}>
                {k}
              </dt>
              <dd style={{ font: `400 14.5px/1.4 ${BODY}`, color: C.muted, margin: 0 }}>{v}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </Shell>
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
          gap: 'clamp(16px,2vw,22px)',
          marginTop: 'clamp(36px,4.6vw,56px)',
        }}
      >
        {SERVICES.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.06}>
            <TiltCard
              style={{
                ...glass,
                padding: 'clamp(24px,3vw,34px)',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform .5s cubic-bezier(.2,.7,.3,1), box-shadow .35s, border-color .35s',
              }}
            >
              <div style={{ font: `600 11px/1 ${BODY}`, letterSpacing: '.2em', color: C.aqua, marginBottom: 16 }}>{s.n}</div>
              <h3
                style={{
                  font: `500 clamp(21px,2.2vw,27px)/1.2 ${DISPLAY}`,
                  fontVariationSettings: "'SOFT' 40, 'WONK' 1",
                  color: C.text,
                  margin: 0,
                  letterSpacing: '-.015em',
                }}
              >
                {s.name}
              </h3>
              <p style={{ font: `500 clamp(15px,1.5vw,17px)/1.45 ${BODY}`, color: C.ice, margin: '10px 0 14px' }}>{s.line}</p>
              <p style={{ font: `400 15px/1.68 ${BODY}`, color: C.muted, margin: 0, flex: 1 }}>{s.body}</p>
              <ul style={{ listStyle: 'none', padding: 0, margin: '22px 0 0', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {s.tags.map((t) => (
                  <li
                    key={t}
                    className="tag"
                    style={{
                      font: `500 12.5px/1 ${BODY}`,
                      color: C.muted,
                      background: 'rgba(255,255,255,.04)',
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

      <Reveal delay={0.08}>
        <ol style={{ listStyle: 'none', padding: 'clamp(8px,1.4vw,18px) clamp(20px,3vw,38px)', margin: 'clamp(36px,4.6vw,56px) 0 0', ...glass }}>
          {PROCESS.map((p, i) => (
            <li
              key={p.n}
              className="step"
              style={{
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0,1fr)',
                gap: 'clamp(18px,3vw,38px)',
                padding: 'clamp(22px,2.8vw,30px) 0',
                borderTop: i === 0 ? 'none' : `1px solid ${C.rule}`,
              }}
            >
              <div
                style={{
                  font: `500 clamp(30px,4vw,46px)/1 ${DISPLAY}`,
                  fontVariationSettings: "'SOFT' 60, 'WONK' 1, 'opsz' 120",
                  color: C.aqua,
                  opacity: 0.5,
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
                    color: C.text,
                    margin: 0,
                    letterSpacing: '-.015em',
                  }}
                >
                  {p.t}
                </h3>
                <p style={{ font: `400 clamp(15px,1.5vw,16.5px)/1.68 ${BODY}`, color: C.muted, margin: '9px 0 0', maxWidth: 660 }}>
                  {p.b}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>
    </Shell>
  )
}

function Contact() {
  return (
    <Shell id="contact" style={{ paddingBottom: 'clamp(80px,9vw,120px)' }}>
      <Reveal>
        <div
          className="contactcard"
          style={{
            ...glass,
            padding: 'clamp(32px,5vw,64px)',
            display: 'grid',
            gridTemplateColumns: 'minmax(0,1.25fr) minmax(0,.85fr)',
            gap: 'clamp(28px,4vw,56px)',
            alignItems: 'center',
          }}
        >
          <div>
            <Eyebrow>Start here</Eyebrow>
            <h2
              style={{
                font: `500 clamp(28px,4.2vw,48px)/1.08 ${DISPLAY}`,
                fontVariationSettings: "'SOFT' 50, 'WONK' 1, 'opsz' 110",
                letterSpacing: '-.02em',
                color: C.text,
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

          <div style={{ background: 'rgba(255,255,255,.04)', border: `1px solid ${C.rule}`, borderRadius: 12, padding: 'clamp(22px,2.6vw,28px)' }}>
            <p style={{ font: `500 15px/1.6 ${BODY}`, color: C.text, margin: '0 0 18px' }}>
              No pricing page on purpose — every project is different. Tell me what you need and I'll
              quote you honestly.
            </p>
            <div style={{ height: 1, background: C.rule, margin: '0 0 18px' }} />
            <dl style={{ margin: 0, display: 'grid', gap: 14 }}>
              <div>
                <dt style={{ font: `600 11px/1 ${BODY}`, letterSpacing: '.18em', textTransform: 'uppercase', color: C.aqua, marginBottom: 6 }}>Email</dt>
                <dd style={{ margin: 0 }}>
                  <a className="link" href={`mailto:${EMAIL}`} style={{ font: `400 15px/1.4 ${BODY}`, color: C.text }}>
                    {EMAIL}
                  </a>
                </dd>
              </div>
              <div>
                <dt style={{ font: `600 11px/1 ${BODY}`, letterSpacing: '.18em', textTransform: 'uppercase', color: C.aqua, marginBottom: 6 }}>Based in</dt>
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
    <div style={{ background: C.abyss, color: C.text, minHeight: '100vh', overflowX: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..900,0..100,0..1;1,9..144,300..900,0..100,0..1&family=Karla:wght@300..800&display=swap');

        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; -webkit-font-smoothing: antialiased; background: ${C.abyss}; }
        ::selection { background: ${C.aqua}; color: ${C.abyss}; }

        a.navlink:hover, a.link:hover { color: ${C.aqua}; }
        a.link { text-decoration-color: ${C.rule}; text-underline-offset: 3px; }
        a.wa:hover { filter: brightness(1.1); }
        a.ghost:hover { background: rgba(255,255,255,.06); border-color: ${C.aqua}; }
        .tag { transition: border-color .3s, color .3s; }
        .svc:hover .tag { border-color: rgba(95,232,208,.3); }

        .svc { position: relative; will-change: transform; }
        .svc > *:not(.sheen) { position: relative; z-index: 1; }
        .sheen {
          position: absolute; inset: 0; border-radius: 16px;
          pointer-events: none; z-index: 0; opacity: 0;
          transition: opacity .4s ease;
          background: radial-gradient(340px circle at var(--sx,50%) var(--sy,0%), rgba(95,232,208,.16), rgba(95,232,208,0) 62%);
        }
        .svc:hover .sheen { opacity: 1; }
        .svc:hover { border-color: ${C.ruleHi}; }

        :focus-visible { outline: 2px solid ${C.aqua}; outline-offset: 3px; border-radius: 4px; }

        @media (max-width: 860px) {
          .contactcard { grid-template-columns: minmax(0,1fr) !important; }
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
          .svc { transition: none !important; transform: none !important; }
        }
      `}</style>

      <WaterBackground />

      {/* Scrim: keeps type legible over moving water. */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, rgba(3,8,13,.55) 0%, rgba(3,8,13,.38) 40%, rgba(3,8,13,.60) 100%)',
        }}
      />

      <div style={{ position: 'relative', zIndex: 2 }}>
        <Nav />
        <main>
          <Hero />
          <Services />
          <Process />
          <Contact />
        </main>
      </div>
    </div>
  )
}
