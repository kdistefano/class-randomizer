/**
 * history.js
 * Pure functions for managing the build history list. No DOM access.
 */

import { MAX_HISTORY } from "./constants.js";

/**
 * Adds a build to the front of the history list, capped at MAX_HISTORY.
 * @param {Array<object>} history - current history array
 * @param {object} build - build to add ({primary, secondaryOne, secondaryTwo, timestamp})
 * @returns {Array<object>} new history array
 */
export function addHistory(history, build) {
  const next = [build, ...history];
  return next.slice(0, MAX_HISTORY);
}

/**
 * Removes a history entry by timestamp.
 * @param {Array<object>} history - current history array
 * @param {number} timestamp - timestamp identifying the entry to remove
 * @returns {Array<object>} new history array
 */
export function removeHistory(history, timestamp) {
  return history.filter((entry) => entry.timestamp !== timestamp);
}

/**
 * Clears the entire history.
 * @returns {Array} an empty array
 */
export function clearHistory() {
  return [];
}
