// Lamplight at Gull Rock — staged scenes for the maker's screenshots (?shot=...).
// Each one sets a real game state, so the frame is what a short game really looks
// like: the same seed always gives the same frame.

import { ITEM_MATCHES, ITEM_WICK } from './state.js';

/**
 * Stage the named shot on a fresh state and return the screen to show.
 * cover: midnight, lamp dark, Mara's opening line, two objects in the satchel.
 * puzzle: the drawer open, the lamp oiled, wick and matches in hand, Tomas hinting.
 * beam: the lamp lit, beam sweeping the sea, Tomas cheering the light.
 * win: the beam steady on the red mark, the win banner up.
 */
export function stageShot(name, state) {
  if (name === 'puzzle') {
    state.logbookRead = true;
    state.drawerOpen = true;
    state.lampOiled = true;
    state.inventory = [ITEM_WICK, ITEM_MATCHES];
    state.selected = ITEM_WICK;
    state.dialogue = {
      speaker: 'Old Tomas',
      text: 'The wick is in your hand now, girl. Oil is in the lamp — thread it, strike a match, and turn the lens to the red mark.',
    };
    state.tomasMet = true;
    return;
  }
  if (name === 'beam') {
    state.logbookRead = true;
    state.drawerOpen = true;
    state.lampOiled = true;
    state.wickInLamp = true;
    state.lampLit = true;
    state.beamStep = 1;
    state.inventory = [ITEM_MATCHES];
    state.dialogue = {
      speaker: 'Mara, the keeper',
      text: 'The lamp burns! Now turn the lens — the beam must fall on the red mark of the chart.',
    };
    return;
  }
  if (name === 'win') {
    state.logbookRead = true;
    state.drawerOpen = true;
    state.lampOiled = true;
    state.wickInLamp = true;
    state.lampLit = true;
    state.beamStep = 2;
    state.won = true;
    state.clicks = 14;
    state.startedAt = Date.now() - 118000;
    state.wonAt = Date.now();
    state.inventory = [];
    state.dialogue = {
      speaker: 'Mara, the keeper',
      text: 'The beam settles on the red mark. Steady. True. The light is back.',
    };
    return;
  }
  // cover (and anything unknown): the opening frame.
}
