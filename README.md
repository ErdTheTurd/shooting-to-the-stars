# Shooting to the Stars

A 16-bit style browser space dodger: design your pilot and ship, then fly leg to leg between planets and nebulas while dodging hazards.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Build static files

```bash
npm run build
npm run preview
```

The `dist/` folder can be served by any static host.

## Controls

- **Keyboard:** Arrow keys or WASD to move; Enter / Space to confirm menus
- **Mouse / touch:** Move pointer to steer the ship during flight
- **Title:** P to play (when a pilot is saved), E to edit pilot in the creator

## GitHub Pages (enable when ready)

1. Run `npm run build`
2. In the repository **Settings → Pages**, set source to **GitHub Actions** or deploy the `dist` folder from the `gh-pages` branch / `docs` folder as you prefer.
3. For a Vite project, a common approach is a workflow that builds on push to `main` and uploads `dist/` (set `base` in `vite.config.js` to your repo name if using a project URL).

No backend required; pilot and best score use `localStorage`.

## License

Original game code and art — all rights reserved by the repository owner unless otherwise noted.