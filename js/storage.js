/**
 * storage.js
 * Wrapper around localStorage. Handles versioning and corrupted data safely.
 * No DOM access.
 */

import { STORAGE_KEY, STORAGE_VERSION } from "./constants.js";

/**
 * Persists the given state to localStorage under the versioned envelope.
 * @param {object} state - application state to persist
 * @returns {boolean} true if the save succeeded
 */
export function save(state) {
  try {
    const envelope = { version: STORAGE_VERSION, state };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
    return true;
  } catch (err) {
    console.debug("storage.save failed", err);
    return false;
  }
}

/**
 * Migrates a stored state envelope from an older schema version to the
 * current one. Returns null if the data can't be safely migrated.
 * @param {{version:number, state:object}} envelope - stored envelope
 * @returns {object|null} migrated state, or null
 */
function migrate(envelope) {
  if (envelope.version === STORAGE_VERSION) return envelope.state;

  if (envelope.version === 1) {
    const oldState = envelope.state;
    const lockedSecondary = oldState.lockedSecondary;
    return {
      ...oldState,
      slotPools: {
        primary: [],
        secondaryOne: lockedSecondary ? [lockedSecondary] : [],
        secondaryTwo: [],
      },
    };
  }

  return null;
}

/**
 * Loads and parses state from localStorage.
 * Returns null if nothing is stored or the data is corrupted/unversioned.
 * @returns {object|null} the stored state, or null
 */
export function load() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const envelope = JSON.parse(raw);
    if (!envelope || typeof envelope !== "object") return null;
    if (!envelope.state || typeof envelope.state !== "object") return null;
    if (typeof envelope.version !== "number") return null;

    return migrate(envelope);
  } catch (err) {
    console.debug("storage.load failed, treating as corrupted", err);
    return null;
  }
}

/**
 * Clears all persisted data.
 * @returns {boolean} true if the clear succeeded
 */
export function clear() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (err) {
    console.debug("storage.clear failed", err);
    return false;
  }
}

/**
 * Serializes state to a JSON string suitable for file export.
 * @param {object} state - application state to export
 * @returns {string} JSON string
 */
export function exportState(state) {
  return JSON.stringify({ version: STORAGE_VERSION, state }, null, 2);
}

/**
 * Parses a previously exported JSON string back into a state object.
 * @param {string} json - JSON string produced by exportState
 * @returns {object|null} parsed state, or null if invalid
 */
export function importState(json) {
  try {
    const envelope = JSON.parse(json);
    if (!envelope || typeof envelope.state !== "object") return null;
    return envelope.state;
  } catch (err) {
    console.debug("storage.importState failed", err);
    return null;
  }
}
