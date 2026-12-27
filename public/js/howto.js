// Tutorial pages: scripted scenes on mini boards drawn with the real board painter (board.js).
import { cellsOf, HIT, MISS, SIZE, WATER } from './battleships.js';
import { buildBoard, paint } from './board.js';
import { caption, chips, el, keycap, pointer, steps } from './tutorial.js';
import { t } from './i18n.js';

function miniBoard(stage, size = 215) {
  const wrap = el('div', 'board-wrap', stage);
  wrap.style.setProperty('--board', `${size}px`);
  return buildBoard(wrap);
}
const noShots = () => Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
const FLEET = [
  { r: 1, c: 1, len: 5, vertical: false },
  { r: 3, c: 7, len: 4, vertical: true },
  { r: 5, c: 1, len: 3, vertical: true },
  { r: 8, c: 4, len: 3, vertical: false },
  { r: 4, c: 4, len: 2, vertical: false },
];

export const pages = [
  {
    title: t('Hide your fleet'),
    text: t('Each side hides five ships on a 10×10 grid: Carrier (5), Battleship (4), Cruiser (3), Submarine (3) and Destroyer (2). <b>Drag</b> a ship to move it, <b>tap</b> it to rotate. Ships are straight and may not overlap.'),
    scene(stage) {
      const v = miniBoard(stage);
      const ptr = pointer(stage);
      const cap = caption(stage);
      const at = (r, c) => v.cells[r][c];
      const d = { ...FLEET[4] };
      return steps([1, 0.5, 0.5, 0.5, 0.9, 1.2, 1.2], k => {
        const ships = FLEET.slice(0, 4);
        let ghost = null;
        let ship = d;
        if (k === 1) ship = { ...d, lifted: true };
        if (k === 2) ghost = { ...d, r: 5, c: 5, ok: true };
        if (k === 3) ghost = { ...d, r: 6, c: 6, ok: true };
        const moved = { ...d, r: 6, c: 6 };
        if (k >= 2) ship = k < 4 ? { ...d, lifted: true } : moved;
        if (k >= 5) ship = { ...moved, vertical: true };
        paint(v, { ships: [...ships, ship], ghost });
        if (k === 0) { cap.set('Drag to move'); paint(v, { ships: [...ships, d] }); }
        if (k === 4) cap.set('Tap to rotate');
        if (k === 6) cap.set('Ready!');
      }, { ptr, tap: k => [null, [at(4, 4), { long: true }], [at(5, 5), { press: false }], [at(6, 6), { press: false }], [at(6, 6), { press: false }], at(6, 6), null][k] });
    },
  },
  {
    title: t('Fire!'),
    text: t('Take turns firing at the enemy grid. A dot is a <b>miss</b>, a red mark a <b>hit</b>. When every square of a ship is hit, it <b>sinks</b>. Sink all five enemy ships to win.'),
    scene(stage) {
      const v = miniBoard(stage);
      const ptr = pointer(stage);
      const cap = caption(stage);
      const target = { r: 3, c: 6, len: 3, vertical: false };
      const shots = [[2, 2, t('Miss')], [6, 3, t('Miss')], [3, 7, t('Hit!')], [3, 8, t('Hit!')], [3, 9, t('Miss')], [3, 6, t('Sunk!')]];
      return steps([0.8, ...shots.map(() => 0.85), 2], k => {
        const grid = noShots();
        const done = shots.slice(0, k);
        done.forEach(([r, c]) => { grid[r][c] = cellsOf(target).some(([a, b]) => a === r && b === c) ? HIT : MISS; });
        const sunk = k > shots.length - 1;
        const last = done.length ? { r: done.at(-1)[0], c: done.at(-1)[1] } : null;
        paint(v, { shots: grid, ships: sunk ? [{ ...target, sunk: true, revealed: true }] : [], targetable: true, last });
        cap.set(k ? done.at(-1)[2] : t('Your turn'));
      }, { ptr, tap: k => (k > 0 && k <= shots.length ? v.cells[shots[k - 1][0]][shots[k - 1][1]] : null) });
    },
  },
  {
    title: t('Options'),
    text: t('<b>Hit = shoot again</b>: a hit earns another shot. <b>Ships can\'t touch</b>: ships keep a gap of one square, even at corners – so squares diagonal to a hit and all around a sunk ship are marked as <b>water</b> for you.'),
    scene(stage) {
      const v = miniBoard(stage);
      const cap = caption(stage);
      const ship = { r: 4, c: 3, len: 3, vertical: false };
      return steps([1, 1, 1, 2.2], k => {
        const grid = noShots();
        const hits = cellsOf(ship).slice(0, k);
        hits.forEach(([r, c]) => {
          grid[r][c] = HIT;
          for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) if (!grid[r + dr][c + dc]) grid[r + dr][c + dc] = WATER;
        });
        const sunk = k === 3;
        if (sunk) {
          for (let r = ship.r - 1; r <= ship.r + 1; r++) for (let c = ship.c - 1; c <= ship.c + ship.len; c++) if (!grid[r][c]) grid[r][c] = WATER;
        }
        paint(v, { shots: grid, ships: sunk ? [{ ...ship, sunk: true, revealed: true }] : [], targetable: true, last: hits.length ? { r: hits.at(-1)[0], c: hits.at(-1)[1] } : null });
        cap.set(k === 0 ? t('Ships can\'t touch') : sunk ? t('Sunk – water all around') : t('Hit – shoot again'));
      });
    },
  },
  {
    title: t('Ways to play'),
    text: t('Play the <b>computer</b> on Easy, Normal or Hard, or a friend <b>online</b>: create a room and share its 4-letter code or invite link, or use quick match. Rooms you create use your settings.'),
    scene(stage) {
      stage.style.flexDirection = 'column';
      const c = chips(stage, [`🖥 ${t('vs Computer')}`, `🌐 ${t('Online · room {code}', { code: 'K7QF' })}`]);
      const lv = chips(stage, [t('Easy'), t('Normal'), t('Hard')]);
      return steps([1.4, 0.7, 0.7, 2], k => {
        c.set(k < 3 ? 0 : 1);
        lv.set(k < 3 ? k : -1);
        lv.el.style.visibility = k < 3 ? '' : 'hidden';
      });
    },
  },
  {
    title: t('Keyboard'),
    text: t('Arrow keys move over enemy waters, <kbd>Enter</kbd> fires. While placing, <kbd>R</kbd> rotates the ship under the pointer. <kbd>?</kbd> opens this guide.'),
    scene(stage) {
      const v = miniBoard(stage);
      const key = keycap(stage);
      const script = [['', 4, 4, false], ['→', 4, 5, false], ['↓', 5, 5, false], ['Enter', 5, 5, true], ['', 5, 5, true]];
      return steps([0.8, 0.7, 0.7, 0.9, 1.4], k => {
        const [label, r, c, shot] = script[k];
        const grid = noShots();
        grid[2][2] = MISS;
        if (shot) grid[r][c] = MISS;
        paint(v, { shots: grid, targetable: true, last: shot ? { r, c } : null });
        v.cells.flat().forEach(cell => { cell.style.outline = ''; });
        if (!shot) Object.assign(v.cells[r][c].style, { outline: '2px solid var(--accent)', outlineOffset: '-1px' });
        key.press(label);
      });
    },
  },
];
