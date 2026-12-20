/* Enemy faces: the game's own 32x32 pixel art (extracted from src/enemies/faces.ts). */
window.REDARY_FACES = (function () {
const DRAW = {
  // 😁 a grin that is far too wide, with a lit fuse on its head (it explodes)
  grinbomb: (px) => {
    px(0, 0, 32, 32, '#ffcf2e');
    px(0, 28, 32, 4, '#e0a400');
    // angry brows
    for (let i = 0; i < 7; i++) {
      px(5 + i, 7 + Math.floor(i / 2), 2, 2, '#2a1400');
      px(25 - i, 7 + Math.floor(i / 2), 2, 2, '#2a1400');
    }
    // dark sockets + glowing red pupils
    px(6, 11, 7, 5, '#1a0a00');
    px(19, 11, 7, 5, '#1a0a00');
    px(9, 12, 3, 3, '#ff2020');
    px(20, 12, 3, 3, '#ff2020');
    px(10, 12, 1, 1, '#ffd0d0');
    px(21, 12, 1, 1, '#ffd0d0');
    // huge grin
    px(4, 18, 2, 2, '#1a0a00');
    px(26, 18, 2, 2, '#1a0a00');
    px(5, 19, 22, 7, '#1a0a00');
    px(7, 26, 18, 1, '#1a0a00');
    for (let x = 6; x < 26; x += 3) {
      px(x, 20, 2, 2, '#fffbe8');
      px(x + 1, 23, 2, 2, '#fffbe8');
    }
    px(12, 24, 8, 2, '#c0203a');
  },
  // 😏 the smug smirk, eyes sliding sideways at you
  smirker: (px) => {
    px(0, 0, 32, 32, '#ffb52e');
    px(0, 28, 32, 4, '#d98a10');
    px(6, 6, 7, 2, '#2a1400'); // raised brow
    px(5, 8, 2, 1, '#2a1400');
    px(19, 10, 8, 2, '#2a1400'); // low brow
    px(6, 11, 7, 4, '#1a0a00');
    px(19, 13, 7, 3, '#1a0a00');
    px(6, 11, 7, 1, '#d98a10'); // heavy lids
    px(19, 13, 7, 1, '#d98a10');
    px(11, 12, 2, 2, '#ff2a2a');
    px(24, 14, 2, 1, '#ff2a2a');
    // lopsided smirk rising to the right, one fang
    px(9, 23, 6, 2, '#1a0a00');
    px(15, 22, 5, 2, '#1a0a00');
    px(20, 20, 4, 2, '#1a0a00');
    px(24, 18, 3, 2, '#1a0a00');
    px(21, 22, 2, 2, '#fffbe8');
    px(25, 15, 2, 3, '#e8981e'); // cheek dimple
  },
  // 😭 crying, but the tears are acid
  sobber: (px) => {
    px(0, 0, 32, 32, '#a9cfff');
    px(0, 28, 32, 4, '#6f9ee0');
    // worried brows (inner ends up)
    for (let i = 0; i < 6; i++) {
      px(6 + i, 9 - Math.floor(i / 2), 2, 2, '#1a2440');
      px(24 - i, 9 - Math.floor(i / 2), 2, 2, '#1a2440');
    }
    px(6, 11, 8, 6, '#0b1020');
    px(18, 11, 8, 6, '#0b1020');
    px(9, 13, 2, 2, '#ff3030');
    px(21, 13, 2, 2, '#ff3030');
    // acid tear streams
    px(7, 17, 3, 12, '#3ff0c0');
    px(22, 17, 3, 12, '#3ff0c0');
    px(8, 17, 1, 12, '#b0fff0');
    px(23, 17, 1, 12, '#b0fff0');
    // wailing mouth with jagged teeth
    px(11, 19, 10, 8, '#0b1020');
    px(12, 20, 8, 6, '#701030');
    for (let x = 12; x < 20; x += 2) px(x, 20, 1, 2, '#ffffff');
    for (let x = 13; x < 20; x += 2) px(x, 24, 1, 2, '#ffffff');
  },
  // 😡 rage face: steaming, gritted teeth, glowing slit eyes
  ragehead: (px) => {
    px(0, 0, 32, 32, '#ff3b2f');
    px(0, 27, 32, 5, '#b31d16');
    // anger mark on the forehead
    px(23, 3, 2, 6, '#7a0a06');
    px(21, 5, 6, 2, '#7a0a06');
    // deep V brows
    for (let i = 0; i < 8; i++) {
      px(4 + i, 7 + i / 2, 3, 3, '#1a0000');
      px(25 - i, 7 + i / 2, 3, 3, '#1a0000');
    }
    px(6, 13, 7, 4, '#1a0000');
    px(19, 13, 7, 4, '#1a0000');
    px(7, 14, 5, 2, '#ffe14a');
    px(20, 14, 5, 2, '#ffe14a');
    px(9, 14, 1, 2, '#1a0000');
    px(22, 14, 1, 2, '#1a0000');
    // gritted teeth
    px(6, 20, 20, 7, '#1a0000');
    px(7, 21, 18, 5, '#fffbe8');
    for (let x = 9; x < 25; x += 3) px(x, 21, 1, 5, '#1a0000');
    px(7, 23, 18, 1, '#1a0000');
  },
  // 💀 a skull that never stops laughing
  hollow: (px) => {
    px(0, 0, 32, 32, '#f2ecdc');
    px(0, 27, 32, 5, '#c9bfa6');
    px(3, 2, 26, 2, '#fffaf0');
    // cracks
    px(20, 2, 1, 5, '#6a6050');
    px(21, 6, 1, 3, '#6a6050');
    // huge black eye sockets with tiny purple embers
    px(5, 9, 9, 8, '#120c18');
    px(18, 9, 9, 8, '#120c18');
    px(6, 8, 7, 1, '#120c18');
    px(19, 8, 7, 1, '#120c18');
    px(9, 12, 2, 2, '#c04cff');
    px(22, 12, 2, 2, '#c04cff');
    // nose hole
    px(15, 17, 2, 3, '#120c18');
    // laughing open jaw full of teeth
    px(6, 21, 20, 7, '#120c18');
    for (let x = 7; x < 25; x += 3) {
      px(x, 21, 2, 2, '#fffaf0');
      px(x, 26, 2, 2, '#fffaf0');
    }
  },
  miniskull: (px) => DRAW.hollow(px),
  omega: (px) => DRAW.ragehead(px),
  // 😏 sly grin of something waiting under the sand
  sandgrin: (px) => {
    px(0, 0, 32, 32, '#e8c06a');
    px(0, 24, 32, 8, '#c89a48');
    for (let x = 0; x < 32; x += 4) px(x + 1, 25 + (x % 8 === 0 ? 1 : 3), 2, 1, '#a87a30');
    px(5, 8, 8, 2, '#3a2408');
    px(19, 8, 8, 2, '#3a2408');
    px(6, 11, 7, 3, '#1c1004');
    px(19, 11, 7, 3, '#1c1004');
    px(10, 12, 2, 1, '#ff3020');
    px(23, 12, 2, 1, '#ff3020');
    // thin sly smile stretching to the ears
    px(3, 18, 3, 1, '#1c1004');
    px(26, 18, 3, 1, '#1c1004');
    px(5, 19, 22, 2, '#1c1004');
    for (let x = 7; x < 25; x += 4) px(x, 19, 2, 1, '#fff4d8');
  },
  // 🤡 white paint, red nose, smile carved too high
  clownmare: (px) => {
    px(0, 0, 32, 32, '#f8f4f0');
    px(0, 28, 32, 4, '#d8d0cc');
    // diamond eye paint
    px(6, 7, 7, 10, '#6a2bd9');
    px(19, 7, 7, 10, '#6a2bd9');
    px(7, 10, 5, 4, '#0a0010');
    px(20, 10, 5, 4, '#0a0010');
    px(9, 11, 2, 2, '#ffe020');
    px(22, 11, 2, 2, '#ffe020');
    // red nose
    px(13, 15, 6, 5, '#ff1f3a');
    px(14, 15, 2, 2, '#ff8a9a');
    // red smile up into the cheeks
    px(4, 18, 3, 3, '#ff1f3a');
    px(25, 18, 3, 3, '#ff1f3a');
    px(6, 21, 20, 5, '#ff1f3a');
    px(8, 22, 16, 3, '#2a0010');
    for (let x = 9; x < 23; x += 2) px(x, 22, 1, 2, '#ffffff');
  },
  // 🥵 overheating, sweating lava
  hothead: (px) => {
    px(0, 0, 32, 32, '#ff6a2a');
    px(0, 0, 32, 6, '#ff9a3a');
    px(0, 27, 32, 5, '#c8380e');
    px(5, 9, 8, 2, '#2a0800');
    px(19, 9, 8, 2, '#2a0800');
    px(6, 12, 7, 4, '#2a0800');
    px(19, 12, 7, 4, '#2a0800');
    px(8, 13, 3, 2, '#fff060');
    px(21, 13, 3, 2, '#fff060');
    // lava sweat drops
    px(3, 4, 2, 4, '#ffe060');
    px(27, 6, 2, 5, '#ffe060');
    px(28, 11, 1, 2, '#ffe060');
    // panting mouth, tongue out
    px(9, 19, 14, 8, '#2a0800');
    px(10, 20, 12, 2, '#ffffff');
    px(12, 23, 8, 5, '#ff2050');
    px(15, 23, 1, 4, '#b01030');
  },
  // 😈 grinning imp
  devil: (px) => {
    px(0, 0, 32, 32, '#9a3cff');
    px(0, 27, 32, 5, '#6a1ac8');
    // sharp V brows
    for (let i = 0; i < 7; i++) {
      px(5 + i, 7 + Math.floor(i / 2), 2, 2, '#1a0030');
      px(25 - i, 7 + Math.floor(i / 2), 2, 2, '#1a0030');
    }
    px(6, 11, 7, 4, '#1a0030');
    px(19, 11, 7, 4, '#1a0030');
    px(8, 12, 3, 2, '#ffe020');
    px(21, 12, 3, 2, '#ffe020');
    // grin curling up at the corners with fangs
    px(4, 18, 3, 2, '#1a0030');
    px(25, 18, 3, 2, '#1a0030');
    px(6, 20, 20, 5, '#1a0030');
    px(8, 20, 2, 3, '#ffffff');
    px(22, 20, 2, 3, '#ffffff');
    px(12, 22, 8, 2, '#ff3a6a');
  },
  // a treasure chest's inside: eyes in the dark, rows of teeth, long tongue
  mimic: (px) => {
    px(0, 0, 32, 32, '#2a0a10');
    px(6, 5, 6, 5, '#ffe020');
    px(20, 5, 6, 5, '#ffe020');
    px(8, 6, 2, 3, '#000000');
    px(22, 6, 2, 3, '#000000');
    for (let x = 0; x < 32; x += 4) {
      px(x, 12, 3, 4, '#fffbe8');
      px(x + 2, 26, 3, 4, '#fffbe8');
    }
    px(9, 18, 14, 6, '#ff3a6a');
    px(15, 18, 2, 5, '#b01030');
  },
  // 🥶 frozen blue, icicles for teeth
  frostbite: (px) => {
    px(0, 0, 32, 32, '#7ac8ff');
    px(0, 0, 32, 5, '#c8ecff');
    px(0, 27, 32, 5, '#3a8ad8');
    px(5, 9, 8, 2, '#0a2a50');
    px(19, 9, 8, 2, '#0a2a50');
    px(6, 12, 7, 5, '#06182e');
    px(19, 12, 7, 5, '#06182e');
    px(8, 13, 3, 3, '#e8ffff');
    px(21, 13, 3, 3, '#e8ffff');
    // chattering mouth
    px(7, 20, 18, 6, '#06182e');
    for (let x = 8; x < 24; x += 3) {
      px(x, 20, 2, 2, '#ffffff');
      px(x + 1, 24, 2, 2, '#ffffff');
    }
    // frost on cheeks
    px(3, 16, 3, 2, '#ffffff');
    px(26, 16, 3, 2, '#ffffff');
  },
  // 🤓 thick glasses, buck teeth, scope glint
  nerdlock: (px) => {
    px(0, 0, 32, 32, '#ffd23a');
    px(0, 27, 32, 5, '#d8a010');
    // glasses
    px(3, 9, 12, 9, '#1a1a1a');
    px(17, 9, 12, 9, '#1a1a1a');
    px(15, 11, 2, 2, '#1a1a1a');
    px(5, 11, 8, 5, '#d8f4ff');
    px(19, 11, 8, 5, '#d8f4ff');
    px(8, 12, 3, 3, '#ff2020');
    px(22, 12, 3, 3, '#ff2020');
    px(5, 11, 2, 1, '#ffffff');
    // smug buck-tooth grin
    px(8, 21, 16, 4, '#2a1400');
    px(13, 21, 6, 5, '#ffffff');
    px(16, 21, 1, 5, '#cccccc');
  },
  // 😎 cool shades with a red glow behind them
  shades: (px) => {
    px(0, 0, 32, 32, '#ffc42a');
    px(0, 27, 32, 5, '#d89a10');
    px(2, 9, 28, 3, '#0a0a0a');
    px(3, 11, 12, 7, '#0a0a0a');
    px(17, 11, 12, 7, '#0a0a0a');
    px(5, 13, 8, 2, '#ff2020');
    px(19, 13, 8, 2, '#ff2020');
    px(4, 12, 3, 1, '#606060');
    px(18, 12, 3, 1, '#606060');
    // cocky half smile
    px(10, 23, 12, 2, '#2a1400');
    px(21, 21, 3, 2, '#2a1400');
  },
  // 🤪 mismatched eyes, tongue out, way too happy
  zany: (px) => {
    px(0, 0, 32, 32, '#ffd63a');
    px(0, 27, 32, 5, '#d8a410');
    px(4, 6, 11, 11, '#ffffff');
    px(4, 6, 11, 1, '#1a0a00');
    px(7, 9, 4, 4, '#ff1a1a');
    px(8, 10, 2, 2, '#000000');
    px(21, 11, 6, 3, '#1a0a00');
    px(22, 12, 3, 1, '#ff1a1a');
    // wide zigzag grin, tongue hanging out the side
    px(5, 20, 22, 3, '#1a0a00');
    px(6, 23, 4, 1, '#1a0a00');
    px(18, 22, 7, 8, '#ff4a8a');
    px(21, 23, 1, 6, '#c01a5a');
  },
  // 💩 the pile, with an evil grin
  stinker: (px) => {
    px(0, 0, 32, 32, '#8a5a2a');
    px(0, 0, 32, 3, '#a8763e');
    px(0, 28, 32, 4, '#6a4018');
    px(6, 9, 8, 7, '#ffffff');
    px(18, 9, 8, 7, '#ffffff');
    px(9, 11, 3, 4, '#4ad020');
    px(21, 11, 3, 4, '#4ad020');
    px(5, 8, 9, 2, '#3a1a08');
    px(18, 8, 9, 2, '#3a1a08');
    px(7, 20, 18, 5, '#2a1004');
    for (let x = 8; x < 24; x += 3) px(x, 20, 2, 2, '#e8e0a0');
  },
  // 👾 pixel space invader
  invader: (px) => {
    px(0, 0, 32, 32, '#e83aff');
    px(0, 27, 32, 5, '#a81ac8');
    px(4, 8, 8, 8, '#1a0020');
    px(20, 8, 8, 8, '#1a0020');
    px(6, 10, 4, 4, '#3aff6a');
    px(22, 10, 4, 4, '#3aff6a');
    // blocky mouth with square teeth
    px(6, 20, 20, 6, '#1a0020');
    for (let x = 7; x < 25; x += 4) px(x, 20, 2, 3, '#ffffff');
    px(0, 14, 3, 3, '#a81ac8');
    px(29, 14, 3, 3, '#a81ac8');
  },
  // 🤖 robot visor with a scanning red eye
  rocketbot: (px) => {
    px(0, 0, 32, 32, '#9aa4b4');
    px(0, 0, 32, 3, '#c8d0dc');
    px(0, 27, 32, 5, '#5a6474');
    for (const [x, y] of [[2, 2], [28, 2], [2, 25], [28, 25]]) px(x, y, 2, 2, '#4a5060');
    px(3, 9, 26, 8, '#101418');
    px(6, 11, 8, 4, '#ff2020');
    px(18, 11, 8, 4, '#ff2020');
    px(8, 12, 4, 2, '#ffd0d0');
    px(20, 12, 4, 2, '#ffd0d0');
    // speaker grille mouth
    px(8, 20, 16, 5, '#101418');
    for (let x = 9; x < 24; x += 2) px(x, 21, 1, 3, '#606a7a');
  },
  // 🗿 a stone head with a heavy brow and a cold glare
  moai: (px) => {
    px(0, 0, 32, 32, '#8a8f99');
    px(0, 0, 32, 4, '#a0a6b0');
    for (const [x, y] of [[4, 22], [24, 5], [27, 18], [3, 12]]) px(x, y, 2, 1, '#6a6f78');
    px(3, 9, 26, 3, '#5a5f68');
    px(6, 12, 8, 4, '#2a2d32');
    px(18, 12, 8, 4, '#2a2d32');
    px(8, 13, 3, 2, '#ff5020');
    px(21, 13, 3, 2, '#ff5020');
    px(14, 13, 4, 9, '#7a7f88');
    px(13, 21, 6, 2, '#5a5f68');
    px(9, 25, 14, 2, '#3a3d42');
  },
  // a corrupted face: shifted halves, broken colour channels
  glitch: (px) => {
    px(0, 0, 32, 32, '#30ff9a');
    px(0, 8, 32, 3, '#ff30d0');
    px(0, 19, 32, 2, '#30c0ff');
    px(4, 10, 8, 6, '#000000');
    px(21, 12, 8, 6, '#000000');
    px(6, 12, 3, 2, '#ffffff');
    px(24, 14, 3, 2, '#ff2020');
    px(2, 22, 13, 5, '#000000');
    px(17, 24, 13, 4, '#000000');
    for (let x = 3; x < 30; x += 4) px(x, 23 + (x % 8 === 3 ? 0 : 2), 2, 2, '#ffffff');
    px(14, 0, 3, 32, '#000000');
    px(26, 4, 4, 2, '#ffffff');
  },
  // 😏 smug half-lidded eyes, chin up, behind a shield
  smugshield: (px) => {
    px(0, 0, 32, 32, '#ffc02a');
    px(0, 27, 32, 5, '#d89410');
    px(5, 8, 8, 2, '#2a1400');
    px(19, 8, 8, 2, '#2a1400');
    px(6, 11, 7, 3, '#1a0a00');
    px(19, 11, 7, 3, '#1a0a00');
    px(6, 11, 7, 1, '#e8a418');
    px(19, 11, 7, 1, '#e8a418');
    px(7, 12, 2, 2, '#2a7aff');
    px(20, 12, 2, 2, '#2a7aff');
    px(11, 21, 12, 2, '#1a0a00');
    px(22, 19, 3, 2, '#1a0a00');
    px(9, 22, 2, 1, '#1a0a00');
  },
};

  return DRAW;
})();
