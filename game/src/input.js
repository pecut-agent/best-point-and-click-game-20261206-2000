// Lamplight at Gull Rock — mouse, touch and keyboard input: hover picking, the cursor
// that answers back, and click dispatch. Knows nothing about the story rules.

import { FIELD, HOTSPOTS, INVENTORY_SLOTS } from './config.js';
import { ITEM_NAMES } from './state.js';

/** Convert a pointer event on the canvas to logical field coordinates. */
export function toFieldCoordinates(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = FIELD.width / rect.width;
  const scaleY = FIELD.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function distance(x1, y1, x2, y2) {
  return Math.hypot(x1 - x2, y1 - y2);
}

/** The hotspot under the pointer, or null. Window sits behind Tomas, so Tomas wins ties. */
export function hotspotAt(x, y) {
  let best = null;
  for (const hotspot of Object.values(HOTSPOTS)) {
    if (distance(x, y, hotspot.x, hotspot.y) <= hotspot.r && (best === null || hotspot.r < best.r)) {
      best = hotspot;
    }
  }
  return best;
}

/** The inventory slot under the pointer, or null. */
export function inventorySlotAt(x, y) {
  for (let index = 0; index < INVENTORY_SLOTS.length; index += 1) {
    const slot = INVENTORY_SLOTS[index];
    if (Math.abs(x - slot.x) <= 32 && Math.abs(y - slot.y) <= 32) return index;
  }
  return null;
}

/** The cursor the game shows: an item in hand, a hotspot's hand, or the plain arrow. */
export function cursorFor(hoverHotspot, selectedItem) {
  if (selectedItem) return `grabbing ${ITEM_NAMES[selectedItem]}`;
  if (hoverHotspot) return `use ${hoverHotspot.label}`;
  return 'look around';
}

/**
 * Wire the canvas and keyboard to the handlers the main loop provides.
 * Handlers: onHover(point), onHotspot(id), onInventory(index), onRestart(), onLens().
 * Returns a detach function.
 */
export function attachInput(canvas, handlers) {
  const mouse = { x: -1, y: -1, hotspot: null };

  function updateHover(event) {
    const point = toFieldCoordinates(canvas, event);
    mouse.x = point.x;
    mouse.y = point.y;
    mouse.hotspot = hotspotAt(point.x, point.y);
    handlers.onHover(point, mouse.hotspot);
  }

  function onClick(event) {
    const point = toFieldCoordinates(canvas, event);
    const slot = inventorySlotAt(point.x, point.y);
    if (slot !== null) {
      handlers.onInventory(slot);
      return;
    }
    const hotspot = hotspotAt(point.x, point.y);
    if (hotspot) {
      handlers.onHotspot(hotspot.id);
      return;
    }
    handlers.onEmpty(point);
  }

  function onKey(event) {
    if (event.key === 'r' || event.key === 'R') handlers.onRestart();
    else if (event.key === 'Escape') handlers.onDeselect();
    else if (event.key === '1') handlers.onInventory(0);
    else if (event.key === '2') handlers.onInventory(1);
    else if (event.key === '3') handlers.onInventory(2);
    else if (event.key === 'l' || event.key === 'L') handlers.onLens();
  }

  canvas.addEventListener('pointermove', updateHover);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);
  return () => {
    canvas.removeEventListener('pointermove', updateHover);
    canvas.removeEventListener('click', onClick);
    window.removeEventListener('keydown', onKey);
  };
}
