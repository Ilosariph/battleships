# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running

- `npm start` — Node server at http://localhost:5000 (static files + `/ws`).
- `npm test` — `node --test` (no dependencies).
- `docker compose up --build` — same server in a container on port 5000 (external `proxy` network).

## Architecture

No build step, no npm dependencies.

- **`public/js/battleships.js`** — pure logic, imported by both the browser and the server: `randomFleet`, `canPlace` (with `noTouch`, ships may not touch even diagonally), `fire` (on `noTouch` boards also marks deduced WATER cells), `aiShot(board, level)`.
- **`public/js/board.js`** — builds board DOM once; `paint()` only swaps cell classes.
- **`public/js/main.js`** — all UI. `vm()` turns either the local AI game or the latest server snapshot into one view model that `render()` draws.
- **`public/js/tutorial.js`** — animated "How to play" modal shared by the siwi.li games (copied, keep in sync; its CSS block sits at the end of `styles.css`): pages of text + a looping scene, `steps`/`pointer`/`caption`/`chips`/`keycap` helpers. Opened by the `?` top-bar button or the `?` key; swallows all keys while open.
- **`public/js/i18n.js`** — English/German UI shared by the siwi.li games (copied, keep in sync): English text is the key, `t('…', vars)` looks it up in **`public/js/de.js`** (this game's German strings, Swiss spelling, no ß). On import it picks the language (`?lang=` from the landing page → localStorage `lang` → browser language) and translates the static page: text nodes, `title`/`placeholder`/`aria-label`, and `[data-i18n]` innerHTML (`data-i18n-skip` opts out); `#langToggle` switches and reloads. `tests/i18n.test.mjs` fails when a `t()` literal, page text or server message has no German entry; strings looked up at runtime go in `de.js` `dynamic`.
- **`public/js/howto.js`** — this game's tutorial pages: scripted mini boards built with the game's own board markup/CSS (and logic where useful).
- **`server/rooms.js`** — `Room`: seats with reconnect tokens, phases `place → battle → over`, `stateFor(seat)` hides unsunk enemy ships.
- **`server/server.js`** — HTTP + WebSocket, quick-match queue, idle room cleanup. `server/ws.js` is copied from games-landingpage.

**Key design decisions:**
- Shots grid: `0` unknown, `1` miss, `2` hit, `3` water (deduced, not fired at).
- The AI only sees what a player would see (shots + which ships are sunk).
- Online the server is authoritative; clients send `create`/`quick`/`join`/`fleet`/`unready`/`fire`/`rematch`/`leave` and receive full `state` snapshots.
- localStorage keys: `bs-settings`, `bs-game` (vs-computer save), `bs-stats`, `bs-online` (room code + seat token), `dark`, `lang`.
