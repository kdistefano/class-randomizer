/**
 * favorites.js
 * Pure functions for managing favorite builds. No DOM access.
 */

import { generateId } from "./utils.js";

/**
 * Builds a signature string used to detect duplicate favorites.
 * @param {object} build - a build object
 * @returns {string} signature
 */
function buildSignature(build) {
  return `${build.primary}|${build.secondaryOne}|${build.secondaryTwo}`;
}

/**
 * Checks whether a build is already favorited.
 * @param {Array<object>} favorites - current favorites array ({id, build})
 * @param {object} build - build to check
 * @returns {boolean} true if already favorited
 */
export function isFavorite(favorites, build) {
  const sig = buildSignature(build);
  return favorites.some((fav) => buildSignature(fav.build) === sig);
}

/**
 * Adds a build to favorites if it is not already present.
 * @param {Array<object>} favorites - current favorites array
 * @param {object} build - build to favorite
 * @returns {Array<object>} new favorites array
 */
export function addFavorite(favorites, build) {
  if (isFavorite(favorites, build)) return favorites;
  return [{ id: generateId(), build }, ...favorites];
}

/**
 * Removes a favorite by id.
 * @param {Array<object>} favorites - current favorites array
 * @param {string} id - id of the favorite to remove
 * @returns {Array<object>} new favorites array
 */
export function removeFavorite(favorites, id) {
  return favorites.filter((fav) => fav.id !== id);
}
