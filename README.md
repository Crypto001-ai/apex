<h1 align="center">APEX</h1>

<p align="center"><em>Built for the horizon.</em></p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#deployment">Deployment</a>
</p>

![APEX landing page hero with the graphite electric supercar, its cyan light strip lit, and the headline "Built for the horizon."](docs/screenshot.png)

## Overview

**APEX** is a concept landing page for a fictional electric supercar brand. The design is dark and cinematic, like an automotive launch page: near-black studio backgrounds, cool white type, a cyan light accent taken from the car's nose strip, and a bold sans-serif display face with italic serif highlights. The page tells a scroll-driven story: a cinematic hero, a pinned assembly sequence in which the car builds itself panel by panel, switches its headlights on and then accelerates through speed lines, a performance section, a design and aerodynamics section, a closing statement and a footer with an interest form.

It is a single-page site written in plain HTML, CSS and JavaScript. Vite handles development and bundling, GSAP and ScrollTrigger drive the animation, and Lenis provides smooth scrolling. The car is shown with photorealistic studio renders. The near-black studio background of each render is turned into transparency, and the exploded render is cut into separate panel layers, so the car blends into the dark page without a visible background rectangle.

## Features

- **Hero intro:** the headline "Built for the horizon." reveals line by line, the supporting copy and buttons fade up, and the car rises and settles into place.
- **Hero parallax:** as you scroll away from the hero, the copy and the car move at different speeds.
- **Photorealistic car renders:** the assembled car with lights on, the same car with lights off, and an exploded view. The exploded render is separated into five transparent layers: the chassis, the hood, the front clip, the door panel and the rear wing.
- **Pinned assembly sequence:** the assembly section pins for about 5.2 viewport heights of scrolling (about 4.2 on mobile) while a scrubbed sequence follows the scroll:
  - the sequence opens on the chassis with the body panels separated around it,
  - the **Hood**, **Front clip**, **Door panel** and **Rear wing** fly into place one at a time, each with a short label that appears as it lands,
  - a cyan light wipe sweeps across the assembled panels and reveals the finished car with its lights off,
  - the headlights and the cyan nose strip switch on through a crossfade between the lights-off and lights-on renders, with a soft cyan bloom,
  - horizontal speed lines streak past on two canvas layers, in front of and behind the car, while the car shifts slightly and gains a subtle vibration to suggest acceleration,
  - a four-step indicator (Chassis, Panels, Lights, Speed) and a short caption follow the progress.
  Everything is driven by scroll progress, so the sequence plays backwards cleanly when you scroll up, and there is no empty black gap between stages.
- **Performance:** four concept entries for the powertrain, response, stance and light signature, describing what the renders show.
- **Design and aero:** the assembled car with its lights on beside four design notes: sculpted nose, side intakes, rear wing and driver-focused cabin.
- **Scroll-revealed statement:** the words of "Every panel has a purpose. Every line points forward." brighten and rise into place with the scroll.
- **Interest form:** client-side email validation with a live status message. Nothing is sent or stored.
- **Navigation:** a fixed header that hides when scrolling down and returns when scrolling up or when it receives keyboard focus. In-page links scroll smoothly. A thin cyan progress bar at the top of the page tracks how far you have scrolled.
- **Smooth scrolling:** Lenis smooth scrolling is synced to the GSAP ticker and to ScrollTrigger.

## Tech stack

| Area | Tools |
| --- | --- |
| Markup | Semantic HTML5 with ARIA attributes |
| Styling | Hand-written CSS with custom properties, `clamp()`, `svh` units and media queries |
| Scripting | Vanilla JavaScript (ES modules), no UI framework |
| Animation | [GSAP](https://gsap.com/) 3 with the ScrollTrigger plugin |
| Smooth scroll | [Lenis](https://github.com/darkroomengineering/lenis) |
| Fonts | Self-hosted with [Fontsource](https://fontsource.org/): Space Grotesk Variable and Instrument Serif |
| Graphics | Photorealistic studio renders exported as transparent WebP layers, Canvas 2D speed lines, plus an SVG favicon |
| Build tool | [Vite](https://vite.dev/) 8 |

## Project structure

```
apex/
├── docs/
│   └── screenshot.png      # README screenshot
├── public/
│   ├── favicon.svg         # Site icon
│   └── og.png              # Social preview image (1200 × 630)
├── src/
│   ├── assets/
│   │   ├── car-on.webp     # Assembled car, lights on
│   │   ├── car-off.webp    # Assembled car, lights off
│   │   ├── exploded.webp   # Exploded view
│   │   ├── chassis.webp    # Chassis layer from the exploded view
│   │   └── {hood,nose,door,wing}.webp  # Panel layers from the exploded view
│   ├── main.js             # Smooth scroll, hero intro, assembly sequence, speed lines, reveals, form
│   └── styles.css          # All page styles and responsive rules
├── index.html              # Page markup and meta tags
├── vite.config.js          # Vite config (relative base path)
├── package.json
├── package-lock.json
├── LICENSE
└── README.md
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) **20.19+ or 22.12+** (required by Vite 8)
- npm (bundled with Node.js)
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/Crypto001-ai/apex.git
cd apex

# Install dependencies
npm install
```

### Development

```bash
npm run dev
```

Open the local URL printed in the terminal (by default http://127.0.0.1:5173).

### Production build

```bash
npm run build     # outputs the static site to dist/
npm run preview   # serves dist/ locally to check the build
```

## Deployment

The Vite config sets `base: "./"`, so the built files in `dist/` use relative paths and work from a domain root or any subfolder.

### Vercel

1. Import this repository into Vercel.
2. Vercel detects **Vite** automatically. Keep these settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Click **Deploy**.

### Other static hosts

Run `npm run build` and upload the **contents** of the `dist/` folder (not the folder itself) to your host, for example Netlify, GitHub Pages or a `public_html` directory. No server-side code is needed.

## Accessibility and performance

- **Reduced motion:** when the visitor has `prefers-reduced-motion: reduce` turned on, the intro and scroll animations are skipped, smooth scrolling is disabled and the assembly section is not pinned. It shows the finished car with its lights on as a static image.
- **Keyboard and screen readers:** a "Skip to content" link, visible focus outlines, a labelled navigation, a labelled email field and a live region for form messages.
- The assembly stage is decorative and hidden from assistive technology with `aria-hidden`. A visually hidden paragraph describes the sequence.
- **No JavaScript:** the page shows the static finished car with its lights on, so the content stays readable.
- **Images:** the car layers are compressed WebP files with explicit width and height. The hero image loads with high priority, and later images load lazily.
- **Fonts:** only the needed subsets are bundled, as `woff2` (with `woff` fallbacks).
- **Responsive:** layouts adapt for tablets and phones. On phones, the panel labels appear in a row below the car.

## Credits

- **Car renders:** studio renders of the APEX supercar concept, provided for this design study.
- **Fonts** (via Fontsource): [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) and [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif), both under the SIL Open Font License.
- **Libraries:** [GSAP](https://gsap.com/) and [Lenis](https://github.com/darkroomengineering/lenis).
- **Build tool:** [Vite](https://vite.dev/).

## License

The source code is released under the [MIT License](LICENSE). The font files keep their own SIL Open Font License.

## Disclaimer

APEX is a fictional brand created as a design concept. It is not a real company or product, nothing on the site is for sale, the performance copy describes the concept design only, and the form does not send or store anything.

## Author

**Adeniran Abdullahi**

- GitHub: [@Crypto001-ai](https://github.com/Crypto001-ai)
- X: [@TechAbdullahi](https://x.com/TechAbdullahi)
