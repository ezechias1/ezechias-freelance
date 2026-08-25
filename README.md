# ezechias-freelance

The services site. Audience is business owners who might hire me —
mostly non-technical, often burned by a developer before.

**Live:** https://ezechias-freelance.vercel.app

Its sibling is [`ezechias-studio`](https://github.com/ezechias1/ezechias-studio) —
the resume site aimed at recruiters. The two are deliberately different
in structure and look. Keep them that way.

---

## Running it

```bash
npm install
npm run dev      # local dev server
npm run build    # always run before deploying
```

Builds to ~160 kB (52 kB gzip). No WebGL, no heavy dependencies. That's
intentional — a lot of visitors arrive on mobile data.

## How it's built

Vite + React 18. Everything lives in [`src/App.jsx`](src/App.jsx):
design tokens, the content arrays, small presentational components, and
the default-exported `App`.

No CSS file, no Tailwind. Styles are inline objects, plus a single
`<style>` block for pseudo-selectors, media queries, and the Google
Fonts `@import`.

### Structure

**A single scrolling page** with anchor navigation — `#top`, `#services`,
`#process`, `#contact`. Hero → four services → four-step process →
contact card.

This deliberately does *not* use the studio site's scroll-to-travel
mechanic. A paying customer who can't work out the navigation just
leaves. Don't add it here.

The WhatsApp CTA appears three times: nav, hero, and contact block.

### Look

The design brief was warm, human, card-based — and specifically *not* a
sibling of the dark portfolio site.

| Token | Value | Role |
|---|---|---|
| `paper` | `#EAE0CF` | manila ground |
| `card` | `#FCF8F1` | card surface — **lighter** than the ground |
| `ink` | `#241B12` | warm near-black text |
| `muted` | `#6E5C48` | secondary text |
| `rule` | `#D2C4AC` | hairlines and borders |
| `stamp` | `#27357E` | structural accent: eyebrows, service lines, step numbers |
| `action` | `#0E6B37` | **WhatsApp buttons only** |

Fraunces for display (with the `SOFT` and `WONK` axes dialled up, which
is what gives it the human wobble), Karla for body.

Three rules worth preserving:

1. **Cards sit lighter than the page.** The inverted depth is the
   signature — they read as physical objects resting on paper. Don't
   flip it to dark-cards-on-light.
2. **Green is only ever the WhatsApp buttons.** It's the colour of the
   one action the page is asking for. Using it for decoration dilutes that.
3. **No monospace anywhere.** It was the last "developer portfolio" tell,
   and this audience isn't engineers.

The process section is numbered because it genuinely is a sequence —
`We talk` → `You get a quote` → `I build` → `You own it`. The numbers
carry information. Don't add numbering to the services, which aren't ordered.

## Changing the content

Edit the arrays near the top of `src/App.jsx` — don't hunt through JSX:

| Array | Drives |
|---|---|
| `SERVICES` | the four service cards |
| `PROCESS` | the four process steps |
| `NAV` | anchor links in the header |

Contact details are the `WHATSAPP` and `EMAIL` constants.

## Conventions

- `clamp()` for every font size and padding, so it scales without breakpoints.
- `prefers-reduced-motion` is respected.
- Reveals use `IntersectionObserver` with a timeout fallback, so content
  still appears if the observer never fires.
- Visible keyboard focus via `:focus-visible`.

## Deploying

Connected to the Vercel project `ezechias-freelance`
(`prj_O4g8wxlu55kB4lo51HsFYGnfDN0Y`). **Pushes to `main` deploy to
production automatically.** Push a branch instead to get a preview URL.

## Facts that must stay correct

These have regressed before. An earlier build had a fabricated phone
number live. Check them any time you touch contact details.

- **WhatsApp:** `0682531230`, linked as `https://wa.me/27682531230`
- **Email:** ezechiasmulamba@gmail.com
- **GitHub:** github.com/ezechias1
- **Location:** Cape Town, South Africa — remote work anywhere in SA

**Professional experience is measured from Nov 2025.** Don't write
tenure claims into new copy.

## Known gaps

- **No work examples.** The site describes services but shows nothing
  built. Two or three anonymised client projects would help it convert —
  this is the highest-value thing left to add.
- **The source in this repo was reconstructed from the production
  bundle.** The project was originally created by direct file upload, so
  the source was never committed. The copy was recovered string-for-string
  from the live build; the design is new.
