/**
 * utils.js
 * General-purpose helper functions with no dependency on state or the DOM.
 */

/**
 * Returns a new shuffled copy of an array (Fisher-Yates).
 * @param {Array} arr - array to shuffle
 * @returns {Array} new shuffled array
 */
export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Deep clones a JSON-safe value.
 * @param {*} value - value to clone
 * @returns {*} deep clone of value
 */
export function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

/**
 * Returns a new array with duplicate values removed.
 * @param {Array} arr - array to dedupe
 * @returns {Array} deduplicated array
 */
export function unique(arr) {
  return [...new Set(arr)];
}

/**
 * Returns a debounced version of a function.
 * @param {Function} fn - function to debounce
 * @param {number} wait - delay in ms
 * @returns {Function} debounced function
 */
export function debounce(fn, wait) {
  let timeoutId;
  return function debounced(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), wait);
  };
}

/**
 * Returns a throttled version of a function.
 * @param {Function} fn - function to throttle
 * @param {number} wait - minimum interval in ms
 * @returns {Function} throttled function
 */
export function throttle(fn, wait) {
  let lastCall = 0;
  return function throttled(...args) {
    const now = Date.now();
    if (now - lastCall >= wait) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}

/**
 * Copies text to the clipboard using the Clipboard API.
 * @param {string} text - text to copy
 * @returns {Promise<boolean>} resolves true on success, false on failure
 */
export async function copyClipboard(text) {
  try {
    if (!navigator.clipboard) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.debug("copyClipboard failed", err);
    return false;
  }
}

/**
 * Generates a short unique id for favorites/history entries.
 * @returns {string} unique id
 */
export function generateId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
