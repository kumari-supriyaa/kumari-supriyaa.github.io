# kumari-supriyaa.github.io

Portfolio of **Kumari Supriya Anand**, Information Security Analyst at Wells Fargo
(identity & access management, risk & compliance, security reporting).

Live: https://kumari-supriyaa.github.io

## What's inside

- **3D access graph** (three.js): an identity core, 92 application nodes and 14 tool nodes.
  Scrolling plays the access lifecycle: Request → Provision → Authenticate → Recertify → Assess risk → Report.
- **Scroll or slide, on any device**: scroll normally, or swipe left/right (touch), two-finger
  horizontal swipe (trackpad), ← → keys, or the step buttons.
- **Zoom everywhere**: + / − / reset buttons, pinch on touch screens, ctrl + scroll or trackpad pinch on laptops.
- Tap any tool label on the graph to inspect it; drag to orbit with a mouse.
- About, experience, skills, an interactive SQL console (synthetic data), MBA thesis, education, contact.

All content lives in `src/lib/data.ts`.

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
```

Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`
(in the repo settings, Pages → Source must be set to "GitHub Actions").
