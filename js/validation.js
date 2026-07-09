/**
 * validation.js
 * Validates application state/settings. No DOM access.
 * All functions return { valid: boolean, errors: string[] }.
 */

import { CLASSES, MIN_ENABLED, MAX_ENABLED, SLOTS, SLOT_LABELS } from "./constants.js";

/**
 * Validates that at least one class is enabled and the count is in range.
 * @param {object} state - application state
 * @returns {{valid:boolean, errors:string[]}}
 */
export function validatePrimary(state) {
  const errors = [];
  const enabledCount = CLASSES.filter((cls) => state.enabledClasses[cls]).length;

  if (enabledCount < MIN_ENABLED) {
    errors.push("At least one class must be enabled to generate a Primary.");
  }
  if (enabledCount > MAX_ENABLED) {
    errors.push(`No more than ${MAX_ENABLED} classes may be enabled.`);
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validates that all weights fall within the legal 1/2/3/5 range.
 * @param {object} state - application state
 * @returns {{valid:boolean, errors:string[]}}
 */
export function validateWeights(state) {
  const errors = [];
  const legalWeights = [1, 2, 3, 5];

  CLASSES.forEach((cls) => {
    const w = state.weights[cls];
    if (state.enabledClasses[cls] && !legalWeights.includes(w)) {
      errors.push(`${cls} has an invalid weight.`);
    }
  });

  return { valid: errors.length === 0, errors };
}

/**
 * Validates each slot's candidate pool and flags configurations that can
 * never be satisfied — most commonly two slots both locked to the same
 * single class.
 * @param {object} state - application state
 * @returns {{valid:boolean, errors:string[]}}
 */
export function validateSlotPools(state) {
  const errors = [];
  const pools = state.slotPools || {};

  SLOTS.forEach((slot) => {
    const pool = pools[slot] || [];
    const unknown = pool.filter((cls) => !CLASSES.includes(cls));
    if (unknown.length > 0) {
      errors.push(`${SLOT_LABELS[slot]} has an unrecognized class selected.`);
    }
  });

  // A guaranteed conflict: two different slots are each locked to the
  // same single class.
  const lockedSlots = SLOTS.filter((slot) => (pools[slot] || []).length === 1);
  for (let i = 0; i < lockedSlots.length; i++) {
    for (let j = i + 1; j < lockedSlots.length; j++) {
      const a = lockedSlots[i];
      const b = lockedSlots[j];
      if (pools[a][0] === pools[b][0]) {
        errors.push(
          `${SLOT_LABELS[a]} and ${SLOT_LABELS[b]} are both locked to ${pools[a][0]} — only one slot can hold a given class.`
        );
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Runs all validation checks against the current state.
 * @param {object} state - application state
 * @returns {{valid:boolean, errors:string[]}}
 */
export function validateSettings(state) {
  const results = [
    validatePrimary(state),
    validateWeights(state),
    validateSlotPools(state),
  ];

  const errors = results.flatMap((r) => r.errors);
  return { valid: errors.length === 0, errors };
}
