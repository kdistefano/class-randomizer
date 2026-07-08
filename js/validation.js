/**
 * validation.js
 * Validates application state/settings. No DOM access.
 * All functions return { valid: boolean, errors: string[] }.
 */

import { CLASSES, MIN_ENABLED, MAX_ENABLED } from "./constants.js";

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
 * Validates the Locked Secondary selection does not conflict with rules.
 * @param {object} state - application state
 * @returns {{valid:boolean, errors:string[]}}
 */
export function validateLockedSecondary(state) {
  const errors = [];
  if (state.lockedSecondary && !CLASSES.includes(state.lockedSecondary)) {
    errors.push("Locked Secondary is not a recognized class.");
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
    validateLockedSecondary(state),
  ];

  const errors = results.flatMap((r) => r.errors);
  return { valid: errors.length === 0, errors };
}
