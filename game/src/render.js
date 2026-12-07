// Lamplight at Gull Rock — the painterly scene: stone, sea, brass and lamplight,
// drawn fresh every frame on one canvas. No image files, no network: every pixel
// is code, so the game runs from its own files alone.

import {
  BEAM_STEPS, FIELD, FONT, FONT_UI, HOTSPOTS, INVENTORY_SLOTS, PALETTE, RED_MARK,
} from './config.js';
import { ITEM_KEY, ITEM_MATCHES, ITEM_OIL, ITEM_WICK, ITEM_NAMES, puzzlesSolved, winSummary } from './state.js';
import { OBJECTIVE_START } from './story.js';

/** Fixed stars over the sea, so every frame (and every screenshot) agrees. */
const STARS = [
  [150, 120, 1.6], [190, 150, 1.1], [230, 105, 1.4], [280, 140, 1.0], [320, 115, 1.8],
  [360, 160, 1.2], [170, 190, 1.0], [250, 185, 1.3], [330, 200, 1.0], [140, 240, 1.2],
  [300, 235, 1.1], [380, 230, 1.4], [210, 250, 1.0], [350, 120, 1.0], [130, 170, 1.2],
];

/** Wrap text to lines that fit maxWidth, in the canvas font already set. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line !== '') lines.push(line);
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

/** The stone wall and wooden floor the whole scene stands on. */
function drawRoom(ctx) {
  const wall = ctx.createLinearGradient(0, 48, 0, 545);
  wall.addColorStop(0, '#31364c');
  wall.addColorStop(1, '#23273a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 48, FIELD.width, 497);
  // Stone courses, each block shaded a touch differently by its row and column.
  for (let row = 0; row < 7; row += 1) {
    const y = 60 + row * 72;
    const offset = row % 2 === 0 ? 0 : 90;
    for (let col = -1; col < 8; col += 1) {
      const x = offset + col * 180;
      const shade = (row * 7 + col * 3) % 3;
      ctx.fillStyle = shade === 0 ? PALETTE.stone : shade === 1 ? PALETTE.stoneDark : PALETTE.stoneLight;
      ctx.globalAlpha = 0.55;
      roundRect(ctx, x + 3, y + 3, 174, 66, 6);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Wooden floor.
  const floor = ctx.createLinearGradient(0, 545, 0, 720);
  floor.addColorStop(0, PALETTE.woodDark);
  floor.addColorStop(1, '#241608');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 545, FIELD.width, 175);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < FIELD.width; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 545);
    ctx.lineTo(x - 24, 720);
    ctx.stroke();
  }
  // A worn round rug under the lamp.
  ctx.fillStyle = '#6e2f26';
  ellipse(ctx, 690, 542, 190, 22);
  ctx.fill();
  ctx.fillStyle = '#8a4034';
  ellipse(ctx, 690, 542, 150, 17);
  ctx.fill();
  ctx.fillStyle = '#c9973f';
  ellipse(ctx, 690, 542, 108, 12);
  ctx.fill();
}

