// Lamplight at Gull Rock — the game state and every rule that changes it.
// Puzzles solve from the story, in order: oil, then wick, then match, then the beam.
// Old Tomas remembers what the player has already done and answers differently.

import { BEAM_STEPS } from './config.js';
import {
  EXAMINE, INTRO_LINE, LENS_LINES, USE_LINES, WIN_LINE, WIN_TITLE,
} from './story.js';

export const ITEM_KEY = 'key';
export const ITEM_OIL = 'oil';
export const ITEM_WICK = 'wick';
export const ITEM_MATCHES = 'matches';

export const ITEM_NAMES = {
  [ITEM_KEY]: 'Brass Key',
  [ITEM_OIL]: 'Oil Can',
  [ITEM_WICK]: 'Fresh Wick',
  [ITEM_MATCHES]: 'Matches',
};

/** A fresh game: Mara alone at midnight, lamp dark, two objects in hand. */
export function createState() {
  return {
    inventory: [ITEM_KEY, ITEM_OIL],
    selected: null,
    logbookRead: false,
    lampOiled: false,
    drawerOpen: false,
    wickInLamp: false,
    lampLit: false,
    beamStep: 0,
    won: false,
    clicks: 0,
    startedAt: Date.now(),
    wonAt: null,
    dialogue: { speaker: 'Mara, the keeper', text: INTRO_LINE },
    message: '',
    tomasMet: false,
    logbookHintGiven: false,
  };
}

/** How many of the three story puzzles are solved. */
export function puzzlesSolved(state) {
  let solved = 0;
  if (state.drawerOpen) solved += 1;
  if (state.lampLit) solved += 1;
  if (state.won) solved += 1;
  return solved;
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

function takeItem(state, item) {
  state.inventory = state.inventory.filter((held) => held !== item);
  if (state.selected === item) state.selected = null;
}

function giveItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

/** What Mara says when a hotspot is examined with no item in hand. */
export function examineHotspot(state, id) {
  if (id === 'lens') {
    if (state.won) say(state, '', EXAMINE.lensWon);
    else if (state.lampLit) say(state, '', EXAMINE.lensLit);
    else if (state.wickInLamp) say(state, '', EXAMINE.lensWicked);
    else if (state.lampOiled) say(state, '', EXAMINE.lensOiled);
    else say(state, '', EXAMINE.lensDark);
  } else if (id === 'logbook') {
    const wasRead = state.logbookRead;
    state.logbookRead = true;
    say(state, '', wasRead ? EXAMINE.logbookRead : EXAMINE.logbookUnread);
  } else if (id === 'drawer') {
    if (state.drawerOpen) say(state, '', hasItem(state, ITEM_WICK) || hasItem(state, ITEM_MATCHES) ? EXAMINE.drawerOpen : EXAMINE.drawerEmpty);
    else say(state, '', EXAMINE.drawerLocked);
  } else if (id === 'tomas') {
    state.tomasMet = true;
    if (state.won) say(state, 'Old Tomas', EXAMINE.tomasAfterWin);
    else if (state.lampLit) say(state, 'Old Tomas', EXAMINE.tomasAfterLit);
    else if (state.logbookRead) say(state, 'Old Tomas', EXAMINE.tomasAfterRead);
    else say(state, 'Old Tomas', EXAMINE.tomasBefore);
  } else if (id === 'window') {
    if (state.won) say(state, '', EXAMINE.windowWon);
    else if (state.lampLit) say(state, '', EXAMINE.windowLit);
    else say(state, '', EXAMINE.windowDark);
  }
}

/**
 * Use the selected inventory item on a hotspot.
 * Returns true when the action advanced the story.
 */
export function useItemOn(state, item, id) {
  if (id === 'lens') return useItemOnLens(state, item);
  if (id === 'drawer') return useItemOnDrawer(state, item);
  if (item === ITEM_OIL) say(state, '', USE_LINES.oilWrong);
  else if (item === ITEM_KEY) say(state, '', USE_LINES.keyWrong);
  else if (item === ITEM_WICK) say(state, '', USE_LINES.wickWrong);
  else say(state, '', USE_LINES.matchWrong);
  return false;
}

function useItemOnLens(state, item) {
  if (item === ITEM_OIL) {
    if (state.lampOiled) { say(state, '', USE_LINES.alreadyDone); return false; }
    state.lampOiled = true;
    takeItem(state, ITEM_OIL);
    say(state, '', USE_LINES.oilOnLens);
    return true;
  }
  if (item === ITEM_WICK) {
    if (state.wickInLamp) { say(state, '', USE_LINES.alreadyDone); return false; }
    if (!state.lampOiled) { say(state, '', USE_LINES.wickTooEarly); return false; }
    state.wickInLamp = true;
    takeItem(state, ITEM_WICK);
    say(state, '', USE_LINES.wickOnLens);
    return true;
  }
  if (item === ITEM_MATCHES) {
    if (state.lampLit) { say(state, '', USE_LINES.alreadyDone); return false; }
    if (!state.lampOiled) { say(state, '', USE_LINES.matchTooEarly); return false; }
    if (!state.wickInLamp) { say(state, '', USE_LINES.needWickFirst); return false; }
    state.lampLit = true;
    say(state, '', USE_LINES.matchOnLens);
    return true;
  }
  if (item === ITEM_KEY) { say(state, '', USE_LINES.keyWrong); return false; }
  return false;
}

function useItemOnDrawer(state, item) {
  if (item !== ITEM_KEY) {
    say(state, '', item === ITEM_OIL ? USE_LINES.oilWrong : USE_LINES.keyWrong);
    return false;
  }
  if (state.drawerOpen) { say(state, '', USE_LINES.alreadyDone); return false; }
  state.drawerOpen = true;
  takeItem(state, ITEM_KEY);
  giveItem(state, ITEM_WICK);
  giveItem(state, ITEM_MATCHES);
  say(state, '', USE_LINES.keyOnDrawer);
  return true;
}

/**
 * Turn the lens one step. Only a lit lamp turns; landing on the red mark wins.
 * Returns 'won' | 'turned' | 'unlit'.
 */
export function turnLens(state) {
  if (!state.lampLit) {
    say(state, '', LENS_LINES.unlit);
    return 'unlit';
  }
  if (state.won) return 'won';
  state.beamStep = (state.beamStep + 1) % BEAM_STEPS.length;
  const step = BEAM_STEPS[state.beamStep];
  if (step.mark) {
    state.won = true;
    state.wonAt = Date.now();
    say(state, '', LENS_LINES.turnedToMark);
    return 'won';
  }
  say(state, '', state.beamStep === 1 ? LENS_LINES.turnedToSea : LENS_LINES.turnedToChart);
  return 'turned';
}

/** The win banner's title and line, plus the run's own numbers. */
export function winSummary(state) {
  const seconds = Math.max(1, Math.round(((state.wonAt ?? Date.now()) - state.startedAt) / 1000));
  return {
    title: WIN_TITLE,
    line: WIN_LINE,
    clicks: state.clicks,
    seconds,
    puzzles: puzzlesSolved(state),
  };
}
