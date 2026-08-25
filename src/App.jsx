import { useEffect, useRef, useState } from 'react'
import {
  CanvasTexture,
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
    detail: {
      gets: [
        'A design made for your business — not a theme with your logo dropped on it',
        'Mobile-first, because that is where nearly all of your visitors are',
        'Fast on a bad connection, which is most connections',
        'Findable: real page titles, structured data, a sitemap that works',
        'Code, hosting and domain in your name from the first day',
      ],
      fit: "You have no site, or one you can't change without paying someone every time.",
    },
    line: 'The site your business should already have.',
    body: "Fast, mobile-first, and built to be found. Whether it's a few pages that explain what you do or a full online store, you own the code and the hosting — no monthly ransom to a page-builder you can't leave.",
    tags: ['Marketing sites', 'Online stores', 'Landing pages', 'SEO basics'],
  },
  {
    n: '02',
    name: 'Web apps',
    detail: {
      gets: [
        'A tool shaped around your process instead of a product you bend to fit',
        'Accounts and permissions, so staff and clients see different things',
        'Your data exportable whenever you want it — no lock-in',
        'An admin view, so routine fixes do not need me',
      ],
      fit: 'You are running something that matters in five spreadsheets and a WhatsApp group.',
    },
    line: 'Software that fits how you actually work.',
    body: "Booking systems, dashboards, internal tools, client portals. The kind of thing you're currently doing in five spreadsheets and a WhatsApp group. Built around your process instead of forcing your process into someone else's product.",
    tags: ['Dashboards', 'Booking systems', 'Internal tools', 'Client portals'],
  },
  {
    n: '03',
    name: 'Progressive web apps',
    detail: {
      gets: [
        'Installs to the home screen straight from the browser — no app store',
        'Works offline and syncs once the signal comes back',
        'Push notifications on Android and iOS',
        'One codebase for phone, tablet and desktop',
      ],
      fit: 'You need an app, but not the cost and review queues of two native ones.',
    },
    line: 'App-like, without the app store.',
    body: "Installs to the home screen, works offline, sends notifications — but it's a website underneath. One build for iOS, Android and desktop. No review queues, no 30% cut, no separate codebases to maintain.",
    tags: ['Offline-first', 'Installable', 'Push notifications', 'One codebase'],
  },
  {
    n: '04',
    name: 'AI automation',
    detail: {
      gets: [
        'An honest look at whether AI actually solves it — sometimes it does not',
        'The repetitive step automated, with a human check where being wrong is expensive',
        'Running costs estimated before you commit to anything',
        'A defined fallback for when the model gets it wrong, because it will',
      ],
      fit: 'Your team loses hours a week to something a machine could draft.',
    },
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

const GITHUB_USER = 'ezechias1'

/* ------------------------------------------------------------------ *
 * Selected work.
 *
 * These six are the ones worth reading about rather than skimming, so
 * they carry a written account instead of a repo description. Nothing
 * here is invented — it is the same copy as the studio site, which was
 * written from the actual builds.
 * ------------------------------------------------------------------ */
const WORK = [
  {
    n: '01',
    name: 'Headless Brand Platform',
    meta: 'Production · OneDayOnly',
    line: 'Migrated brand pages off a Magento 1 monolith that had become too slow to keep.',
    body: "Content runs on Sanity and renders through Astro, then gets stitched into the live site at the edge by a Cloudflare Worker so the legacy platform and the new one serve as one site. Deploys go out through Wrangler via Bitbucket Pipelines. The hard part wasn't the CMS — it was the stitching layer, where routing has to stay invisible to the customer.",
    stack: ['Sanity', 'Astro', 'Cloudflare Workers', 'Wrangler'],
  },
  {
    n: '02',
    name: 'Deep Sea Protocol',
    meta: 'Solo build',
    line: 'B2B lead research that runs itself.',
    body: 'A multi-agent graph crawls a target company, enriches what it finds against people data, then writes a usable brief. Built on LangGraph so each agent has a defined role and the whole run stays inspectable when it goes wrong — which, with agents, it does.',
    stack: ['FastAPI', 'LangGraph', 'Gemini 1.5 Pro', 'Firecrawl'],
    repo: 'deep-sea-protocol',
  },
  {
    n: '03',
    name: 'OneDayOnly Redesign',
    meta: 'Unsolicited · 130 pages',
    line: 'A full reimagining of the daily-deals site I work at.',
    body: 'Built the entire frontend before anyone asked for it — cart, wishlist, search, dark mode, page transitions, across 130 routes. State in Zustand, motion in Framer. Started as a way to learn Next.js 16 properly and turned into the largest thing in my portfolio.',
    stack: ['Next.js 16', 'Tailwind', 'Framer Motion', 'Zustand'],
    repo: 'onedayonly-redesign',
  },
  {
    n: '04',
    name: 'Multi-Store Commerce',
    meta: 'Production · OneDayOnly',
    line: 'Four Shopify storefronts stood up for launch.',
    body: 'Wired end to end with GA4 event tracking and conversion pipelines into Meta and Google Ads. Most of the work was making the analytics agree with each other — a purchase should count once, in every system, with the same value attached.',
    stack: ['Shopify', 'GA4', 'Meta Ads', 'Google Ads'],
  },
  {
    n: '05',
    name: 'Nexus AI',
    meta: 'Solo build',
    line: 'A chat platform that actually remembers you.',
    body: "Vector-backed persistent memory across sessions, which is the part most AI products skip. Embeddings live in pgvector, retrieval is scoped per user, and memory gets summarised on write so context doesn't grow without bound.",
    stack: ['Next.js', 'pgvector', 'Supabase'],
    repo: 'nexus-ai',
  },
  {
    n: '06',
    name: 'BudgetWise',
    meta: 'Side venture · Live trial',
    line: 'A budgeting PWA I built and still run.',
    body: 'Row-level security across every table, Postgres edge functions, and bank feeds in progress. I wrote the security audit myself and it found real gaps — which taught me more about Postgres permissions than any tutorial did.',
    stack: ['React 18', 'TypeScript', 'Supabase', 'Capacitor'],
    repo: 'BudgetWise-React',
  },
]

// The featured six already have their own write-ups, so the live list
// below skips them rather than saying everything twice.
const FEATURED_REPOS = new Set(WORK.map((w) => w.repo).filter(Boolean))

/* Baked from the GitHub API. The page fetches the live list on mount and
 * replaces this; it only ever shows if the request fails or the
 * unauthenticated rate limit is spent, so the page is never empty. */
const REPO_SNAPSHOT = [
  { name: 'BudgetWise-React', desc: 'BudgetWise React port — Vite + React 18 + TS + Supabase + Capacitor', lang: 'TypeScript', url: 'https://github.com/ezechias1/BudgetWise-React', upd: '2026-08-25' },
  { name: 'ezechias-studio', desc: '', lang: 'JavaScript', url: 'https://github.com/ezechias1/ezechias-studio', upd: '2026-08-25' },
  { name: 'ezechias-freelance', desc: '', lang: '', url: 'https://github.com/ezechias1/ezechias-freelance', upd: '2026-08-25' },
  { name: 'budgetwise-website', desc: 'Marketing website for the BudgetWise budgeting app — landing page, features overview, and signup flow', lang: 'HTML', url: 'https://github.com/ezechias1/budgetwise-website', upd: '2026-08-11' },
  { name: 'battery-stock-tracker', desc: 'React + TS stock tracker for a car-battery shop. 100 seeded products, localStorage demo, mobile-responsive.', lang: 'TypeScript', url: 'https://github.com/ezechias1/battery-stock-tracker', upd: '2026-05-25' },
  { name: 'claude-skill-explain-three-levels', desc: 'Claude Code skill that explains every task three ways — junior, mid, senior — so you learn dev vocabulary while doing real work.', lang: '', url: 'https://github.com/ezechias1/claude-skill-explain-three-levels', upd: '2026-05-25' },
  { name: 'andrej-karpathy-skills', desc: 'A single CLAUDE.md file to improve Claude Code behavior, derived from Andrej Karpathy\'s observations on LLM coding pitfalls.', lang: '', url: 'https://github.com/ezechias1/andrej-karpathy-skills', upd: '2026-05-13' },
  { name: 'jefte-portfolio-v2', desc: '', lang: 'HTML', url: 'https://github.com/ezechias1/jefte-portfolio-v2', upd: '2026-04-22' },
  { name: 'gsw-stats', desc: 'Golden State Warriors player stats showcase — dark-themed multi-page website with career stats, legends, and player comparison', lang: 'JavaScript', url: 'https://github.com/ezechias1/gsw-stats', upd: '2026-04-06' },
  { name: 'jefte-portfolio', desc: '', lang: 'JavaScript', url: 'https://github.com/ezechias1/jefte-portfolio', upd: '2026-03-26' },
  { name: 'nexus-ai', desc: 'Production-ready AI chat platform with persistent memory system', lang: 'JavaScript', url: 'https://github.com/ezechias1/nexus-ai', upd: '2026-03-24' },
  { name: 'job-board', desc: '', lang: 'C#', url: 'https://github.com/ezechias1/job-board', upd: '2026-03-18' },
  { name: 'analytics-dashboard', desc: '', lang: 'TypeScript', url: 'https://github.com/ezechias1/analytics-dashboard', upd: '2026-03-18' },
  { name: 'livechat', desc: 'Real-time chat app with channels, typing indicators, and emoji reactions — built with Next.js, TypeScript, and Tailwind CSS', lang: 'TypeScript', url: 'https://github.com/ezechias1/livechat', upd: '2026-03-18' },
  { name: 'standupbot', desc: 'AI-powered team standup dashboard with daily check-ins, live feed, and AI summaries — built with Next.js 15, TypeScript, and Groq AI', lang: 'TypeScript', url: 'https://github.com/ezechias1/standupbot', upd: '2026-03-18' },
  { name: 'woo-headless-store', desc: 'Headless WooCommerce storefront built with Next.js, TypeScript, and Tailwind CSS — connects to any WooCommerce store via REST API', lang: 'TypeScript', url: 'https://github.com/ezechias1/woo-headless-store', upd: '2026-03-18' },
  { name: 'onedayonly-redesign', desc: 'Modern redesign of OneDayOnly.co.za — South Africa\'s biggest daily deals site. Built with Next.js 16, React 18, TypeScript, Tailwind CSS, Framer Motion, Zustand. Full frontend demo with 130 pages, dark mode, animations, cart, wishlist, search.', lang: 'TypeScript', url: 'https://github.com/ezechias1/onedayonly-redesign', upd: '2026-03-18' },
  { name: 'deep-sea-protocol', desc: 'AI-powered lead research SaaS tool using FastAPI, LangGraph, and multi-agent architecture (Firecrawl + Proxycurl + Gemini 1.5 Pro)', lang: 'TypeScript', url: 'https://github.com/ezechias1/deep-sea-protocol', upd: '2026-03-18' },
  { name: 'budgetwise-app', desc: 'BudgetWise — a budgeting PWA for tracking expenses, setting savings goals, and visualizing spending. Built with vanilla JavaScript, Supabase, and Chart.js', lang: 'JavaScript', url: 'https://github.com/ezechias1/budgetwise-app', upd: '2026-03-18' },
  { name: '3d-resume', desc: '', lang: 'JavaScript', url: 'https://github.com/ezechias1/3d-resume', upd: '2026-03-18' },
  { name: 'invoice-generator', desc: '', lang: 'JavaScript', url: 'https://github.com/ezechias1/invoice-generator', upd: '2026-03-17' },
  { name: 'property-listings', desc: '', lang: 'JavaScript', url: 'https://github.com/ezechias1/property-listings', upd: '2026-03-17' },
  { name: 'ai-chat', desc: '', lang: 'JavaScript', url: 'https://github.com/ezechias1/ai-chat', upd: '2026-03-17' },
  { name: 'tech-store', desc: 'Tech electronics e-commerce store with product listings, cart, and checkout — built with Next.js and TypeScript', lang: 'TypeScript', url: 'https://github.com/ezechias1/tech-store', upd: '2026-03-17' },
  { name: '2048-game', desc: '', lang: 'JavaScript', url: 'https://github.com/ezechias1/2048-game', upd: '2026-03-17' },
  { name: 'digital-cv', desc: 'Interactive digital CV/resume with responsive design — deployed on Vercel', lang: 'HTML', url: 'https://github.com/ezechias1/digital-cv', upd: '2026-03-16' },
  { name: 'personal-website', desc: 'Personal portfolio website showcasing projects and skills — built with React and Vite', lang: 'JavaScript', url: 'https://github.com/ezechias1/personal-website', upd: '2026-03-16' },
  { name: 'carwash-booking', desc: 'Car wash service booking website with service listings, testimonials, and booking widget — built with React and Vite', lang: 'JavaScript', url: 'https://github.com/ezechias1/carwash-booking', upd: '2026-03-16' },
  { name: 'glaze-coffee-shop', desc: 'Specialty coffee roastery e-commerce site with shop, brew guides, menu, and cart — built with Next.js 16, React 19, TypeScript, and Tailwind CSS', lang: 'TypeScript', url: 'https://github.com/ezechias1/glaze-coffee-shop', upd: '2026-03-16' },
  { name: 'love-match', desc: 'Fun compatibility quiz web app — interactive UI built with HTML, CSS, and JavaScript', lang: 'HTML', url: 'https://github.com/ezechias1/love-match', upd: '2026-03-16' },
  { name: 'josh-gen-website', desc: 'Custom business website for Josh Gen — responsive design deployed on Vercel', lang: 'HTML', url: 'https://github.com/ezechias1/josh-gen-website', upd: '2026-03-16' },
]

const QUAD_VERT = 'void main(){ gl_Position = vec4(position, 1.0); }'

/* The surface height is evaluated three times per pixel — once for the
 * height and twice more for the normal — so the ripple loop inside it is
 * the single biggest cost in the whole page. Phones get a shorter loop
 * and a cheaper caustic rather than a lower framerate. */
const MAX_RIPPLES = 14
const MOBILE_RIPPLES = 6

const waterFrag = (maxRipples, cheap) => `
precision highp float;

uniform vec2  uRes;
uniform float uTime;
uniform float uScroll;                   // 0 at the surface, 1 in the abyss
uniform vec2  uMouse;                    // world space, or far away when absent
uniform vec4  uRipples[${maxRipples}];  // xy = origin, z = birth time, w = strength
uniform sampler2D uText;                 // the headline, rendered to a texture
uniform vec4  uTextRect;                 // x, bottom, width, height — all in uv
uniform float uTextOn;                   // 0 when there is no headline to reflect

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// The ambient shape of the surface. Sampled in surface space, which
// recedes and compresses as you sink away from it.
float swell(vec2 p, float t){
  float h = 0.0;
  h += sin(p.x * 1.15 + t * 0.62) * 0.34;
  h += sin(p.y * 0.94 - t * 0.48) * 0.30;
  h += sin((p.x + p.y) * 1.63 + t * 0.85) * 0.20;
  h += sin((p.x - p.y) * 2.42 - t * 1.10) * 0.14;
  h += sin(p.x * 4.10 - t * 1.45) * 0.075;
  h += sin(p.y * 5.30 + t * 1.70) * 0.062;
  h += sin((p.x * 0.7 + p.y * 1.3) * 7.9 + t * 2.15) * 0.030;
  h += sin((p.x * 1.4 - p.y * 0.6) * 10.7 - t * 2.60) * 0.020;
  return h;
}

// Everything the visitor causes. Kept in screen space so a splash lands
// under the cursor rather than under where the receding surface put it.
float disturb(vec2 p, float t){
  float h = 0.0;

  for (int i = 0; i < ${maxRipples}; i++) {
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

  float dm = distance(p, uMouse);
  h += exp(-dm * dm * 3.2) * 0.16 * sin(t * 3.1 - dm * 6.0);
  return h;
}

float caustic(vec2 p, float t){
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < ${cheap ? 2 : 4}; n++) {
    float tt = t * 0.30 * (1.0 - (3.0 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return clamp(pow(abs(c), 5.0), 0.0, 1.0);
}

// Shafts of light angling down from the surface. They slide upward as you
// descend, at their own rate — they belong to the water above you.
float shafts(vec2 uv, float t, float travel){
  vec2 q = uv;
  q.y += travel * 0.10;
  q.x += (1.0 - q.y) * 0.46;             // the light enters at an angle
  float s = 0.0;
  s += pow(abs(sin(q.x *  6.1 + t * 0.055)), 20.0);
  s += pow(abs(sin(q.x *  3.7 - t * 0.041 + 1.7)), 28.0) * 0.85;
  s += pow(abs(sin(q.x * 10.9 + t * 0.083 + 3.1)), 44.0) * 0.55;
  s += pow(abs(sin(q.x * 15.3 - t * 0.100 + 5.2)), 60.0) * 0.35;
  return s * smoothstep(-0.15, 0.80, uv.y);
}

// Specks suspended in the water column.
//
// The par argument is how much of the descent each layer takes. Near
// specks rush past, far ones barely shift, and that difference is the
// whole reason scrolling reads as travelling, not as a colour fade.
float motes(vec2 uv, float t, float aspect, float rise, float scale,
            float rarity, float travel, float par){
  float acc = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float sc = scale + fi * scale * 0.7;
    float layerPar = par * (1.0 - fi * 0.26);
    vec2 g = vec2(uv.x * aspect, uv.y - travel * layerPar) * sc;
    g.y -= t * rise * (1.0 + fi * 0.55);
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float r = hash(id + vec2(fi * 17.3, fi * 41.1));
    f.x += sin(t * (1.1 + r) + r * 40.0) * 0.18;   // they wobble as they go
    acc += smoothstep(0.075, 0.004, length(f)) * step(rarity, r);
  }
  return acc;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 6.0;
  float t = uTime;

  float dive = clamp(uScroll, 0.0, 1.0);
  float travel = dive * 4.2;             // how far down the page has taken us

  // The surface is a plane above us. Sinking lifts it out of frame, and
  // perspective packs its detail into a band overhead rather than just
  // dimming it in place.
  float surfY = 1.04 + dive * 0.62;
  float d = max(surfY - uv.y, 0.0);
  float sq = 1.0 / (1.0 + d * (0.16 + dive * 3.4));
  vec2 sp = vec2(p.x * sq, p.y * sq - travel * 0.55);

  // How much water is above this pixel, and what light survives it.
  float column = dive * 1.45 + (1.0 - uv.y) * 0.30;
  float lightLeft = exp(-column * 0.95);
  float nearSurf = smoothstep(1.25, 0.10, column);

  float e = 0.012;
  float h  = swell(sp, t) + disturb(p, t) * nearSurf;
  float hx = (swell(sp + vec2(e, 0.0), t) + disturb(p + vec2(e, 0.0), t) * nearSurf) - h;
  float hy = (swell(sp + vec2(0.0, e), t) + disturb(p + vec2(0.0, e), t) * nearSurf) - h;

  float relief = mix(1.0, 0.55, dive);
  vec3 n = normalize(vec3(-hx * 15.0 * relief, -hy * 15.0 * relief, 0.34));

  // Water colour by remaining light.
  vec3 abyssC   = vec3(0.012, 0.036, 0.062);
  vec3 midC     = vec3(0.016, 0.068, 0.104);
  vec3 shallowC = vec3(0.024, 0.112, 0.156);
  vec3 col = mix(abyssC, midC, smoothstep(0.00, 0.34, lightLeft));
  col = mix(col, shallowC, smoothstep(0.32, 0.94, lightLeft));

  // Caustics are printed on the underside of the surface, so they recede
  // with it instead of following you down.
  vec2 cuv = sp * 2.15 + n.xy * 0.40;
  float ca = caustic(cuv, t);
  col += vec3(0.05, 0.26, 0.30) * ca * (0.20 + lightLeft * 0.55) * nearSurf;

  // Shafts.
  float shaftAmt = smoothstep(0.02, 0.26, dive) * (1.0 - smoothstep(0.62, 1.0, dive) * 0.45);
  float sh = shafts(uv, t, travel) * shaftAmt;
  col += vec3(0.09, 0.38, 0.50) * sh * 0.62;
  col += vec3(0.30, 0.68, 0.86) * pow(sh, 2.7) * 0.24;

  // Two speculars: a tight glint and a broader sheen. Surface only.
  vec3 L1 = normalize(vec3(0.34, 0.60, 0.72));
  float s1 = pow(max(dot(n, normalize(L1 + vec3(0.0, 0.0, 1.0))), 0.0), 84.0);
  col += vec3(0.75, 0.96, 1.00) * min(s1, 1.0) * 1.12 * nearSurf;

  vec3 L2 = normalize(vec3(-0.52, 0.28, 0.80));
  float s2 = pow(max(dot(n, normalize(L2 + vec3(0.0, 0.0, 1.0))), 0.0), 26.0);
  col += vec3(0.13, 0.58, 0.70) * min(s2, 1.0) * 0.55 * nearSurf;

  float fres = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.0);
  col += vec3(0.045, 0.250, 0.330) * fres * 0.60 * nearSurf;

  float steep = clamp(length(vec2(hx, hy)) * 34.0, 0.0, 1.0);
  col += vec3(0.74, 0.94, 1.00) * smoothstep(0.42, 1.00, steep) * 0.30 * nearSurf;

  // Three layers of suspended matter at three parallax rates. This is
  // what you actually read as descending.
  float deep = smoothstep(0.02, 0.26, dive);
  float near  = motes(uv, t, aspect,  0.30,  4.0, 0.986, travel, 1.70);
  float bub   = motes(uv, t, aspect,  0.34,  7.0, 0.968, travel, 1.00);
  col += vec3(0.70, 0.94, 1.00) * near * deep * 0.60;
  col += vec3(0.62, 0.90, 1.00) * bub  * deep * 0.50;
${cheap ? '' : `  float snow  = motes(uv, t, aspect, -0.05, 15.0, 0.982, travel, 0.40);
  col += vec3(0.40, 0.62, 0.72) * snow * deep * 0.26;`}

  // The headline, reflected in the surface it sits on.
  //
  // A fragment a given distance below the waterline shows the part of the
  // headline the same distance above it, so the reflection is a mirror —
  // but sampled through the wave normal, which is what makes it ripple
  // with the real water, break up on the chop, and tear when you splash.
  if (uTextOn > 0.5) {
    float waterY = uTextRect.y;
    float drop = waterY - uv.y;                 // how far under the waterline

    // Capped in viewport terms as well: on a tall phone the headline is a
    // much bigger fraction of the screen, and a proportional reach would
    // put the reflection straight through the paragraph under it.
    if (drop > 0.0 && drop < min(uTextRect.w * 0.62, 0.13)) {
      vec2 tc;
      tc.x = (uv.x - uTextRect.x) / uTextRect.z;
      tc.y = drop / uTextRect.w;                // 0 at the waterline, 1 at the top

      // Displacement grows with distance, the way a real reflection
      // scatters more the further it travels across the surface.
      tc += n.xy * (0.035 + drop * 0.55);

      if (tc.x > 0.0 && tc.x < 1.0 && tc.y > 0.0 && tc.y < 1.0) {
        float a = texture2D(uText, vec2(tc.x, tc.y)).a;

        // Falls away quickly: a reflection that reaches the copy below
        // the headline stops being an effect and starts being noise.
        float fall = exp(-drop * 11.0) * (1.0 - smoothstep(0.0, 0.20, dive));
        float glint = 0.5 + 0.9 * clamp(s2, 0.0, 1.0);

        col += vec3(0.55, 0.86, 0.98) * a * fall * glint * 0.62;
      }
    }
  }

  float vig = smoothstep(1.45, 0.30, length((uv - 0.5) * vec2(1.15, 1.0)));
  col *= 0.40 + vig * 0.52;
  col *= mix(1.0, 0.80, dive);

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
/* ------------------------------------------------------------------ *
 * Routing.
 *
 * Two pages does not justify a router dependency. pushState plus an
 * event is enough, and it keeps real URLs — /work is a page you can
 * send someone, not a hash.
 * ------------------------------------------------------------------ */
const HOME = '/'
const WORK_PATH = '/work'

const navigate = (to) => {
  if (window.location.pathname === to) return
  window.history.pushState(null, '', to)
  window.dispatchEvent(new Event('routechange'))
  window.scrollTo(0, 0)
}

function useRoute() {
  const [path, setPath] = useState(() => window.location.pathname)
  useEffect(() => {
    const sync = () => setPath(window.location.pathname)
    window.addEventListener('popstate', sync)
    window.addEventListener('routechange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('routechange', sync)
    }
  }, [])
  return path
}

// A real anchor, so middle-click and "open in new tab" still behave.
const Link = ({ to, children, ...rest }) => (
  <a
    href={to}
    onClick={(e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
      e.preventDefault()
      navigate(to)
    }}
    {...rest}
  >
    {children}
  </a>
)

/* ------------------------------------------------------------------ *
 * The live repo list. Falls back to the baked snapshot so the page is
 * never empty, and says which of the two you are looking at.
 * ------------------------------------------------------------------ */
function useRepos() {
  const [state, setState] = useState({ repos: REPO_SNAPSHOT, live: false, failed: false })

  useEffect(() => {
    let dead = false
    fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((r) => {
        if (!r.ok) throw new Error(`GitHub responded ${r.status}`)
        return r.json()
      })
      .then((d) => {
        if (dead) return
        if (!Array.isArray(d)) throw new Error('unexpected payload')
        const rows = d
          .filter((r) => !r.private && r.name !== GITHUB_USER)
          .map((r) => ({
            name: r.name,
            desc: (r.description || '').trim(),
            lang: r.language || '',
            url: r.html_url,
            upd: (r.updated_at || '').slice(0, 10),
          }))
        if (rows.length) setState({ repos: rows, live: true, failed: false })
      })
      .catch((err) => {
        // Rate limit or no network. The snapshot stands and the page says so.
        if (!dead) setState((s) => ({ ...s, failed: true }))
        console.warn('GitHub repo list unavailable, using snapshot:', err.message)
      })
    return () => {
      dead = true
    }
  }, [])

  return state
}

/* ------------------------------------------------------------------ *
 * The page talks to the water through this. Components push splashes in
 * client coordinates and the background converts them; nothing else has
 * to know the shader exists, and if the canvas failed to start the
 * calls are simply no-ops.
 * ------------------------------------------------------------------ */
const water = { push: null }

/* The hero registers its headline here so the water can reflect it. The
 * water never reaches into the DOM for it — if the hero is not mounted,
 * there is simply nothing to reflect. */
const headline = { el: null }

const splash = (clientX, clientY, strength) => {
  if (water.push) water.push(clientX, clientY, strength)
}

// Ripples off every edge of a box, staggered so they read as one
// disturbance spreading outward rather than a single ring.
const disturbFrom = (rect, strength = 0.13) => {
  if (!water.push) return
  const pts = [
    [rect.left + rect.width * 0.5, rect.top],
    [rect.left + rect.width * 0.5, rect.bottom],
    [rect.left, rect.top + rect.height * 0.5],
    [rect.right, rect.top + rect.height * 0.5],
    [rect.left, rect.top],
    [rect.right, rect.top],
    [rect.left, rect.bottom],
    [rect.right, rect.bottom],
  ]
  pts.forEach(([x, y], i) => {
    setTimeout(() => splash(x, y, strength), i * 42)
  })
}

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

    // The shader is the whole cost of this page. Phones get fewer pixels
    // to shade so the descent stays smooth rather than accurate.
    const w = window.innerWidth
    const cap = w < 480 ? 1.0 : w < 700 ? 1.2 : w < 1100 ? 1.4 : 1.6
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, cap))
    renderer.setSize(window.innerWidth, window.innerHeight)

    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const quad = new PlaneGeometry(2, 2)

    const cheap = w < 700
    const rippleCount = cheap ? MOBILE_RIPPLES : MAX_RIPPLES
    const ripples = Array.from({ length: rippleCount }, () => new Vector4(0, 0, -100, 0))
    const uniforms = {
      uRes: { value: new Vector2() },
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new Vector2(-999, -999) },
      uRipples: { value: ripples },
      uText: { value: null },
      uTextRect: { value: new Vector4(0, 0, 1, 1) },
      uTextOn: { value: 0 },
    }

    const material = new ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: waterFrag(rippleCount, cheap),
      uniforms,
    })
    scene.add(new Mesh(quad, material))

    /* -------------------------------------------------------------- *
     * The headline, drawn to a texture for the surface to reflect.
     *
     * Rendered rather than mirrored in CSS: a flipped copy can only fake
     * a wobble, while a texture can be sampled through the wave normal
     * and so ripples with the water that is actually there.
     * -------------------------------------------------------------- */
    const textCanvas = document.createElement('canvas')
    let textTexture = new CanvasTexture(textCanvas)
    uniforms.uText.value = textTexture

    const drawHeadline = () => {
      const el = headline.el
      if (!el) {
        uniforms.uTextOn.value = 0
        return
      }
      const rect = el.getBoundingClientRect()
      if (rect.width < 2 || rect.height < 2) {
        uniforms.uTextOn.value = 0
        return
      }

      const cs = getComputedStyle(el)
      const dpr = Math.min(window.devicePixelRatio, 2)
      const w = Math.ceil(rect.width * dpr)
      const h = Math.ceil(rect.height * dpr)

      // Resizing a canvas that is already bound as a texture makes the
      // driver copy from stale dimensions, so replace the texture rather
      // than reuse it whenever the size actually changes.
      if (textCanvas.width !== w || textCanvas.height !== h) {
        textCanvas.width = w
        textCanvas.height = h
        textTexture.dispose()
        textTexture = new CanvasTexture(textCanvas)
        uniforms.uText.value = textTexture
      }

      const ctx = textCanvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, rect.width, rect.height)

      const size = parseFloat(cs.fontSize)
      const lead = parseFloat(cs.lineHeight) || size * 1.05
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`
      ctx.textBaseline = 'top'
      ctx.fillStyle = '#fff'

      // Wrap to the same width the headline wraps to, so the reflection
      // breaks its lines where the real one does.
      const words = (el.textContent || '').split(/\s+/).filter(Boolean)
      let line = ''
      let y = 0
      for (const word of words) {
        const next = line ? `${line} ${word}` : word
        if (ctx.measureText(next).width > rect.width && line) {
          ctx.fillText(line, 0, y)
          line = word
          y += lead
        } else {
          line = next
        }
      }
      if (line) ctx.fillText(line, 0, y)

      textTexture.needsUpdate = true
      uniforms.uTextOn.value = 1
    }

    // Where the headline currently sits, in the shader's uv space.
    const syncHeadlineRect = () => {
      const el = headline.el
      if (!el) {
        uniforms.uTextOn.value = 0
        return
      }
      const r = el.getBoundingClientRect()
      const W = window.innerWidth
      const H = window.innerHeight
      uniforms.uTextRect.value.set(r.left / W, 1 - r.bottom / H, r.width / W, r.height / H)
    }

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight)
      const dpr = renderer.getPixelRatio()
      uniforms.uRes.value.set(window.innerWidth * dpr, window.innerHeight * dpr)
      drawHeadline()
      syncHeadlineRect()
    }
    resize()

    // Fraunces arrives after first paint; without this the reflection is
    // drawn in the fallback serif and never corrected.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        drawHeadline()
        syncHeadlineRect()
      })
    }
    window.addEventListener('resize', resize)

    const clock = new Clock()
    let cursor = 0
    const addRipple = (x, y, strength) => {
      ripples[cursor].set(x, y, clock.getElapsedTime(), strength)
      cursor = (cursor + 1) % rippleCount
    }

    const toWorld = (clientX, clientY) => {
      const aspect = window.innerWidth / window.innerHeight
      return [
        (clientX / window.innerWidth - 0.5) * aspect * 6.0,
        (0.5 - clientY / window.innerHeight) * 6.0,
      ]
    }

    water.push = (clientX, clientY, strength) => {
      const [x, y] = toWorld(clientX, clientY)
      addRipple(x, y, strength)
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
    let lastScrollY = window.scrollY
    let lastWake = 0
    const onScroll = () => {
      const range = document.body.scrollHeight - window.innerHeight
      scrollTarget = range > 0 ? window.scrollY / range : 0

      // Moving through the water leaves a wake. Strength follows how fast
      // you are travelling, so a flick reads differently from a crawl.
      const dy = window.scrollY - lastScrollY
      lastScrollY = window.scrollY
      const speed = Math.min(Math.abs(dy) / 90, 1)
      const now = clock.getElapsedTime()
      if (speed > 0.12 && now - lastWake > 0.07) {
        lastWake = now
        addRipple(
          (Math.random() - 0.5) * 7.2,
          (Math.random() - 0.5) * 5.2,
          0.05 + speed * 0.14
        )
      }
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

      // Only while the hero is still in play — no point measuring layout
      // once the headline is far above the viewport.
      if (uniforms.uTextOn.value > 0 && uniforms.uScroll.value < 0.3) syncHeadlineRect()
      renderer.render(scene, camera)
    }

    // With reduced motion we keep the descent — it is the structure of the
    // page, not decoration — but freeze time so nothing moves on its own.
    let renderStatic = null
    if (reduced) {
      uniforms.uTime.value = 2.4
      renderStatic = () => {
        uniforms.uScroll.value = scrollTarget
        syncHeadlineRect()
        renderer.render(scene, camera)
      }
      renderStatic()
      window.addEventListener('scroll', renderStatic, { passive: true })
    } else {
      frame()
    }

    return () => {
      cancelAnimationFrame(raf)
      water.push = null
      if (renderStatic) window.removeEventListener('scroll', renderStatic)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('touchstart', onTouch)
      window.removeEventListener('touchmove', onTouch)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('mouseleave', onLeave)
      textTexture.dispose()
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

function TiltCard({ children, style, onActivate, label }) {
  const ref = useRef(null)

  // Hovering a card pushes ripples off its edges — the page and the water
  // are one system, so touching one has to show up in the other.
  const onEnter = () => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    disturbFrom(el.getBoundingClientRect(), 0.1)
  }

  const activate = () => {
    const el = ref.current
    if (!el || !onActivate) return
    disturbFrom(el.getBoundingClientRect(), 0.26)
    onActivate(el.getBoundingClientRect())
  }

  const onKeyDown = (e) => {
    if (!onActivate) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      activate()
    }
  }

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
    <article
      ref={ref}
      className={onActivate ? 'svc svc-open' : 'svc'}
      onMouseMove={onMove}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onClick={onActivate ? activate : undefined}
      onKeyDown={onKeyDown}
      role={onActivate ? 'button' : undefined}
      tabIndex={onActivate ? 0 : undefined}
      aria-label={onActivate ? label : undefined}
      style={style}
    >
      <span className="sheen" aria-hidden="true" />
      {children}
      {onActivate && (
        <span className="opencue" aria-hidden="true">
          Open
        </span>
      )}
    </article>
  )
}