/** The arched window: night sky, moon, stars and the black sea below. */
function drawWindow(ctx, time) {
  const { x, y } = { x: 120, y: 92 };
  const w = 300;
  const h = 380;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.arc(x + w / 2, y + 90, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, PALETTE.nightDeep);
  sky.addColorStop(0.55, PALETTE.night);
  sky.addColorStop(1, PALETTE.sea);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  for (const [sx, sy, sr] of STARS) {
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time * 0.001 + sx);
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, high over the water.
  const moon = ctx.createRadialGradient(330, 150, 4, 330, 150, 46);
  moon.addColorStop(0, '#fff8e0');
  moon.addColorStop(0.5, PALETTE.moon);
  moon.addColorStop(1, 'rgba(244,232,200,0)');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(330, 150, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fbf3d5';
  ctx.beginPath();
  ctx.arc(330, 150, 22, 0, Math.PI * 2);
  ctx.fill();
  // The sea, with slow waves and the moon's broken reflection.
  ctx.fillStyle = '#0d1a30';
  ctx.fillRect(x, 330, w, y + h - 330);
  ctx.strokeStyle = 'rgba(159,216,232,0.5)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const wy = 348 + row * 28;
    ctx.beginPath();
    for (let wx = x; wx <= x + w; wx += 12) {
      const wave = Math.sin(wx * 0.05 + time * 0.0012 + row * 1.7) * 4;
      if (wx === x) ctx.moveTo(wx, wy + wave);
      else ctx.lineTo(wx, wy + wave);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(244,232,200,0.35)';
  for (let i = 0; i < 7; i += 1) {
    const ry = 340 + i * 18;
    const rw = 8 + (i % 3) * 10;
    ctx.fillRect(330 - rw / 2 + Math.sin(time * 0.001 + i) * 6, ry, rw, 3);
  }
  ctx.restore();
  // Stone arch and mullions over the glass.
  ctx.strokeStyle = PALETTE.stoneLight;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.arc(x + w / 2, y + 90, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 280);
  ctx.lineTo(x + w, y + 280);
  ctx.stroke();
}

/** The framed wall chart, pinned left of the window. */
function drawWallChart(ctx) {
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, 96, 120, 108, 120, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, 104, 128, 92, 104, 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(112, 210);
  ctx.bezierCurveTo(130, 180, 150, 200, 168, 170);
  ctx.bezierCurveTo(180, 150, 188, 160, 190, 140);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(112, 150);
  ctx.lineTo(190, 150);
  ctx.moveTo(112, 220);
  ctx.lineTo(190, 220);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '11px ' + FONT_UI;
  ctx.fillText('GULL ROCK', 118, 144);
  ctx.fillText('CHART No. 7', 118, 228);
}

/** The red alignment mark painted on the wall — the beam's true target. */
function drawRedMark(ctx, time, lit) {
  const pulse = lit ? 1 + 0.08 * Math.sin(time * 0.004) : 1;
  ctx.save();
  ctx.translate(RED_MARK.x, RED_MARK.y);
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = PALETTE.redMark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, RED_MARK.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.redMark;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '11px ' + FONT_UI;
  ctx.fillText('RED MARK', RED_MARK.x - 32, RED_MARK.y + RED_MARK.r + 16);
}

/** The desk: wood top, the open logbook on its left, and the drawer on its right. */
function drawDesk(ctx, state, time) {
  // Desk body and top.
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, 980, 440, 260, 105, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodLight;
  roundRect(ctx, 970, 425, 280, 22, 6);
  ctx.fill();
  // The drawer front, with a brass lock while it is shut.
  if (state.drawerOpen) {
    ctx.fillStyle = '#120c06';
    roundRect(ctx, 1115, 480, 110, 55, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.paperDark;
    ctx.font = '12px ' + FONT_UI;
    ctx.fillText('empty now', 1128, 512);
  } else {
    ctx.fillStyle = PALETTE.woodDark;
    roundRect(ctx, 1115, 480, 110, 55, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.strokeRect(1160, 498, 24, 24);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(1172, 510, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // The open logbook: two cream pages, ruled lines, a inked heading.
  const glow = 0.5 + 0.2 * Math.sin(time * 0.002);
  ctx.save();
  ctx.shadowColor = 'rgba(242,201,76,0.5)';
  ctx.shadowBlur = state.logbookRead ? 18 * glow : 6;
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.moveTo(1025, 432);
  ctx.lineTo(978, 420);
  ctx.lineTo(978, 462);
  ctx.lineTo(1025, 474);
  ctx.lineTo(1072, 462);
  ctx.lineTo(1072, 420);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(44,36,23,0.6)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(984, 434 + i * 8);
    ctx.lineTo(1018, 438 + i * 8);
    ctx.moveTo(1032, 438 + i * 8);
    ctx.lineTo(1066, 434 + i * 8);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 10px ' + FONT_UI;
  ctx.fillText("FATHER'S LOG", 986, 430);
}

/** The great brass lens on its pedestal, dark or burning. */
function drawLens(ctx, state, time) {
  const cx = 690;
  const cy = 300;
  // Pedestal.
  ctx.fillStyle = PALETTE.brassDark;
  roundRect(ctx, cx - 26, 400, 52, 150, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, cx - 46, 386, 92, 18, 6);
  ctx.fill();
  roundRect(ctx, cx - 56, 536, 112, 16, 6);
  ctx.fill();
  // The glow of a lit lamp, breathing with the flame.
  if (state.lampLit) {
    const flicker = 0.85 + 0.15 * Math.sin(time * 0.011) * Math.sin(time * 0.007);
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260 * flicker);
    glow.addColorStop(0, 'rgba(255,182,61,0.55)');
    glow.addColorStop(0.5, 'rgba(255,182,61,0.18)');
    glow.addColorStop(1, 'rgba(255,182,61,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 280, cy - 280, 560, 560);
  }
  // Brass rings and the glass: concentric Fresnel rings.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, cy, 88, 0, Math.PI * 2);
  ctx.fill();
  const glass = ctx.createRadialGradient(cx - 28, cy - 32, 8, cx, cy, 80);
  if (state.lampLit) {
    glass.addColorStop(0, '#fff3c4');
    glass.addColorStop(0.45, '#ffd76a');
    glass.addColorStop(1, '#c98a1e');
  } else {
    glass.addColorStop(0, '#b9d9e8');
    glass.addColorStop(0.6, '#5f8296');
    glass.addColorStop(1, '#2c4250');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(cx, cy, 80, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = state.lampLit ? 'rgba(255,240,180,0.8)' : 'rgba(180,220,240,0.45)';
  ctx.lineWidth = 2;
  for (const r of [64, 48, 32, 16]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The flame, when the wick has caught.
  if (state.lampLit) {
    const wobble = Math.sin(time * 0.012) * 4;
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.moveTo(cx + wobble, cy - 46);
    ctx.quadraticCurveTo(cx + 16 + wobble, cy - 8, cx + wobble, cy + 6);
    ctx.quadraticCurveTo(cx - 16 + wobble, cy - 8, cx + wobble, cy - 46);
    ctx.fill();
    ctx.fillStyle = '#fff8d0';
    ctx.beginPath();
    ctx.arc(cx + wobble, cy - 12, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // A small crank handle for turning the lens.
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx + 88, cy + 60);
  ctx.lineTo(cx + 112, cy + 84);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.arc(cx + 114, cy + 86, 8, 0, Math.PI * 2);
  ctx.fill();
}

/** The beam itself: a cone of light from the lens to the step's target. */
function drawBeam(ctx, state, time) {
  if (!state.lampLit) return;
  const step = BEAM_STEPS[state.beamStep];
  const cx = 690;
  const cy = 300;
  const angle = Math.atan2(step.ty - cy, step.tx - cx);
  const length = Math.hypot(step.tx - cx, step.ty - cy) + 60;
  const spread = 0.16 + 0.02 * Math.sin(time * 0.003);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, length, 0);
  beam.addColorStop(0, 'rgba(255,205,90,0.55)');
  beam.addColorStop(1, 'rgba(255,205,90,0.05)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(length, -length * spread);
  ctx.lineTo(length, length * spread);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Dust motes drifting in the light.
  ctx.fillStyle = 'rgba(255,240,180,0.7)';
  for (let i = 0; i < 8; i += 1) {
    const along = 0.25 + ((i * 0.11 + time * 0.00002) % 0.7);
    const px = cx + (step.tx - cx) * along + Math.sin(time * 0.002 + i * 2.1) * 14;
    const py = cy + (step.ty - cy) * along + Math.cos(time * 0.0016 + i * 1.3) * 10;
    ctx.beginPath();
    ctx.arc(px, py, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // When the beam rests on the red mark, the mark answers with a ring of light.
  if (step.mark) {
    ctx.strokeStyle = 'rgba(255,205,90,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(RED_MARK.x, RED_MARK.y, RED_MARK.r + 10 + 3 * Math.sin(time * 0.004), 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Mara, the keeper: red shawl, dark hair in a bun, a silhouette that reads at a glance. */
function drawMara(ctx, time) {
  const bob = Math.sin(time * 0.0016) * 3;
  const x = 520;
  const y = 415 + bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, x, 545, 52, 10);
  ctx.fill();
  // Dress and shawl.
  ctx.fillStyle = '#5b6b8c';
  ctx.beginPath();
  ctx.moveTo(x - 30, y + 130);
  ctx.quadraticCurveTo(x - 34, y + 65, x - 18, y + 37);
  ctx.lineTo(x + 18, y + 37);
  ctx.quadraticCurveTo(x + 34, y + 65, x + 30, y + 130);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.shawl;
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 55);
  ctx.quadraticCurveTo(x - 40, y + 85, x - 30, y + 113);
  ctx.lineTo(x - 12, y + 101);
  ctx.quadraticCurveTo(x - 8, y + 75, x - 10, y + 47);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 55);
  ctx.quadraticCurveTo(x + 40, y + 85, x + 30, y + 113);
  ctx.lineTo(x + 12, y + 101);
  ctx.quadraticCurveTo(x + 8, y + 75, x + 10, y + 47);
  ctx.closePath();
  ctx.fill();
  // Head, hair, bun, and the neck that joins head to shawl.
  ctx.fillStyle = PALETTE.skin;
  ctx.fillRect(x - 6, y - 4, 12, 44);
  ctx.beginPath();
  ctx.arc(x, y - 18, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath();
  ctx.arc(x, y - 24, 17, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 38, 8, 0, Math.PI * 2);
  ctx.fill();
  // An arm reaching toward the lamp, as if she has just stepped back from it.
  ctx.strokeStyle = PALETTE.skin;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 38);
  ctx.lineTo(x + 44, y + 22);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'bold 12px ' + FONT_UI;
  ctx.textAlign = 'center';
  ctx.fillText('MARA', x, y - 52);
  ctx.textAlign = 'left';
}

/** Old Tomas by the window: cap, grey beard, heavy coat, cane. */
function drawTomas(ctx, time) {
  const sway = Math.sin(time * 0.0011) * 2;
  const x = 268 + sway;
  const y = 455;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, x, 545, 44, 9);
  ctx.fill();
  // Coat.
  ctx.fillStyle = '#6e5c42';
  ctx.beginPath();
  ctx.moveTo(x - 28, y + 90);
  ctx.quadraticCurveTo(x - 30, y + 30, x - 16, y + 8);
  ctx.lineTo(x + 16, y + 8);
  ctx.quadraticCurveTo(x + 30, y + 30, x + 28, y + 90);
  ctx.closePath();
  ctx.fill();
  // Beard and face.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(x, y - 8, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfc8bd';
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 4);
  ctx.quadraticCurveTo(x, y + 22, x + 13, y - 4);
  ctx.quadraticCurveTo(x, y + 4, x - 13, y - 4);
  ctx.fill();
  // Cap.
  ctx.fillStyle = '#2e3a2a';
  ctx.beginPath();
  ctx.arc(x, y - 16, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 16, y - 18, 32, 5);
  // Cane.
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 20);
  ctx.lineTo(x + 40, y + 88);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 12px ' + FONT_UI;
  ctx.textAlign = 'center';
  ctx.fillText('OLD TOMAS', x, y - 52);
  ctx.textAlign = 'left';
}

/** A pulsing ring and a label chip over a hotspot that looks usable. */
function drawHotspotMarker(ctx, hotspot, time, hovered) {
  const pulse = 1 + 0.12 * Math.sin(time * 0.003 + hotspot.x);
  ctx.save();
  ctx.strokeStyle = hovered ? '#ffe9a8' : 'rgba(242,201,76,0.9)';
  ctx.lineWidth = hovered ? 4 : 2.5;
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y, hotspot.r * 0.32 * pulse + 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = hovered ? '#ffe9a8' : 'rgba(242,201,76,0.9)';
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Label chip above the ring.
  ctx.font = 'bold 13px ' + FONT_UI;
  const width = ctx.measureText(hotspot.label).width + 18;
  const chipX = Math.max(8, Math.min(FIELD.width - width - 8, hotspot.x - width / 2));
  const chipY = hotspot.y - hotspot.r - 34;
  ctx.fillStyle = 'rgba(10,14,28,0.85)';
  roundRect(ctx, chipX, chipY, width, 24, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,201,76,0.7)';
  ctx.lineWidth = 1;
  roundRect(ctx, chipX, chipY, width, 24, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(hotspot.label, chipX + 9, chipY + 17);
}

/** Small vector icons for the inventory objects. */
function drawItemIcon(ctx, item, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (item === ITEM_KEY) {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(16, 0);
    ctx.moveTo(11, 0);
    ctx.lineTo(11, 7);
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 7);
    ctx.stroke();
  } else if (item === ITEM_OIL) {
    ctx.fillStyle = '#7a5636';
    roundRect(ctx, -12, -8, 24, 20, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(12, -4);
    ctx.lineTo(20, -12);
    ctx.lineTo(20, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(-4, -14, 8, 7);
  } else if (item === ITEM_WICK) {
    ctx.strokeStyle = '#e8dcc0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, 10);
    ctx.quadraticCurveTo(0, -12, 12, 8);
    ctx.stroke();
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.arc(12, 4, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === ITEM_MATCHES) {
    ctx.fillStyle = '#8a4034';
    roundRect(ctx, -12, -10, 24, 20, 3);
    ctx.fill();
    ctx.strokeStyle = '#e8dcc0';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 7 - 2, -14);
      ctx.lineTo(i * 7 + 2, -6);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.redMark;
    ctx.beginPath();
    ctx.arc(-9, -15, 3, 0, Math.PI * 2);
    ctx.arc(-2, -15, 3, 0, Math.PI * 2);
    ctx.arc(5, -15, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The top bar: title, objective, puzzles solved and clicks. */
function drawHud(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, FIELD.width, 48);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'bold 17px ' + FONT;
  ctx.fillText('Lamplight at Gull Rock', 16, 31);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + FONT_UI;
  const objective = state.won ? 'The light is back — dawn breaks over Gull Rock.' : OBJECTIVE_START;
  ctx.fillText(objective, 300, 30);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 14px ' + FONT_UI;
  ctx.textAlign = 'right';
  ctx.fillText(`Puzzles ${puzzlesSolved(state)}/3   ·   Clicks ${state.clicks}`, FIELD.width - 16, 31);
  ctx.textAlign = 'left';
}

/** The dialogue box along the bottom, with the speaker's name. */
function drawDialogue(ctx, state) {
  const x = 24;
  const y = 566;
  const w = 1000;
  const h = 78;
  ctx.fillStyle = 'rgba(12,16,32,0.92)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  if (state.dialogue.speaker) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = 'bold 13px ' + FONT_UI;
    ctx.fillText(state.dialogue.speaker.toUpperCase(), x + 16, y + 22);
  }
  ctx.fillStyle = PALETTE.text;
  ctx.font = '16px ' + FONT;
  const lines = wrapText(ctx, state.dialogue.text, w - 32);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, x + 16, y + 46 + i * 20));
}

/** The inventory strip: three slots, two objects in hand at the start. */
function drawInventory(ctx, state) {
  const x = 1040;
  const y = 566;
  ctx.fillStyle = 'rgba(12,16,32,0.92)';
  roundRect(ctx, x, y, 216, 78, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, 216, 78, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 11px ' + FONT_UI;
  ctx.fillText('SATCHEL', x + 12, y + 18);
  state.inventory.forEach((item, index) => {
    const slot = INVENTORY_SLOTS[index];
    if (!slot) return;
    ctx.fillStyle = state.selected === item ? 'rgba(242,201,76,0.25)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, slot.x - 30, slot.y - 30, 60, 60, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === item ? PALETTE.brassBright : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = state.selected === item ? 2.5 : 1.5;
    roundRect(ctx, slot.x - 30, slot.y - 30, 60, 60, 8);
    ctx.stroke();
    drawItemIcon(ctx, item, slot.x, slot.y - 4);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '10px ' + FONT_UI;
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_NAMES[item], slot.x, slot.y + 26);
    ctx.textAlign = 'left';
  });
  for (let index = state.inventory.length; index < INVENTORY_SLOTS.length; index += 1) {
    const slot = INVENTORY_SLOTS[index];
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    roundRect(ctx, slot.x - 30, slot.y - 30, 60, 60, 8);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** The win banner over the finished scene. */
function drawWinOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(6,9,19,0.55)';
  ctx.fillRect(0, 48, FIELD.width, 512);
  const summary = winSummary(state);
  const w = 760;
  const h = 250;
  const x = (FIELD.width - w) / 2;
  const y = 180;
  ctx.fillStyle = 'rgba(12,16,32,0.97)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'bold 34px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(summary.title, FIELD.width / 2, y + 58);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '16px ' + FONT;
  const lines = wrapText(ctx, summary.line, w - 80);
  lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, y + 96 + i * 22));
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px ' + FONT_UI;
  ctx.fillText(
    `${summary.puzzles}/3 puzzles  ·  ${summary.clicks} clicks  ·  ${summary.seconds}s  ·  Best: fewest clicks wins the harbour master's praise`,
    FIELD.width / 2,
    y + 96 + lines.length * 22 + 14,
  );
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + FONT_UI;
  ctx.fillText('Press R to play again', FIELD.width / 2, y + h - 18);
  ctx.textAlign = 'left';
}

/** One frame of the whole game. */
export function render(ctx, state, view, time) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawRoom(ctx);
  drawWindow(ctx, time);
  drawWallChart(ctx);
  drawRedMark(ctx, time, state.lampLit);
  drawTomas(ctx, time);
  drawMara(ctx, time);
  drawDesk(ctx, state, time);
  drawLens(ctx, state, time);
  drawBeam(ctx, state, time);
  // The three usable hotspots always wear their labels; Tomas and the window answer on hover.
  for (const id of ['lens', 'logbook', 'drawer']) {
    drawHotspotMarker(ctx, HOTSPOTS[id], time, view.hover === id);
  }
  if (view.hover === 'tomas') drawHotspotMarker(ctx, HOTSPOTS.tomas, time, true);
  if (view.hover === 'window') drawHotspotMarker(ctx, HOTSPOTS.window, time, true);
  // The cursor's answer, drawn as a small tag beside the pointer.
  if (view.cursorLabel && view.mouse.x >= 0) {
    ctx.font = 'bold 12px ' + FONT_UI;
    const width = ctx.measureText(view.cursorLabel).width + 16;
    ctx.fillStyle = 'rgba(10,14,28,0.9)';
    roundRect(ctx, view.mouse.x + 14, view.mouse.y + 12, width, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(view.cursorLabel, view.mouse.x + 22, view.mouse.y + 27);
  }
  drawHud(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  if (state.won) drawWinOverlay(ctx, state);
}
