# Abdirahman Abdillahi: portfolio

React, Vite, TypeScript, Tailwind CSS v4, Motion and three.js.

```
npm install
npm run dev      # local preview
npm run build    # type-check and build into /build
```

## Change the content

Almost all text (projects, skills, dates, contact details) is in `src/data.ts`.
The photos are `graduate.webp`, `cap-throw.webp` and `cap.webp` in `src/assets` (cutouts with a transparent background).

## Deploy on Vercel

Framework preset: **Vite**. Build command: `npm run build`. Output directory: `build`.

## Notes

- The 3D world (`src/components/scene.ts`) loads after the page and changes shape per section.
  On phones the shapes take turns by themselves, because there is no hover. Slow devices lower the
  quality while running, and visitors who prefer reduced motion see still images instead.
- The terminal and project demos are simulations that run in the browser.
- To show code or demo buttons on a project, add `repo` or `live` links to it in `src/data.ts`.
