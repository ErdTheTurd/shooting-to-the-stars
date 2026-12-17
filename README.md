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
- **Title:** P to play (when a pilot is saved), E to edit pilot in the creator, M for online rooms
- **Online:** H hosts a room, J joins a code. Host picks difficulty and launches. Esc leaves.

## Multiplayer

Online rooms use Supabase Realtime on project `erd-games-multiplayer`. The client only has the publishable key. Players share a room over **Broadcast** (run seed, difficulty, live ship state) and **Presence** (who is in the room). Nothing is written to a database table.

Open `?room=CODE` to join that room. Single-player still runs with no network.

## GitHub Pages (enable when ready)

1. Run `npm run build`
2. In the repository **Settings → Pages**, set source to **GitHub Actions** or deploy the `dist` folder from the `gh-pages` branch / `docs` folder as you prefer.
3. For a Vite project, a common approach is a workflow that builds on push to `main` and uploads `dist/` (set `base` in `vite.config.js` to your repo name if using a project URL).

Pilot and best score use `localStorage`. Online play needs a network connection to Supabase Realtime; solo play does not.

## License

Original game code and art — all rights reserved by the repository owner unless otherwise noted.