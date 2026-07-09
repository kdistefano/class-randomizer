/**
 * state.js
 * Owns the single application state object.
 * No DOM access. No business logic beyond get/set/update/reset.
 */

import { CLASSES, DEFAULT_WEIGHT } from "./constants.js";

/**
 * Builds the default state object.
 * @returns {object} fresh default state
 */
function createDefaultState() {
  const enabledClasses = {};
  const weights = {};
  CLASSES.forEach((cls) => {
    enabledClasses[cls] = true;
    weights[cls] = DEFAULT_WEIGHT;
  });

  return {
    enabledClasses,
    weights,
    // Per-slot candidate restrictions. An empty array means "fully open" —
    // draw from the normal enabled/full pool as before. One entry locks
    // that slot to an exact class. Multiple entries restrict the slot to
    // a shortlist the randomizer draws from.
    slotPools: {
      primary: [],
      secondaryOne: [],
      secondaryTwo: [],
    },
    history: [],
    favorites: [],
    currentBuild: null,
    settings: {
      animationSpeed: 1000,
      theme: "dark",
    },
  };
}

let state = createDefaultState();

/**
 * Returns the current state object.
 * Callers should treat this as read-only.
 * @returns {object} current state
 */
export function getState() {
  return state;
}

/**
 * Replaces the entire state object.
 * @param {object} newState - full replacement state
 */
export function setState(newState) {
  state = newState;
}

/**
 * Shallow-merges a partial update into the current state.
 * @param {object} partial - keys to merge into state
 */
export function updateState(partial) {
  state = { ...state, ...partial };
}

/**
 * Resets state back to defaults.
 * @returns {object} the new default state
 */
export function resetState() {
  state = createDefaultState();
  return state;
}
