/**
 * randomizer.js
 * Contains only randomization logic. No DOM access, no state mutation.
 */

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
 * Selects the Primary class using weighted randomization over enabled classes.
 * @param {Array<{name:string, weight:number}>} enabledWeighted - enabled classes with weights
 * @returns {string|undefined} chosen Primary class
 */
export function weightedPrimary(enabledWeighted) {
  return weightedChoice(enabledWeighted);
}

/**
 * Selects two distinct Secondary classes, honoring an optional locked class.
 * Secondary pool is every class except the chosen Primary (enabled or not,
 * per PRD: disabled classes remain eligible for Secondary).
 * @param {string} primary - the chosen Primary class
 * @param {Array<string>} allClasses - the full 16-class roster
 * @param {string|null} lockedSecondary - a class forced into a Secondary slot
 * @returns {{secondaryOne:string, secondaryTwo:string}}
 */
export function randomSecondary(primary, allClasses, lockedSecondary) {
  const pool = allClasses.filter((cls) => cls !== primary);

  let secondaryOne;
  let remainingPool = pool;

  if (lockedSecondary && lockedSecondary !== primary) {
    secondaryOne = lockedSecondary;
    remainingPool = pool.filter((cls) => cls !== lockedSecondary);
  } else {
    secondaryOne = randomChoice(pool);
    remainingPool = pool.filter((cls) => cls !== secondaryOne);
  }

  const secondaryTwo = randomChoice(remainingPool);

  return { secondaryOne, secondaryTwo };
}

/**
 * Generates a full build (Primary + two Secondary classes) from the
 * current app state.
 *
 * Per PRD: if the Locked Secondary happens to be rolled as the Primary,
 * that is a conflict, not something to silently paper over. The caller
 * (app.js) should surface this and let the player reroll or change
 * settings, rather than committing a build.
 *
 * @param {object} state - application state
 * @param {Array<string>} allClasses - the full 16-class roster
 * @returns {{conflict:true}|{primary:string, secondaryOne:string, secondaryTwo:string, timestamp:number}}
 */
export function generateBuild(state, allClasses) {
  const enabledWeighted = allClasses
    .filter((cls) => state.enabledClasses[cls])
    .map((cls) => ({ name: cls, weight: state.weights[cls] || 1 }));

  const primary = weightedPrimary(enabledWeighted);

  if (state.lockedSecondary && primary === state.lockedSecondary) {
    return { conflict: true };
  }

  const { secondaryOne, secondaryTwo } = randomSecondary(
    primary,
    allClasses,
    state.lockedSecondary
  );

  return {
    primary,
    secondaryOne,
    secondaryTwo,
    timestamp: Date.now(),
  };
}
