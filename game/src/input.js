// GREYMAW v4a "THE WORLD IS THE FIRE" — input.js
// Keyboard input for the live game. WASD moves Ash, E gathers at a node,
// F feeds the fire (3 WOOD, firelight +3m), Q blows the signal horn
// (the pack is scared back 5m), 1/2 answers the live choice (FIRE/WALL).
// Every key is a real game action; the capture playtest presses them.

export function makeInput() {
  const keys = new Set();
  const pressed = [];
  function onKeyDown(e) {
    if (e.repeat) return;
    keys.add(e.code);
    pressed.push(e.code);
  }
  function onKeyUp(e) {
    keys.delete(e.code);
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  return {
    keys,
    // Take the keys pressed since the last tick, in order.
    takePressed() {
      const out = pressed.splice(0, pressed.length);
      return out;
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
