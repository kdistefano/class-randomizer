/**
 * app.js
 * Application entry point. Initializes state, restores storage, wires up
 * events, and orchestrates calls between the pure logic modules and ui.js.
 */

import { CLASSES, ANIMATION_DURATION, WEIGHT_VALUES } from "./constants.js";
import { getState, setState, updateState, resetState } from "./state.js";
import { generateBuild } from "./randomizer.js";
import { validateSettings } from "./validation.js";
import * as storage from "./storage.js";
import * as historyModule from "./history.js";
import * as favoritesModule from "./favorites.js";
import * as share from "./share.js";
import { animateRoll } from "./animation.js";
import { copyClipboard } from "./utils.js";
import * as ui from "./ui.js";

/**
 * Initializes the application: restores state, renders, and binds events.
 */
function init() {
  ui.cacheDom();

  const restored = storage.load();
  if (restored) setState({ ...getState(), ...restored });

  applyUrlParams();

  ui.render(getState());
  ui.setFavoriteButtonState(currentBuildIsFavorite());

  bindEvents();
}

/**
 * Applies any shared build or shared settings encoded in the page URL.
 */
function applyUrlParams() {
  const parsed = share.parseURL();
  if (!parsed) return;

  if (parsed.type === "build") {
    updateState({ currentBuild: parsed.build });
  } else if (parsed.type === "settings") {
    updateState({
      enabledClasses: parsed.settings.enabledClasses,
      weights: parsed.settings.weights,
      slotPools: parsed.settings.slotPools,
    });
    storage.save(getState());
  }
}

/**
 * Registers all DOM event listeners. Called once during init.
 */
function bindEvents() {
  document.getElementById("generateBtn").addEventListener("click", handleGenerate);
  document.getElementById("rerollBtn").addEventListener("click", handleGenerate);
  document.getElementById("copyBtn").addEventListener("click", handleCopyBuild);
  document.getElementById("favoriteBtn").addEventListener("click", handleToggleFavorite);
  document.getElementById("shareBuildBtn").addEventListener("click", handleShareBuild);
  document.getElementById("shareSettingsBtn").addEventListener("click", handleShareSettings);
  document.getElementById("resetSettingsBtn").addEventListener("click", handleResetSettings);
  document.getElementById("slotRules").addEventListener("change", handleSlotPoolChange);
  document.getElementById("classGrid").addEventListener("change", handleClassToggleChange);
  document.getElementById("classGrid").addEventListener("click", handleWeightStarClick);
  document.getElementById("historyList").addEventListener("click", handleHistoryClick);
  document.getElementById("favoritesList").addEventListener("click", handleFavoritesClick);

  const enableAllBtn = document.getElementById("enableAllBtn");
  const disableAllBtn = document.getElementById("disableAllBtn");
  if (enableAllBtn) enableAllBtn.addEventListener("click", () => handleBulkEnable(true));
  if (disableAllBtn) disableAllBtn.addEventListener("click", () => handleBulkEnable(false));
}

/**
 * Handles Generate/Reroll: validates, rolls a build, animates, persists.
 */
async function handleGenerate() {
  const state = getState();
  const validation = validateSettings(state);
  if (!validation.valid) {
    ui.renderErrors(validation.errors);
    ui.renderToast(validation.errors[0], "error");
    return;
  }
  ui.renderErrors([]);

  setGenerateButtonsDisabled(true);

  const build = generateBuild(state, CLASSES);

  if (build.conflict) {
    ui.renderToast(build.reason, "warning");
    setGenerateButtonsDisabled(false);
    return;
  }

  const slots = ui.getTabletSlots();
  await animateRoll(slots, build, ANIMATION_DURATION);

  const nextHistory = historyModule.addHistory(state.history, build);
  updateState({ currentBuild: build, history: nextHistory });
  storage.save(getState());

  ui.renderHistory(getState().history);
  ui.setFavoriteButtonState(currentBuildIsFavorite());
  setGenerateButtonsDisabled(false);
}

/**
 * Enables/disables the Generate and Reroll buttons during animation.
 * @param {boolean} disabled - whether buttons should be disabled
 */
