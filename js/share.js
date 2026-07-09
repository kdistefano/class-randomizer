/**
 * share.js
 * Builds and parses shareable URLs for builds and settings. No DOM access.
 */

import { CLASSES, SLOTS } from "./constants.js";

const SLOT_PARAM = {
  primary: "p",
  secondaryOne: "s1",
  secondaryTwo: "s2",
};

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
 * (enabled classes, weights, and each slot's candidate pool).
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

  url.searchParams.set("en", enabledIndices.join(","));
  url.searchParams.set("w", weightList.join(","));

  SLOTS.forEach((slot) => {
    const pool = (state.slotPools && state.slotPools[slot]) || [];
    if (pool.length > 0) {
      const indices = pool.map((cls) => CLASSES.indexOf(cls)).filter((i) => i >= 0);
      url.searchParams.set(SLOT_PARAM[slot], indices.join(","));
    }
  });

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

  if (params.has("en") || params.has("w") || params.has("p") || params.has("s1") || params.has("s2") || params.has("locked")) {
    const enabledIndices = (params.get("en") || "")
      .split(",")
      .filter((s) => s !== "")
      .map(Number);
    const weightList = (params.get("w") || "")
      .split(",")
      .filter((s) => s !== "")
      .map(Number);

    const enabledClasses = {};
    const weights = {};
    CLASSES.forEach((cls, i) => {
      enabledClasses[cls] = enabledIndices.includes(i);
      weights[cls] = weightList[i] ?? 3;
    });

    const slotPools = { primary: [], secondaryOne: [], secondaryTwo: [] };
    SLOTS.forEach((slot) => {
      const raw = params.get(SLOT_PARAM[slot]);
      if (raw) {
        slotPools[slot] = raw
          .split(",")
          .filter((s) => s !== "")
          .map(Number)
          .map((i) => CLASSES[i])
          .filter(Boolean);
      }
    });

    // Backward compatibility with links generated before the slot-pool feature.
    const legacyLocked = params.get("locked");
    if (legacyLocked !== null && slotPools.secondaryOne.length === 0) {
      const cls = CLASSES[Number(legacyLocked)];
      if (cls) slotPools.secondaryOne = [cls];
    }

    return {
      type: "settings",
      settings: { enabledClasses, weights, slotPools },
    };
  }

  return null;
}
