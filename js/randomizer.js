/**
 * randomizer.js
 * Contains only randomization logic. No DOM access, no state mutation.
 */

import { SLOTS, SLOT_LABELS } from "./constants.js";

/**
 * Picks a random element from an array with uniform probability.
 * @param {Array} arr - source array
 * @returns {*} a random element, or undefined if arr is empty
 */
export function randomChoice(arr) {
  if (arr.length === 0) return undefined;
  const index = Math.floor(Math.random() * arr.length);
  return arr[index];
}

/**
 * Performs weighted random selection using cumulative-weight walking.
 * Complexity: O(n)
 * @param {Array<{name:string, weight:number}>} weightedClasses - candidates
 * @returns {string|undefined} the selected class name
 */
export function weightedChoice(weightedClasses) {
  if (weightedClasses.length === 0) return undefined;

  const totalWeight = weightedClasses.reduce((sum, c) => sum + c.weight, 0);
  if (totalWeight <= 0) return undefined;

  const roll = Math.random() * totalWeight;
  let cumulative = 0;

  for (const candidate of weightedClasses) {
    cumulative += candidate.weight;
    if (roll < cumulative) {
      return candidate.name;
    }
  }

  // Floating point fallback: return the last candidate.
  return weightedClasses[weightedClasses.length - 1].name;
}

/**
 * Computes the effective candidate pool for a slot before deduplication
 * against other slots.
 * - If the slot has an explicit pool (locked class or shortlist), that
 *   pool is used as-is (this can include disabled classes, matching the
 *   PRD rule that disabled classes remain eligible for Secondary slots).
 * - Otherwise Primary draws from enabled classes only; Secondary slots
 *   draw from the full roster.
 * @param {string} slot - one of SLOTS
 * @param {object} state - application state
 * @param {Array<string>} allClasses - full 16-class roster
 * @returns {Array<string>} candidate classes for this slot
 */
export function effectivePool(slot, state, allClasses) {
  const explicit = state.slotPools && state.slotPools[slot];
  if (explicit && explicit.length > 0) {
    return explicit.filter((cls) => allClasses.includes(cls));
  }
  if (slot === "primary") {
    return allClasses.filter((cls) => state.enabledClasses[cls]);
  }
  return allClasses;
}

/**
 * Generates a full build across all three slots, honoring each slot's
 * candidate pool (open / locked / shortlist) and guaranteeing no class is
 * used twice. Resolves the most-constrained slots first so an explicit
 * lock or shortlist doesn't get starved out by an open slot's roll.
 *
 * @param {object} state - application state
 * @param {Array<string>} allClasses - the full 16-class roster
 * @returns {{conflict:true, reason:string}|{primary:string, secondaryOne:string, secondaryTwo:string, timestamp:number}}
 */
export function generateBuild(state, allClasses) {
  const pools = SLOTS.map((slot) => ({
    slot,
    candidates: effectivePool(slot, state, allClasses),
  }));

  // Most-constrained-first: smallest candidate pools resolve first so a
  // lock or shortlist isn't accidentally consumed by an open slot's roll.
  pools.sort((a, b) => a.candidates.length - b.candidates.length);

  const assigned = {};
  const used = new Set();

  for (const { slot, candidates } of pools) {
    const available = candidates.filter((cls) => !used.has(cls));

    if (available.length === 0) {
      return {
        conflict: true,
        reason: `${SLOT_LABELS[slot]} has no class left to draw from — its options are already used by another slot. Adjust your slot settings and try again.`,
      };
    }

    let chosen;
    if (slot === "primary") {
      const weighted = available.map((cls) => ({ name: cls, weight: state.weights[cls] || 1 }));
      chosen = weightedChoice(weighted);
    } else {
      chosen = randomChoice(available);
    }

    assigned[slot] = chosen;
    used.add(chosen);
  }

  return {
    primary: assigned.primary,
    secondaryOne: assigned.secondaryOne,
    secondaryTwo: assigned.secondaryTwo,
    timestamp: Date.now(),
  };
}
