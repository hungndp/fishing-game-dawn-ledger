// Dawn Ledger — keyboard + mouse. Every control the HUD promises is wired here;
// game rules live in main.js actions, this file only translates hands into verbs.
import { wakeAudio } from './audio.js';

export function attachInput(canvas, g, actions) {
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  };
  canvas.addEventListener('mousemove', (e) => { const p = pos(e); g.mouse.x = p.x; g.mouse.y = p.y; actions.aim(p); });
  canvas.addEventListener('mousedown', (e) => { wakeAudio(); const p = pos(e); g.mouse.down = true; actions.press(p); });
  window.addEventListener('mouseup', () => { g.mouse.down = false; actions.release(); });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    wakeAudio();
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (e.repeat && k !== ' ') return;
    g.keys.add(k);
    if (k === ' ') actions.press(g.mouse);
    else if (k === 'enter') actions.confirm();
    else if (k === 'arrowup' || k === 'w') actions.menuMove(-1);
    else if (k === 'arrowdown' || k === 's' && g.screen === 'title') actions.menuMove(1);
    else if (k >= '1' && k <= '9') actions.chooseSpot(Number(k) - 1);
    else if (k === '0') actions.chooseSpot(9);
    else if (k === 'q') actions.cycleBait(-1);
    else if (k === 'e') actions.cycleBait(1);
    else if (k === 'b') actions.toggleScreen('shop');
    else if (k === 'l') actions.toggleScreen('log');
    else if (k === 'h') actions.toggleScreen('help');
    else if (k === 'p') actions.togglePause();
    else if (k === 'm') actions.toggleMute();
    else if (k === 's') actions.sellBucket();
    else if (k === 'escape') actions.escape();
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    g.keys.delete(k);
    if (k === ' ') actions.release();
  });
}
export const steerOf = (g) => (g.keys.has('a') || g.keys.has('arrowleft') ? -1 : 0) + (g.keys.has('d') || g.keys.has('arrowright') ? 1 : 0);
export const holding = (g) => g.mouse.down || g.keys.has(' ');