function setGenerateButtonsDisabled(disabled) {
  document.getElementById("generateBtn").disabled = disabled;
  document.getElementById("rerollBtn").disabled = disabled;
}

/**
 * Copies the current build to the clipboard as formatted text.
 */
async function handleCopyBuild() {
  const build = getState().currentBuild;
  if (!build || build.conflict) {
    ui.renderToast("Generate a build first.", "warning");
    return;
  }
  const text = `Primary: ${build.primary}\nSecondary: ${build.secondaryOne}\nSecondary: ${build.secondaryTwo}`;
  const ok = await copyClipboard(text);
  ui.renderToast(ok ? "Build copied to clipboard." : "Clipboard unavailable.", ok ? "success" : "error");
}

/**
 * Adds or removes the current build from favorites.
 */
function handleToggleFavorite() {
  const state = getState();
  const build = state.currentBuild;
  if (!build || build.conflict) {
    ui.renderToast("Generate a build first.", "warning");
    return;
  }

  const alreadyFav = favoritesModule.isFavorite(state.favorites, build);
  let nextFavorites;
  if (alreadyFav) {
    const match = state.favorites.find(
      (fav) =>
        fav.build.primary === build.primary &&
        fav.build.secondaryOne === build.secondaryOne &&
        fav.build.secondaryTwo === build.secondaryTwo
    );
    nextFavorites = favoritesModule.removeFavorite(state.favorites, match.id);
    ui.renderToast("Removed from favorites.", "info");
  } else {
    nextFavorites = favoritesModule.addFavorite(state.favorites, build);
    ui.renderToast("Favorite added.", "success");
  }

  updateState({ favorites: nextFavorites });
  storage.save(getState());
  ui.renderFavorites(getState().favorites);
  ui.setFavoriteButtonState(!alreadyFav);
}

/**
 * Copies a shareable URL for the current build.
 */
async function handleShareBuild() {
  const build = getState().currentBuild;
  if (!build || build.conflict) {
    ui.renderToast("Generate a build first.", "warning");
    return;
  }
  const url = share.buildShareURL(build);
  const ok = await copyClipboard(url);
  ui.renderToast(ok ? "Share link copied." : "Clipboard unavailable.", ok ? "success" : "error");
}

/**
 * Copies a shareable URL for the current settings configuration.
 */
async function handleShareSettings() {
  const url = share.buildSettingsURL(getState());
  const ok = await copyClipboard(url);
  ui.renderToast(ok ? "Settings link copied." : "Clipboard unavailable.", ok ? "success" : "error");
}

/**
 * Resets all preferences, history, and favorites to defaults.
 */
function handleResetSettings() {
  const confirmed = window.confirm("Reset all settings, history, and favorites? This cannot be undone.");
  if (!confirmed) return;

  resetState();
  storage.clear();
  ui.render(getState());
  ui.setFavoriteButtonState(false);
  ui.renderToast("Preferences reset.", "info");
}

/**
 * Handles a selection change in any of the three slot-pool multi-selects.
 * @param {Event} evt - change event
 */
function handleSlotPoolChange(evt) {
  const selectEl = evt.target.closest("select[data-slot]");
  if (!selectEl) return;

  const slot = selectEl.dataset.slot;
  const selected = Array.from(selectEl.selectedOptions).map((opt) => opt.value);

  const state = getState();
  const nextSlotPools = { ...state.slotPools, [slot]: selected };
  updateState({ slotPools: nextSlotPools });
  storage.save(getState());

  const validation = validateSettings(getState());
  ui.renderErrors(validation.valid ? [] : validation.errors);
}

/**
 * Handles an enable/disable checkbox toggle inside the class grid.
 * @param {Event} evt - change event
 */
function handleClassToggleChange(evt) {
  const target = evt.target;
  if (!target.classList.contains("class-toggle")) return;

  const state = getState();
  const cls = target.dataset.class;
  const nextEnabled = { ...state.enabledClasses, [cls]: target.checked };

  const enabledCount = CLASSES.filter((c) => nextEnabled[c]).length;
  if (enabledCount < 1) {
    ui.renderToast("At least one class must remain enabled.", "warning");
    target.checked = true;
    return;
  }

  const nextSlotPools = pruneSlotPools(state.slotPools, nextEnabled);

  updateState({ enabledClasses: nextEnabled, slotPools: nextSlotPools });
  storage.save(getState());
  ui.renderCards(getState());
  ui.renderSlotPools(getState());
}

