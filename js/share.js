/**
 * share.js
 * Builds and parses shareable URLs for builds and settings. No DOM access.
 */

import { CLASSES } from "./constants.js";

/**
 * Builds a shareable URL that reproduces a specific build.
 * @param {object} build - {primary, secondaryOne, secondaryTwo}
 * @returns {string} absolute URL with query params
 */
export function buildShareURL(build) {
  const url = new URL(window.location.href);
  url.search = "";
  url.searchParams.set("primary", build.primary);
  url.searchParams.set("secondary", build.secondaryOne);
  url.searchParams.set("secondary2", build.secondaryTwo);
  return url.toString();
}

/**
 * Builds a shareable URL that reproduces a settings configuration
 * (enabled classes, weights, locked secondary).
 * @param {object} state - application state
 * @returns {string} absolute URL with query params
 */
export function buildSettingsURL(state) {
  const url = new URL(window.location.href);
  url.search = "";

  const enabledIndices = CLASSES
    .map((cls, i) => (state.enabledClasses[cls] ? i : null))
    .filter((i) => i !== null);
  const weightList = CLASSES.map((cls) => state.weights[cls] ?? 3);
  const lockedIndex = state.lockedSecondary ? CLASSES.indexOf(state.lockedSecondary) : -1;

  url.searchParams.set("en", enabledIndices.join(","));
  url.searchParams.set("w", weightList.join(","));
  if (lockedIndex >= 0) url.searchParams.set("locked", String(lockedIndex));

  return url.toString();
}

/**
 * Parses the current page URL for either a shared build or shared settings.
 * @param {string} [search] - defaults to window.location.search
 * @returns {{type:'build', build:object}|{type:'settings', settings:object}|null}
 */
export function parseURL(search = window.location.search) {
  const params = new URLSearchParams(search);

  if (params.has("primary")) {
    const primary = params.get("primary");
    const secondaryOne = params.get("secondary");
    const secondaryTwo = params.get("secondary2");
    if (!CLASSES.includes(primary)) return null;

    return {
      type: "build",
      build: {
        primary,
        secondaryOne: CLASSES.includes(secondaryOne) ? secondaryOne : null,
        secondaryTwo: CLASSES.includes(secondaryTwo) ? secondaryTwo : null,
        timestamp: Date.now(),
      },
    };
  }

  if (params.has("en") || params.has("w")) {
    const enabledIndices = (params.get("en") || "")
      .split(",")
      .filter((s) => s !== "")
      .map(Number);
    const weightList = (params.get("w") || "")
      .split(",")
      .filter((s) => s !== "")
      .map(Number);
    const lockedParam = params.get("locked");
    const lockedIndex = lockedParam !== null ? Number(lockedParam) : -1;

    const enabledClasses = {};
    const weights = {};
    CLASSES.forEach((cls, i) => {
      enabledClasses[cls] = enabledIndices.includes(i);
      weights[cls] = weightList[i] ?? 3;
    });

    return {
      type: "settings",
      settings: {
        enabledClasses,
        weights,
        lockedSecondary: lockedIndex >= 0 ? CLASSES[lockedIndex] || null : null,
      },
    };
  }

  return null;
}
