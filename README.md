# CyberNote (own-notes-app)

A personal notes app with a cyberpunk visual language. Runs in a browser
(deployed to Netlify) and as a native macOS app via Electron.

The same React bundle is used in both modes — there is no separate
"desktop" codebase to maintain.

## Stack

- **React 18** + **Vite** — fast dev server and a tiny production bundle
- **TailwindCSS** — the design system tokens live in `tailwind.config.js`
- **localStorage** — notes and folders persist on-device
- **Web Crypto API** — locked notes are encrypted with AES-GCM
- **Electron** — wraps the build into a desktop app

## Project structure

```
electron/         Electron main + preload (CommonJS, kept tiny)
src/
  components/    UI building blocks (Sidebar, TopBar, NoteCard, ...)
  hooks/         React hooks (useNotes is the single source of truth)
  lib/           Pure helpers: storage and crypto
  App.jsx        Composes the layout and owns transient UI state
  main.jsx       React entry point
index.html
tailwind.config.js
vite.config.js
netlify.toml     Netlify build config
```

Each file has comments explaining *why* it exists, not *what* the code
does — the code itself should be readable enough that a developer with
a year of frontend experience can follow it line by line.

## Running it

Install dependencies first:

```bash
npm install
```

### Browser (dev)

```bash
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

### Browser (production preview)

```bash
npm run build
npm run preview
```

### Electron (dev)

This starts Vite and Electron together. The Electron window loads from
`http://localhost:5173` so React Fast Refresh works inside the app:

```bash
npm run electron:dev
```

### Electron (package as a .dmg for macOS)

```bash
npm run electron:build
```

The installer ends up in `release/`. Double-click it, drag CyberNote to
Applications, and use it like any other Mac app.

## Deploying to Netlify

1. Push this repository to GitHub.
2. In Netlify: "Add new site" → "Import an existing project" → pick the
   repo. The settings come from `netlify.toml` automatically:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. Hit deploy. Subsequent pushes trigger a redeploy.

## Data and privacy

All notes live in your browser/Electron `localStorage`. Nothing is sent
anywhere. Locked notes are AES-GCM encrypted with a key derived from
your password (PBKDF2, 100k iterations). The password itself is not
stored — only a SHA-256 hash for verification.

If you clear your browser's site data, your notes are gone. Same with
uninstalling the Electron app. There is no cloud backup.
