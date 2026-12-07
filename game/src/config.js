// Lamplight at Gull Rock — every tuning number, colour and hotspot in one place.
// The scene is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds. */
export const STEP = 1 / 60;

/** Where the best (fewest-clicks) win is kept between visits, this browser only. */
export const BEST_KEY = 'lamplight-gull-rock.best-clicks';

/** The three beam targets of the lens, left to right across the room. */
export const BEAM_STEPS = [
  { name: 'the wall chart', tx: 150, ty: 180, mark: false },
  { name: 'the open sea', tx: 268, ty: 300, mark: false },
  { name: 'the red mark', tx: 455, ty: 165, mark: true },
];

/** Where the red alignment mark is painted on the wall. */
export const RED_MARK = { x: 455, y: 165, r: 26 };

/** Hotspots the player can click, with their label and hit circle. */
export const HOTSPOTS = {
  lens: { id: 'lens', label: 'The Lamp Lens', x: 690, y: 300, r: 96 },
  logbook: { id: 'logbook', label: 'The Logbook', x: 1025, y: 440, r: 55 },
  drawer: { id: 'drawer', label: 'The Locked Drawer', x: 1160, y: 508, r: 52 },
  tomas: { id: 'tomas', label: 'Old Tomas', x: 268, y: 490, r: 60 },
  window: { id: 'window', label: 'The Night Sea', x: 268, y: 210, r: 110 },
};

/** Inventory slots, drawn left to right along the bottom strip. */
export const INVENTORY_SLOTS = [
  { x: 1080, y: 605 },
  { x: 1150, y: 605 },
  { x: 1220, y: 605 },
];

export const PALETTE = {
  night: '#0b1026',
  nightDeep: '#060913',
  sea: '#12233d',
  moon: '#f4e8c8',
  stone: '#3a3f52',
  stoneDark: '#2b2f40',
  stoneLight: '#4d5470',
  wood: '#5a3d24',
  woodDark: '#3f2a17',
  woodLight: '#7a5636',
  brass: '#c9973f',
  brassBright: '#f2c94c',
  brassDark: '#8a6420',
  glass: '#9fd8e8',
  lampGlow: '#ffb63d',
  beam: 'rgba(255, 196, 80, 0.30)',
  shawl: '#b03a2e',
  shawlDark: '#7e271e',
  skin: '#e8b98a',
  hair: '#2e2118',
  paper: '#f0e3c0',
  paperDark: '#d9c69a',
  ink: '#2c2417',
  redMark: '#d63b2f',
  panel: '#171c2e',
  panelEdge: '#2e3550',
  text: '#f2ead8',
  muted: '#9aa3bd',
  gold: '#f2c94c',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
