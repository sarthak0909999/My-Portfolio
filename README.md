# Portfolio — Sarthak Rawat

Dark minimalist portfolio site. Static, zero dependencies, no build step.

## Stack

Plain HTML5 + native CSS + vanilla JS. Serve as-is from any static host
(currently deployed on Vercel from GitHub: `sarthak0909999/My-Portfolio`,
project `portfoliio-murex-ten`).

## Files

| File | Role |
|---|---|
| `index.html` | Single-page site: hero, work, about, skills, contact |
| `styles.css` | Design tokens → base → layout → components → motion |
| `script.js` | Custom cursor, magnetic targets, scroll progress, reveals, card tilt |
| `assets/` | No external assets — project card art is original inline SVG |

## Sections

1. **Hero** — animated three-line title, availability pill, two CTAs
2. **Work** — four projects with live motion screenshots (table below)
3. **About** — positioning copy + facts panel
4. **Skills** — four discipline cards with stack chips
5. **Contact** — mail / phone / socials

## Projects shown

| Project | Source | Stack | Screenshot |
|---|---|---|---|
| Apex / Nocturne | `C:\Users\sarth\apex-nocturne` | Next 15 · React Three Fiber · Three.js · GSAP · Lenis | `assets/apex-motion.jpg` |
| Neha Arora — The Atelier | `C:\Users\sarth\neha-arora-atelier` | Next 16 · GSAP · Lenis · Motion · ThreadCursor | `assets/neha-motion.jpg` |
| ATELIER — Interior Design | `C:\Users\sarth\atelier` | Next 16 · Tailwind 4 · GSAP ScrollTrigger | `assets/interior-motion.jpg` |
| Nexus — AI Workspace | `C:\Users\sarth\nexus` | Next 16 · React Flow · Framer Motion · Recharts | `assets/nexus-motion.jpg` |

Screenshots are JPEG viewport captures of each project's running dev server
(hero / dashboard-canvas view), taken 2026-12-01. To re-capture: start each
project's dev server, screenshot the viewport, drop it into `assets/`.

## Interaction system

- Two-layer cursor: fast dot + lagging ring, `link` and `view` states per target
- Magnetic pull on nav, buttons, and social links (0.18 coefficient)
- Card tilt capped at 7deg on both axes, transform-only
- Scroll progress bar + sticky nav backdrop, rAF-throttled (no layout thrash)
- Reveals via IntersectionObserver with `--i` stagger
- View Transitions keyframes held for future multi-page routes

## Accessibility

- WCAG AA contrast: muted text measures ~7:1 on the `#0a0a0f` ground
- `prefers-reduced-motion` honoured: animations collapse, cursor hidden, reveals shown
- Skip link, semantic landmarks, visible focus rings (3px accent, 4px offset)
- Keyboard-reachable nav and links; card art is inline SVG with `role="img"` + labels

## Performance

- Zero JS dependencies, no fonts to download (system stack + `ui-serif` fallback)
- Inline SVG art = no image requests, no CLS
- LCP target < 2.5s on throttled 4G; measured on first render only after deploy check

## Content slots to fill

- LinkedIn / X / Instagram hrefs are `#` until real URLs land (index.html lines noted in header comment)
- Phone `9818279348` and email `sarthakrawat0617@gmail.com` are live contact info
- Project descriptions are grounded in the local repos: `C:\Users\sarth\ORBITAL` (Next 15 + R3F + GSAP + Lenis) and `C:\Users\sarth\neha-arora-atelier` (Next 16 + GSAP + Lenis). No external case-study links exist yet — add them when the live deployments are known.

## Deploy

```bash
git add -A
git commit -m "update"
git push origin main
```

Vercel auto-builds from the GitHub repo on push.