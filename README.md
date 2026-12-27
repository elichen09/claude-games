# Offbeat Arcade

A pixel-art arcade of browser games, built with Next.js and deployed on Vercel.
The game in it now is **That Bush Moved**: one-against-one hide and seek, with rockets.

The arcade's pages sit on a full-screen pixel world (Abyss, Core, Collage, Orbit) that games can drive.

## Run it locally

You need Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # Windows PowerShell: copy .env.example .env.local
npm run dev
```

Open http://localhost:3000.

The site works without any environment variables.

## Deploy to Vercel

1. Push this folder to a new GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Offbeat Arcade"
   git branch -M main
   git remote add origin https://github.com/<you>/offbeat-arcade.git
   git push -u origin main
   ```
2. In Vercel, choose **Add New → Project**, import the repository, and keep the defaults (Next.js is detected automatically).
3. Optionally, under **Settings → Environment Variables**, add `NEXT_PUBLIC_SITE_URL` with your production URL, then redeploy.

Every push to `main` deploys automatically; pull requests get preview URLs.

## How the project is laid out

```
src/
  site.config.ts              name, tagline, URL of the arcade (rename it here)
  app/
    layout.tsx                fonts, the pixel world backdrop, the top nav
    page.tsx                  arcade home: lists games from the registry
    games/[slug]/page.tsx     loads one game by slug
    api/games/[slug]/[action] one endpoint that runs any game's server actions
    globals.css               world color/font tokens + shared panels and buttons
  components/
    WorldProvider.tsx         owns the backdrop canvas, the gauge and the chosen world
    GameHost.tsx              loads a game's code and hands it the shared services
    SiteNav.tsx               brand, world switcher, sound toggle
  lib/
    games/types.ts            the contract every game implements (GameModule, GameContext)
    worlds/                   pixel engine (pixel.ts), the four worlds (worlds.ts), loop (engine.ts)
    sound.ts, storage.ts      shared synth and namespaced localStorage
    server/rate-limit.ts      per-IP limiter for game API calls
  games/
    registry.ts               every game's title, tagline, status and cover
    loaders.ts                lazy client imports, one per game
    server.ts                 each game's server actions
    _template/                the starter copied by `npm run new-game`
public/
  that-bush-moved/            the game: plain HTML, CSS and JavaScript modules, no build step
scripts/new-game.mjs          scaffolder
```

## Add a new game

```bash
npm run new-game word-chain "Word Chain"
```

This creates `src/games/word-chain/` from the template and registers it. The new game starts as `status: "hidden"`:
it is playable at `/games/word-chain` but not listed on the home page. When it's ready, set `status: "live"` in
`src/games/registry.ts` (or `"soon"` to tease it with a "Coming soon" card).

A game is any object with a `mount(root, ctx)` function that renders into `root` and returns a cleanup function.
Write it in plain DOM, or render React into it with `createRoot(root)`. `ctx` gives every game:

| `ctx.world` | the pixel world behind the page: `setValue()` moves the camera, `burst()` fires pixel confetti, `follow()` switches between score-following and scroll-following, `set()` changes worlds |
|---|---|
| `ctx.sound` | the shared synth: `reward(0–4)`, `miss()`, `tick()`, `click()`, `tone()` |
| `ctx.storage` | localStorage namespaced to the game (`get`, `set`, `remove`), never throws |
| `ctx.api(action, body)` | calls the game's own server actions in `src/games/<slug>/server.ts` |
| `ctx.navigate(href)` | client-side navigation |

Server actions are plain functions keyed by name. They run only on the server, so secrets such as API keys stay
private. Throw `ActionError(status, code)` to return an error; anything else you return is sent as JSON.

Style a game with the shared tokens (`var(--accent)`, `var(--panel)`, `var(--display)`, `.panel`, `.go`, `.field`…)
so it looks right in all four worlds.

A game that wants the whole page to itself can skip all of that: put it in `public/<slug>/` and set
`href: "/<slug>/index.html"` on its entry in `registry.ts`. That is how That Bush Moved works.

## That Bush Moved

- Lives in `public/that-bush-moved/`. three.js and PeerJS load from jsDelivr, pinned to exact versions.
- `land.js` grows the islands, `props.js` builds the things on them, `gfx.js` and `view.js` draw them, `hunter.js` and
  `hero.js` make the hunters, `game.js` holds the rules, `bot.js` is the computer rival, `audio.js` makes every sound,
  and `main.js` ties it together.
- **Playing a friend:** `net.js` runs the match and `room.js` connects the two browsers. The free PeerJS service matches
  them by code, then they talk directly over WebRTC (or through its relay if a network blocks that). There is no
  server, key or environment variable to set up.

## Scripts

| `npm run dev` | local dev server |
|---|---|
| `npm run build` | production build (what Vercel runs) |
| `npm run typecheck` | TypeScript check |
| `npm run new-game <slug> "<Title>"` | scaffold a game |
