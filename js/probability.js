/**
 * probability.js
 * Calculates Primary-selection probabilities from weights. No DOM access.
 */

/**
 * Calculates each enabled class's chance of being selected as Primary.
 * @param {Array<string>} allClasses - full class roster
 * @param {object} enabledClasses - map of className -> boolean
 * @param {object} weights - map of className -> numeric weight
 * @returns {object} map of className -> percentage (one decimal place), enabled classes only
 */
export function calculateProbabilities(allClasses, enabledClasses, weights) {
  const enabled = allClasses.filter((cls) => enabledClasses[cls]);
  const totalWeight = enabled.reduce((sum, cls) => sum + (weights[cls] || 0), 0);

  const result = {};
  if (totalWeight <= 0) {
    enabled.forEach((cls) => {
      result[cls] = 0;
    });
    return result;
  }

  enabled.forEach((cls) => {
    const raw = ((weights[cls] || 0) / totalWeight) * 100;
    result[cls] = Math.round(raw * 10) / 10; // one decimal place
  });

  return result;
}
