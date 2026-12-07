// Lamplight at Gull Rock — boot, the frame loop, and the click rules that tie
// input to story: select an object, use it on a hotspot, or examine the room.
// A ?shot=cover|puzzle|beam|win query stages a screenshot scene instead of a fresh game.

import { FIELD, HOTSPOTS } from './config.js';
import {
  attachInput, cursorFor,
} from './input.js';
import { render } from './render.js';
import { playClick, playIgnite, playSuccess, playWin } from './audio.js';
import { stageShot } from './shots.js';
import {
  createState, examineHotspot, hasItem, turnLens, useItemOn,
} from './state.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const fixedTime = shotName ? 4200 : null;

let state = createState();
if (shotName) stageShot(shotName, state);

const view = {
  mouse: { x: -1, y: -1 },
  hover: null,
  cursorLabel: '',
};

function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

function announce() {
  const line = state.dialogue.speaker
    ? `${state.dialogue.speaker}: ${state.dialogue.text}`
    : state.dialogue.text;
  status.textContent = line;
}

function refreshCursor() {
  const hovered = view.hover ? HOTSPOTS[view.hover] : null;
  view.cursorLabel = cursorFor(hovered, state.selected);
  // The label tag is drawn beside the pointer; the browser cursor stays a hand over hotspots.
  canvas.style.cursor = view.hover || state.selected ? 'pointer' : 'default';
}

attachInput(canvas, {
  onHover(point, hotspot) {
    view.mouse = point;
    view.hover = hotspot ? hotspot.id : null;
    refreshCursor();
  },
  onEmpty() {
    state.selected = null;
    refreshCursor();
  },
  onDeselect() {
    state.selected = null;
    refreshCursor();
  },
  onRestart() {
    state = createState();
    announce();
  },
  onLens() {
    if (state.won) return;
    state.clicks += 1;
    const result = turnLens(state);
    if (result === 'won') playWin();
    else if (result === 'turned') playSuccess();
    else playClick();
    announce();
  },
  onInventory(index) {
    const item = state.inventory[index];
    if (!item) return;
    state.selected = state.selected === item ? null : item;
    playClick();
    refreshCursor();
  },
  onHotspot(id) {
    state.clicks += 1;
    if (id === 'lens' && state.lampLit && !state.selected) {
      const result = turnLens(state);
      if (result === 'won') playWin();
      else if (result === 'turned') playSuccess();
      else playClick();
      announce();
      return;
    }
    if (state.selected && hasItem(state, state.selected)) {
      const advanced = useItemOn(state, state.selected, id);
      if (advanced && id === 'lens' && state.lampLit) playIgnite();
      else if (advanced) playSuccess();
      else playClick();
      announce();
      return;
    }
    examineHotspot(state, id);
    playClick();
    announce();
  },
});

function frame(time) {
  const now = fixedTime ?? time;
  render(ctx, state, view, now);
  requestAnimationFrame(frame);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);
announce();
requestAnimationFrame(frame);
