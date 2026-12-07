// Lamplight at Gull Rock — every line of story: dialogue, examines, puzzle feedback
// and the lines Old Tomas remembers. Nothing here is copied from another game.

export const SPEAKER_MARA = 'Mara, the keeper';
export const SPEAKER_TOMAS = 'Old Tomas';
export const SPEAKER_NARRATOR = '';

export const INTRO_LINE =
  'The lamp went dark at midnight. If the ships cannot see us, they will hit the rocks.';

export const OBJECTIVE_START =
  'Relight the lamp before dawn: oil it, find the wick, strike a match, aim the beam at the red mark.';

export const EXAMINE = {
  lensDark: 'The great lens, cold and dark. It needs oil, a fresh wick, and a lit match — in that order.',
  lensOiled: 'The lens drinks the oil. It still needs a fresh wick before it will burn.',
  lensWicked: 'Wick set. One struck match and the lamp will wake.',
  lensLit: 'The lamp burns! Now turn the lens — the beam must fall on the red mark of the chart.',
  lensWon: 'The beam holds on the red mark, steady as a heartbeat. The light is back.',
  logbookUnread:
    'The logbook, open at today. Your father wrote: "Oil first. Wick second. Match last. And turn the lens to the red mark — the sea only trusts a steady light."',
  logbookRead: 'The logbook again: oil first, wick second, match last, lens to the red mark.',
  drawerLocked: 'The drawer is locked. Your father kept the spare wicks in it — and the key hangs by the door.',
  drawerOpen: 'The drawer stands open. Inside: a fresh wick and a box of matches.',
  drawerEmpty: 'Empty now, save for dust and the smell of lamp oil.',
  tomasBefore:
    'Tomas shuffles in from the cold. "Your father kept the wick in the locked drawer, girl. The key hangs by the door — it always has."',
  tomasAfterRead:
    'Tomas nods at the logbook. "Your father wrote it plain. Oil, wick, match, red mark. He would be proud of you for reading it."',
  tomasAfterLit:
    'Tomas shields his eyes from the beam. "There she is! The light is back — the ships will see us tonight, girl. You did it."',
  tomasAfterWin:
    'Tomas laughs, a sound like a rusty hinge. "Steady on the red mark! I told the harbour master your father taught you well."',
  windowDark: 'Black water, black sky. Somewhere out there a ship is steering by a light that is not burning.',
  windowLit: 'The beam sweeps the water now, and the waves catch it like scattered coins.',
  windowWon: 'Far out, a ship’s lantern answers — two blinks, then steady. They saw the light.',
};

export const USE_LINES = {
  oilOnLens: 'You pour the oil in slow. The lamp drinks it, and the smell of the sea gives way to lamp oil.',
  oilWrong: 'Oil will not open a drawer, and it will not light a cold wick. The lamp is where the oil belongs.',
  keyOnDrawer: 'The key turns with a click your father would recognise. Inside: a fresh wick and a box of matches.',
  keyWrong: 'The key fits only the drawer. Your father was a man of one key and one lock.',
  wickOnLens: 'You thread the fresh wick through the burner and trim it straight. It waits for a match.',
  wickWrong: 'A wick belongs in the lamp, nowhere else. First the oil — a dry wick burns to nothing.',
  wickTooEarly: 'The lamp is dry as bone. Oil first, or the wick will flare and die.',
  matchOnLens: 'The match flares — and the wick catches! Light climbs the lens and spills gold across the room.',
  matchWrong: 'A struck match is precious. Save it for the lamp, once the wick is in.',
  matchTooEarly: 'Nothing to catch yet. The lamp needs its wick first — and the oil before that.',
  needOilFirst: 'The lamp is dry. Pour the oil first.',
  needWickFirst: 'No wick, no flame. The spare wick is in the locked drawer.',
  needMatchFirst: 'The wick waits, unlit. Strike a match on the lamp.',
  alreadyDone: 'That is done already. The lamp remembers, and so do I.',
};

export const LENS_LINES = {
  turnedToChart: 'The lens turns — the beam falls on the wall chart, short of the red mark.',
  turnedToSea: 'The lens turns — the beam sweeps out over the open sea.',
  turnedToMark: 'The lens turns — and the beam settles on the red mark. Steady. True.',
  unlit: 'The lens will not turn while the lamp is dark. Light it first.',
};

export const WIN_TITLE = 'THE LIGHT IS BACK';
export const WIN_LINE =
  'Dawn breaks over Gull Rock. The ships pass safe, the harbour master writes your name in his book, and the lamp burns on — steady on the red mark.';

export const HINT_LINES = [
  'Read the logbook — your father wrote the order down.',
  'The drawer is locked. The key hangs by the door.',
  'Oil first, then the wick, then the match.',
  'Turn the lens until the beam rests on the red mark.',
];