/**
 * Removes any class from slot-pool selections that is no longer enabled,
 * so a disabled class can never linger in a shortlist or lock.
 * @param {object} slotPools - current slot pools
 * @param {object} enabledClasses - map of className -> boolean
 * @returns {object} pruned slot pools
 */
function pruneSlotPools(slotPools, enabledClasses) {
  const pruned = {};
  Object.entries(slotPools).forEach(([slot, pool]) => {
    pruned[slot] = pool.filter((cls) => enabledClasses[cls]);
  });
  return pruned;
}

/**
 * Handles a click on a weight star inside the class grid.
 * @param {Event} evt - click event
 */
function handleWeightStarClick(evt) {
  const target = evt.target.closest(".weight-star");
  if (!target) return;

  const cls = target.dataset.class;
  const star = Number(target.dataset.star);
  const weightValue = WEIGHT_VALUES[star];

  const state = getState();
  const nextWeights = { ...state.weights, [cls]: weightValue };
  updateState({ weights: nextWeights });
  storage.save(getState());
  ui.renderCards(getState());
  ui.pulseCard(cls);
}

/**
 * Handles bulk enable/disable of all classes.
 * @param {boolean} enabled - target enabled state for every class
 */
function handleBulkEnable(enabled) {
  const nextEnabled = {};
  CLASSES.forEach((cls) => {
    nextEnabled[cls] = enabled;
  });
  // Guarantee at least one enabled class per PRD minimum.
  if (!enabled) nextEnabled[CLASSES[0]] = true;

  const state = getState();
  const nextSlotPools = pruneSlotPools(state.slotPools, nextEnabled);

  updateState({ enabledClasses: nextEnabled, slotPools: nextSlotPools });
  storage.save(getState());
  ui.renderCards(getState());
  ui.renderSlotPools(getState());
}

/**
 * Handles clicks within the history list (load a past build).
 * @param {Event} evt - click event
 */
function handleHistoryClick(evt) {
  const target = evt.target.closest(".history-entry__reroll");
  if (!target) return;

  const timestamp = Number(target.dataset.timestamp);
  const entry = getState().history.find((h) => h.timestamp === timestamp);
  if (!entry) return;

  updateState({ currentBuild: entry });
  ui.renderBuild(entry);
  ui.setFavoriteButtonState(currentBuildIsFavorite());
  ui.renderToast("Loaded build from history.", "info");
}

/**
 * Handles clicks within the favorites list (load or remove a favorite).
 * @param {Event} evt - click event
 */
function handleFavoritesClick(evt) {
  const loadTarget = evt.target.closest(".favorite-entry__load");
  const removeTarget = evt.target.closest(".favorite-entry__remove");

  if (loadTarget) {
    const fav = getState().favorites.find((f) => f.id === loadTarget.dataset.id);
    if (!fav) return;
    updateState({ currentBuild: fav.build });
    ui.renderBuild(fav.build);
    ui.setFavoriteButtonState(true);
    ui.renderToast("Loaded favorite build.", "info");
    return;
  }

  if (removeTarget) {
    const state = getState();
    const nextFavorites = favoritesModule.removeFavorite(state.favorites, removeTarget.dataset.id);
    updateState({ favorites: nextFavorites });
    storage.save(getState());
    ui.renderFavorites(nextFavorites);
    ui.setFavoriteButtonState(currentBuildIsFavorite());
    ui.renderToast("Removed from favorites.", "info");
  }
}

/**
 * Checks whether the current build is present in favorites.
 * @returns {boolean}
 */
function currentBuildIsFavorite() {
  const state = getState();
  if (!state.currentBuild || state.currentBuild.conflict) return false;
  return favoritesModule.isFavorite(state.favorites, state.currentBuild);
}

document.addEventListener("DOMContentLoaded", init);