/* ------------------------------------------------------------------ *
 * Zoom.
 *
 * Clicking a block does not cut to a new view — it swims up to you. The
 * panel is measured where it will end up, then thrown back to the exact
 * rectangle of the card you clicked and released, so the motion is the
 * card itself growing rather than a dialog appearing over it.
 * ------------------------------------------------------------------ */
function ZoomPanel({ item, origin, onClose }) {
  const panelRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    const el = panelRef.current
    if (!el) return

    if (origin) {
      // Where it lands, versus where it came from.
      const to = el.getBoundingClientRect()
      const sx = Math.max(origin.width / to.width, 0.05)
      const sy = Math.max(origin.height / to.height, 0.05)
      const dx = origin.left + origin.width / 2 - (to.left + to.width / 2)
      const dy = origin.top + origin.height / 2 - (to.top + to.height / 2)

      el.style.transition = 'none'
      el.style.transformOrigin = 'center center'
      el.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`
      el.style.opacity = '0.5'
      void el.offsetWidth // commit the start state before animating away from it
      el.style.transition =
        'transform .58s cubic-bezier(.16,.86,.26,1), opacity .34s ease-out'
      el.style.transform = 'none'
      el.style.opacity = '1'
    }

    if (closeRef.current) closeRef.current.focus({ preventScroll: true })
  }, [origin])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div
      className="zoomwrap"
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
      onClick={onClose}
    >
      <div className="zoomback" aria-hidden="true" />
      <div
        ref={panelRef}
        className="zoompanel"
        onClick={(e) => e.stopPropagation()}
        style={{ ...glass, borderColor: C.ruleHi }}
      >
        <button ref={closeRef} className="zoomclose" onClick={onClose} aria-label="Close">
          ×
        </button>

        <div style={{ font: `600 11px/1 ${BODY}`, letterSpacing: '.2em', color: C.aqua, marginBottom: 18 }}>
          {item.stack ? `${item.n} · ${item.meta}` : item.n}
        </div>
        <h3
          style={{
            font: `500 clamp(28px,4vw,44px)/1.1 ${DISPLAY}`,
            fontVariationSettings: "'SOFT' 40, 'WONK' 1, 'opsz' 90",
            color: C.text,
            margin: 0,
            letterSpacing: '-.02em',
          }}
        >
          {item.name}
        </h3>
        <p style={{ font: `500 clamp(16px,1.8vw,20px)/1.45 ${BODY}`, color: C.ice, margin: '12px 0 20px' }}>
          {item.line}
        </p>
        <p style={{ font: `400 clamp(15px,1.5vw,16.5px)/1.72 ${BODY}`, color: C.muted, margin: 0, maxWidth: 620 }}>
          {item.body}
        </p>

        {item.stack && (
          <div className="zoomcols">
            <div>
              <div style={{ font: `600 10px/1 ${BODY}`, letterSpacing: '.22em', textTransform: 'uppercase', color: C.aqua, margin: '0 0 14px' }}>
                Built with
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {item.stack.map((t) => (
                  <li
                    key={t}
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
            </div>
            <div>
              <div style={{ font: `600 10px/1 ${BODY}`, letterSpacing: '.22em', textTransform: 'uppercase', color: C.aqua, margin: '0 0 14px' }}>
                Where
              </div>
              <p style={{ font: `400 14.5px/1.6 ${BODY}`, color: C.muted, margin: '0 0 16px' }}>{item.meta}</p>
              {item.repo ? (
                <a
                  className="link"
                  href={`https://github.com/${GITHUB_USER}/${item.repo}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ font: `500 14.5px/1.6 ${BODY}`, color: C.ice }}
                >
                  View the code on GitHub ↗
                </a>
              ) : (
                <p style={{ font: `400 13.5px/1.6 ${BODY}`, color: 'rgba(233,246,248,.42)', margin: 0 }}>
                  Client work — the repository is private.
                </p>
              )}
            </div>
          </div>
        )}

        {item.detail && (
        <div className="zoomcols">
          <div>
            <div style={{ font: `600 10px/1 ${BODY}`, letterSpacing: '.22em', textTransform: 'uppercase', color: C.aqua, margin: '0 0 14px' }}>
              What you get
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 11 }}>
              {item.detail.gets.map((g) => (
                <li
                  key={g}
                  style={{
                    font: `400 14.5px/1.6 ${BODY}`,
                    color: C.muted,
                    paddingLeft: 20,
                    position: 'relative',
                  }}
                >
                  <span style={{ position: 'absolute', left: 0, top: 9, width: 9, height: 1, background: C.ruleHi }} />
                  {g}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div style={{ font: `600 10px/1 ${BODY}`, letterSpacing: '.22em', textTransform: 'uppercase', color: C.aqua, margin: '0 0 14px' }}>
              Good fit if
            </div>
            <p style={{ font: `400 14.5px/1.6 ${BODY}`, color: C.muted, margin: '0 0 22px' }}>{item.detail.fit}</p>

            <div style={{ font: `600 10px/1 ${BODY}`, letterSpacing: '.22em', textTransform: 'uppercase', color: C.aqua, margin: '0 0 12px' }}>
              Usually involves
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {item.tags.map((t) => (
                <li
                  key={t}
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
          </div>
        </div>
        )}

        <div style={{ marginTop: 'clamp(26px,3vw,36px)', display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
          <WhatsAppButton>
            {item.stack ? 'Ask me about this build' : `Message me about ${item.name.toLowerCase()}`}
          </WhatsAppButton>
          <button className="zoomdismiss" onClick={onClose}>
            Back to the water
          </button>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * Depth gauge.
 *
 * The page is a descent, and a descent you cannot measure is just a
 * colour change. This is the instrument: a rail with each section
 * pegged at its real scroll position, a marker that sinks as you go,
 * and a live reading in metres.
 *
 * It also owns `--dive` on the document element, which is the single
 * source of truth for how deep the page is — the water shader lerps to
 * the same value, and the scrim thins against it.
 * ------------------------------------------------------------------ */
const MAX_DEPTH = 60 // metres at the bottom of the page

const DEPTH_MARKS = [
  ['#top', 'Surface'],
  ['#services', 'What I build'],
  ['#process', 'How it works'],
  ['#contact', 'Contact'],
]

const RAIL = 190

function DepthGauge({ marks: source = DEPTH_MARKS, maxDepth = MAX_DEPTH }) {
  const [marks, setMarks] = useState([])
  const markerRef = useRef(null)
  const readRef = useRef(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let target = 0
    let cur = 0

    const range = () => document.body.scrollHeight - window.innerHeight

    const measure = () => {
      const r = range()
      if (r <= 0) {
        setMarks([])
        return
      }
      setMarks(
        source.map(([href, label]) => {
          const el = document.querySelector(href)
          if (!el) return null
          const top = el.getBoundingClientRect().top + window.scrollY
          const f = Math.min(Math.max(top / r, 0), 1)
          return { href, label, f }
        }).filter(Boolean)
      )
    }

    const onScroll = () => {
      const r = range()
      target = r > 0 ? Math.min(Math.max(window.scrollY / r, 0), 1) : 0
    }

    const tick = () => {
      raf = requestAnimationFrame(tick)
      cur += (target - cur) * (reduced ? 1 : 0.09)
      document.documentElement.style.setProperty('--dive', cur.toFixed(4))
      if (markerRef.current) {
        markerRef.current.style.transform = `translateY(${(cur * RAIL).toFixed(1)}px)`
      }
      if (readRef.current) {
        readRef.current.textContent = `${Math.round(cur * maxDepth)} M`
      }
    }

    onScroll()
    measure()
    tick()

    // Reveals and webfonts change the page height after first paint.
    const settle = setTimeout(measure, 900)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(settle)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
      document.documentElement.style.removeProperty('--dive')
    }
  }, [source, maxDepth])

  return (
    <div
      className="gauge"
      aria-hidden="true"
      style={{
        position: 'fixed',
        right: 'clamp(16px,2.4vw,34px)',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 3,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          font: `600 8px/1 ${BODY}`,
          letterSpacing: '.28em',
          textTransform: 'uppercase',
          color: 'rgba(233,246,248,.40)',
          textAlign: 'right',
          marginBottom: 7,
          textShadow: '0 1px 10px rgba(3,8,13,.95)',
        }}
      >
        Depth
      </div>
      <div
        ref={readRef}
        style={{
          font: `600 12px/1 ${BODY}`,
          letterSpacing: '.1em',
          color: C.aqua,
          textAlign: 'right',
          marginBottom: 16,
          textShadow: '0 0 22px rgba(95,232,208,.55)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        0 M
      </div>

      <div
        style={{
          position: 'relative',
          width: 1,
          height: RAIL,
          marginLeft: 'auto',
          background:
            'linear-gradient(180deg, rgba(255,255,255,.30), rgba(255,255,255,.11) 55%, rgba(255,255,255,.03))',
        }}
      >
        {marks.map((m) => (
          <div key={m.href} style={{ position: 'absolute', top: m.f * RAIL, left: 0, width: 1 }}>
            <div
              style={{
                position: 'absolute',
                left: -6,
                width: 7,
                height: 1,
                background: 'rgba(255,255,255,.32)',
              }}
            />
            <div
              className="gaugelabel"
              style={{
                position: 'absolute',
                right: 13,
                top: '50%',
                transform: 'translateY(-50%)',
                whiteSpace: 'nowrap',
                font: `600 9px/1 ${BODY}`,
                letterSpacing: '.17em',
                textTransform: 'uppercase',
                color: 'rgba(233,246,248,.42)',
                textShadow: '0 1px 10px rgba(3,8,13,.95), 0 0 3px rgba(3,8,13,.9)',
              }}
            >
              {m.label}
            </div>
          </div>
        ))}

        <div ref={markerRef} style={{ position: 'absolute', top: 0, left: 0, willChange: 'transform' }}>
          <div
            style={{
              position: 'absolute',
              left: -4,
              top: -4,
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: C.aqua,
              boxShadow: `0 0 16px ${C.aqua}`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: -13,
              top: -0.5,
              width: 25,
              height: 1,
              background: 'rgba(95,232,208,.55)',
            }}
          />
        </div>
      </div>
    </div>
  )
}

const navLinkStyle = { font: `500 15px/1 ${BODY}`, color: C.muted, textDecoration: 'none' }

function Nav({ onWork }) {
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
        <Link
          to={HOME}
          className="wordmark"
          style={{
            font: `600 17px/1 ${DISPLAY}`,
            fontVariationSettings: "'SOFT' 40, 'WONK' 1",
            color: C.text,
            textDecoration: 'none',
            letterSpacing: '-.01em',
          }}
        >
          <span className="wm-full">Ezechias Mulamba</span>
          <span className="wm-short">Ezechias</span>
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(14px,2.4vw,30px)' }}>
          {onWork ? (
            <Link className="navlink" to={HOME} style={navLinkStyle}>
              What I build
            </Link>
          ) : (
            NAV.slice(1, 3).map(([href, label]) => (
              <a key={href} className="navlink jump" href={href} style={navLinkStyle}>
                {label}
              </a>
            ))
          )}
          <Link
            className="navlink worknav"
            to={WORK_PATH}
            style={{ ...navLinkStyle, color: onWork ? C.aqua : C.muted }}
          >
            My work
          </Link>
          <WhatsAppButton>Message me</WhatsAppButton>
        </div>
      </nav>
    </header>
  )
}

function Hero() {
  const h1Ref = useRef(null)

  useEffect(() => {
    headline.el = h1Ref.current
    // Nudge the water to redraw now that there is something to reflect.
    window.dispatchEvent(new Event('resize'))
    return () => {
      headline.el = null
      window.dispatchEvent(new Event('resize'))
    }
  }, [])

  return (
    <Shell
      id="top"
      style={{
        minHeight: 'calc(100svh - 66px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        paddingTop: 'clamp(40px,7vw,80px)',
      }}
    >
      <Reveal>
        <h1
          ref={h1Ref}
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
  const [open, setOpen] = useState(null) // { item, origin }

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
              label={`${s.name} — open`}
              onActivate={(origin) => setOpen({ item: s, origin })}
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

      {open && (
        <ZoomPanel item={open.item} origin={open.origin} onClose={() => setOpen(null)} />
      )}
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

/* ------------------------------------------------------------------ *
 * My work.
 *
 * Six builds worth reading about, then everything else straight off
 * GitHub. The point of the page is proof, so the live list is not
 * curated down to the flattering ones — it is what is actually there.
 * ------------------------------------------------------------------ */
const WORK_MARKS = [
  ['#work-top', 'Surface'],
  ['#selected', 'Selected'],
  ['#all', 'Everything'],
  ['#work-contact', 'Contact'],
]

const LANG_TONE = {
  TypeScript: '#8FD6FF',
  JavaScript: '#F0D98C',
  HTML: '#F2A88C',
  'C#': '#C9A6F5',
  Python: '#9FE0B0',
}

function RepoCard({ r }) {
  return (
    <a
      className="repo"
      href={r.url}
      target="_blank"
      rel="noreferrer"
      onMouseEnter={(e) => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        disturbFrom(e.currentTarget.getBoundingClientRect(), 0.07)
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
        <span style={{ font: `600 15.5px/1.3 ${BODY}`, color: C.text, wordBreak: 'break-word' }}>{r.name}</span>
        <span style={{ font: `500 11px/1 ${BODY}`, color: 'rgba(233,246,248,.34)', whiteSpace: 'nowrap' }}>{r.upd}</span>
      </div>
      {r.desc ? (
        <p style={{ font: `400 13.5px/1.6 ${BODY}`, color: C.muted, margin: '9px 0 0' }}>{r.desc}</p>
      ) : (
        <p style={{ font: `400 13.5px/1.6 ${BODY}`, color: 'rgba(233,246,248,.3)', margin: '9px 0 0' }}>
          No description on the repo.
        </p>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}>
        {r.lang && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, font: `500 12px/1 ${BODY}`, color: C.muted }}>
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: LANG_TONE[r.lang] || C.aqua,
                boxShadow: `0 0 8px ${LANG_TONE[r.lang] || C.aqua}`,
              }}
            />
            {r.lang}
          </span>
        )}
        <span className="repogo" style={{ marginLeft: 'auto', font: `600 11px/1 ${BODY}`, letterSpacing: '.14em', textTransform: 'uppercase', color: C.aqua }}>
          Code ↗
        </span>
      </div>
    </a>
  )
}

function WorkPage() {
  const { repos, live, failed } = useRepos()
  const [open, setOpen] = useState(null)

  const rest = repos.filter((r) => !FEATURED_REPOS.has(r.name))

  return (
    <>
      <Shell
        id="work-top"
        style={{
          minHeight: 'calc(72svh - 66px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          paddingTop: 'clamp(40px,7vw,80px)',
        }}
      >
        <Reveal>
          <Eyebrow>My work</Eyebrow>
          <h1
            style={{
              font: `500 clamp(36px,6vw,74px)/1.04 ${DISPLAY}`,
              fontVariationSettings: "'SOFT' 50, 'WONK' 1, 'opsz' 144",
              letterSpacing: '-.028em',
              color: C.text,
              margin: 0,
              maxWidth: '17ch',
              textShadow: '0 6px 44px rgba(0,0,0,.85)',
            }}
          >
            Everything I've actually{' '}
            <em
              style={{
                fontStyle: 'italic',
                color: C.aqua,
                fontVariationSettings: "'SOFT' 60, 'WONK' 1",
                textShadow: '0 0 46px rgba(95,232,208,.45)',
              }}
            >
              built.
            </em>
          </h1>
        </Reveal>
        <Reveal delay={0.1}>
          <Lede style={{ fontSize: 'clamp(16px,1.6vw,19px)', color: 'rgba(233,246,248,.82)' }}>
            Six of these are worth reading about — the rest is the whole public repository list,
            pulled straight from GitHub rather than picked to flatter. {repos.length} repositories,
            production work and experiments together.
          </Lede>
        </Reveal>
      </Shell>

      <Shell id="selected" style={{ paddingTop: 0 }}>
        <Reveal>
          <Eyebrow>Selected</Eyebrow>
          <SectionTitle>Six worth the detail.</SectionTitle>
          <Lede>
            Click any of them. Two are production work at OneDayOnly, the rest I built on my own
            time — and where the repository is private, it says so.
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
          {WORK.map((w, i) => (
            <Reveal key={w.n} delay={i * 0.05}>
              <TiltCard
                label={`${w.name} — open`}
                onActivate={(origin) => setOpen({ item: w, origin })}
                style={{
                  ...glass,
                  padding: 'clamp(24px,3vw,34px)',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform .5s cubic-bezier(.2,.7,.3,1), box-shadow .35s, border-color .35s',
                }}
              >
                <div style={{ display: 'flex', gap: 12, alignItems: 'baseline', marginBottom: 16 }}>
                  <span style={{ font: `600 11px/1 ${BODY}`, letterSpacing: '.2em', color: C.aqua }}>{w.n}</span>
                  <span style={{ font: `500 11.5px/1 ${BODY}`, letterSpacing: '.04em', color: 'rgba(233,246,248,.42)' }}>
                    {w.meta}
                  </span>
                </div>
                <h3
                  style={{
                    font: `500 clamp(21px,2.2vw,27px)/1.2 ${DISPLAY}`,
                    fontVariationSettings: "'SOFT' 40, 'WONK' 1",
                    color: C.text,
                    margin: 0,
                    letterSpacing: '-.015em',
                  }}
                >
                  {w.name}
                </h3>
                <p style={{ font: `500 clamp(15px,1.5vw,16.5px)/1.5 ${BODY}`, color: C.ice, margin: '10px 0 0', flex: 1 }}>
                  {w.line}
                </p>
                <ul style={{ listStyle: 'none', padding: 0, margin: '22px 0 0', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {w.stack.slice(0, 4).map((t) => (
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

        {open && <ZoomPanel item={open.item} origin={open.origin} onClose={() => setOpen(null)} />}
      </Shell>

      <Shell id="all">
        <Reveal>
          <Eyebrow>Everything</Eyebrow>
          <SectionTitle>The rest of the shelf.</SectionTitle>
          <Lede>
            {rest.length} more public repositories — client sites, tools, experiments and things I
            built to learn something. Not all of them are polished. That is what a real GitHub looks
            like.
          </Lede>
        </Reveal>

        <Reveal delay={0.08}>
          <div
            style={{
              font: `500 11.5px/1 ${BODY}`,
              letterSpacing: '.06em',
              color: failed ? 'rgba(233,246,248,.42)' : C.aqua,
              marginTop: 20,
            }}
          >
            {live
              ? '● Live from the GitHub API'
              : failed
                ? '● GitHub unreachable — showing a saved snapshot'
                : '● Loading from GitHub…'}
          </div>
        </Reveal>

        <div className="repogrid">
          {rest.map((r, i) => (
            <Reveal key={r.name} delay={Math.min(i, 8) * 0.03}>
              <RepoCard r={r} />
            </Reveal>
          ))}
        </div>
      </Shell>

      <Shell id="work-contact" style={{ paddingBottom: 'clamp(80px,9vw,120px)' }}>
        <Reveal>
          <div style={{ ...glass, padding: 'clamp(28px,4vw,48px)' }}>
            <Eyebrow>Start here</Eyebrow>
            <SectionTitle>Seen enough?</SectionTitle>
            <Lede>
              If something here looks like the thing you need, tell me what you're trying to build.
              A rough idea is enough to start.
            </Lede>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', marginTop: 'clamp(24px,3vw,34px)' }}>
              <WhatsAppButton size="lg">Message me on WhatsApp</WhatsAppButton>
              <Link to={HOME} className="ghost worklink">
                What I build ↑
              </Link>
            </div>
          </div>
        </Reveal>
      </Shell>
    </>
  )
}

export default function App() {
  const path = useRoute()
  const onWork = path === WORK_PATH || path === `${WORK_PATH}/`

  useEffect(() => {
    document.title = onWork
      ? 'My work — Ezechias Mulamba'
      : 'Ezechias Mulamba — Websites, apps & AI automation for businesses'
  }, [onWork])

  return (
    <div style={{ background: C.abyss, color: C.text, minHeight: '100svh', overflowX: 'hidden' }}>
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

        .svc-open { cursor: pointer; }
        .svc > .opencue {
          position: absolute; right: clamp(24px,3vw,34px); top: clamp(24px,3vw,34px);
          z-index: 2; pointer-events: none;
          font: 600 9.5px/1 ${BODY}; letter-spacing: .2em; text-transform: uppercase;
          color: ${C.aqua}; opacity: 0; transform: translateY(-4px);
          transition: opacity .3s ease, transform .3s ease;
        }
        .svc-open:hover > .opencue, .svc-open:focus-visible > .opencue { opacity: .95; transform: none; }

        .repogrid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(268px, 1fr));
          gap: clamp(12px,1.4vw,16px);
          margin-top: clamp(28px,3.4vw,40px);
        }
        .repo {
          display: block; height: 100%; text-decoration: none;
          padding: 20px 22px; border-radius: 14px;
          background: rgba(6,17,25,.62);
          backdrop-filter: blur(16px) saturate(1.2);
          -webkit-backdrop-filter: blur(16px) saturate(1.2);
          border: 1px solid ${C.rule};
          transition: transform .35s cubic-bezier(.2,.7,.3,1), border-color .3s, background .3s;
        }
        .repo:hover {
          transform: translateY(-4px);
          border-color: ${C.ruleHi};
          background: rgba(11,27,38,.76);
        }
        .repo .repogo { opacity: 0; transition: opacity .3s ease; }
        .repo:hover .repogo { opacity: 1; }

        a.worklink {
          display: inline-flex; align-items: center;
          border: 1px solid ${C.rule}; border-radius: 999px;
          padding: 14px 22px; text-decoration: none;
          font: 500 16px/1 ${BODY}; color: ${C.text};
          transition: background .25s, border-color .25s;
        }

        .zoomwrap {
          position: fixed; inset: 0; z-index: 40;
          display: flex; align-items: center; justify-content: center;
          padding: clamp(16px,4vw,48px);
          overflow-y: auto;
        }
        .zoomback {
          position: absolute; inset: 0;
          background: rgba(2,6,10,.72);
          backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px);
          animation: zoomfade .38s ease-out both;
        }
        .zoompanel {
          position: relative; z-index: 1;
          width: min(920px, 100%);
          padding: clamp(28px,3.6vw,46px);
          max-height: 100%;
          overflow-y: auto;
          will-change: transform;
        }
        .zoomcols {
          display: grid; grid-template-columns: 1.25fr 1fr;
          gap: clamp(24px,3.4vw,44px);
          margin-top: clamp(28px,3.4vw,40px);
          padding-top: clamp(24px,3vw,32px);
          border-top: 1px solid ${C.rule};
        }
        .zoomclose {
          position: absolute; top: 14px; right: 16px;
          width: 38px; height: 38px; border-radius: 50%;
          display: grid; place-items: center;
          background: rgba(255,255,255,.05); border: 1px solid ${C.rule};
          color: ${C.text}; font: 300 24px/1 ${BODY}; cursor: pointer;
          transition: background .25s, border-color .25s;
        }
        .zoomclose:hover { background: rgba(255,255,255,.1); border-color: ${C.ruleHi}; }
        .zoomdismiss {
          background: none; border: 1px solid ${C.rule}; border-radius: 999px;
          color: ${C.muted}; font: 500 15px/1 ${BODY}; padding: 13px 20px; cursor: pointer;
          transition: border-color .25s, color .25s;
        }
        .zoomdismiss:hover { border-color: ${C.ruleHi}; color: ${C.text}; }

        @keyframes zoomfade { from { opacity: 0 } to { opacity: 1 } }

        @media (max-width: 700px) {
          .zoomcols { grid-template-columns: minmax(0,1fr); }
        }

        :focus-visible { outline: 2px solid ${C.aqua}; outline-offset: 3px; border-radius: 4px; }

        /* ---- Small screens ------------------------------------------
           The nav has to survive 320px. Below 700 the two in-page jump
           links go — the page is a scroll, they are a convenience — and
           what stays is who this is, the other page, and the way to make
           contact, which is the only thing on here that earns money. */
        .wordmark { white-space: nowrap; }
        nav .navlink { white-space: nowrap; }

        @media (max-width: 700px) {
          .jump { display: none !important; }
          .wordmark { font-size: 15px !important; }
          .worknav { font-size: 13.5px !important; }
          a.wa { padding: 10px 15px !important; font-size: 13.5px !important; }
          a.wa svg { width: 15px !important; height: 15px !important; }
        }
        @media (max-width: 400px) {
          .wordmark { font-size: 14px !important; }
          .worknav { font-size: 13px !important; }
          a.wa { padding: 9px 13px !important; font-size: 13px !important; }
        }
        /* The wordmark gives up its surname before the second page gives
           up its link — losing the link would strand /work entirely. */
        .wm-short { display: none; }
        @media (max-width: 400px) {
          .wm-full { display: none; }
          .wm-short { display: inline; }
        }
        @media (max-width: 340px) {
          .wordmark { font-size: 13.5px !important; }
          .worknav { font-size: 12.5px !important; }
          a.wa { padding: 8px 12px !important; font-size: 12.5px !important; gap: 7px !important; }
        }

        @media (max-width: 1180px) {
          .gaugelabel { display: none; }
        }
        @media (max-width: 720px) {
          .gauge { display: none; }
        }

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
          .zoompanel { transition: none !important; transform: none !important; opacity: 1 !important; }
          .zoomback { animation: none !important; }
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
            'linear-gradient(180deg, rgba(3,8,13,.46) 0%, rgba(3,8,13,.34) 40%, rgba(3,8,13,.52) 100%)',
          // The deep water is already almost black — leaning on the scrim
          // down there would flatten the descent into a grey wash.
          opacity: 'calc(1 - var(--dive, 0) * 0.30)',
        }}
      />

      <DepthGauge marks={onWork ? WORK_MARKS : DEPTH_MARKS} />

      <div style={{ position: 'relative', zIndex: 2 }}>
        <Nav onWork={onWork} />
        <main>
          {onWork ? (
            <WorkPage />
          ) : (
            <>
              <Hero />
              <Services />
              <Process />
              <Contact />
            </>
          )}
        </main>
      </div>
    </div>
  )
}
