/**
 * ui.js
 * The only module allowed to read/write the DOM. Pure logic modules feed
 * this module data; this module never contains randomization, storage,
 * or validation logic itself.
 */

import { CLASSES, CLASS_GLYPH, WEIGHT_VALUES, TOAST_DURATION } from "./constants.js";
import { calculateProbabilities } from "./probability.js";
import { animateProbability, animateCards } from "./animation.js";

const dom = {};

/**
 * Caches references to all DOM elements the UI needs to touch repeatedly.
 * Must be called once after DOMContentLoaded, before any render calls.
 */
export function cacheDom() {
  dom.classGrid = document.getElementById("classGrid");
  dom.slotPoolPrimary = document.getElementById("slotPool-primary");
  dom.slotPoolSecondaryOne = document.getElementById("slotPool-secondaryOne");
  dom.slotPoolSecondaryTwo = document.getElementById("slotPool-secondaryTwo");
  dom.tabletPrimary = document.getElementById("tabletPrimary");
  dom.tabletSecondaryOne = document.getElementById("tabletSecondaryOne");
  dom.tabletSecondaryTwo = document.getElementById("tabletSecondaryTwo");
  dom.errorRegion = document.getElementById("errorRegion");
  dom.historyList = document.getElementById("historyList");
  dom.favoritesList = document.getElementById("favoritesList");
  dom.toast = document.getElementById("toast");
  dom.favoriteBtn = document.getElementById("favoriteBtn");
  dom.enabledCount = document.getElementById("enabledCount");
}

/**
 * Renders the full UI from the given state. Delegates to specific
 * render functions.
 * @param {object} state - application state
 */
export function render(state) {
  renderCards(state);
  renderSlotPools(state);
  renderHistory(state.history);
  renderFavorites(state.favorites, state.currentBuild);
  if (state.currentBuild && !state.currentBuild.conflict) {
    renderBuild(state.currentBuild);
  }
  renderErrors([]);
}

/**
 * Builds the inline SVG monogram icon markup for a class.
 * @param {string} className - the class name
 * @returns {string} SVG markup string
 */
function iconSVG(className) {
  const glyph = CLASS_GLYPH[className] || className.slice(0, 1);
  return `<svg class="class-card__icon" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="18" class="class-card__icon-ring"></circle>
    <text x="20" y="26" text-anchor="middle" class="class-card__icon-glyph">${glyph}</text>
  </svg>`;
}

/**
 * Renders the class grid (one card per class) with current enabled/weight
 * state and live probability values.
 * @param {object} state - application state
 */
export function renderCards(state) {
  const probabilities = calculateProbabilities(CLASSES, state.enabledClasses, state.weights);
  const enabledCount = CLASSES.filter((cls) => state.enabledClasses[cls]).length;

  dom.classGrid.innerHTML = CLASSES.map((cls) => {
    const enabled = state.enabledClasses[cls];
    const weight = state.weights[cls] ?? 3;
    const prob = probabilities[cls];
    const probText = enabled ? `${prob.toFixed(1)}%` : "—";
    const starButtons = [1, 2, 3, 4]
      .map((star) => {
        const isActive = weightToStar(weight) >= star;
        return `<button type="button" class="weight-star ${isActive ? "is-active" : ""}"
          data-class="${cls}" data-star="${star}"
          aria-label="Set ${cls} weight to ${star} star${star > 1 ? "s" : ""}"
          aria-pressed="${isActive}">★</button>`;
      })
      .join("");

    return `
      <div class="class-card ${enabled ? "" : "is-disabled"}" data-class="${cls}">
        ${iconSVG(cls)}
        <div class="class-card__body">
          <div class="class-card__header">
            <span class="class-card__name">${cls}</span>
            <label class="toggle">
              <input type="checkbox" class="class-toggle" data-class="${cls}" ${enabled ? "checked" : ""}
                aria-label="Enable ${cls} for Primary selection" />
              <span class="toggle__track" aria-hidden="true"></span>
            </label>
          </div>
          <div class="class-card__weight" role="group" aria-label="${cls} weight">
            ${starButtons}
          </div>
          <div class="class-card__probability">
            <span class="probability-label">Chance</span>
            <span class="probability-value">${probText}</span>
            <div class="probability-bar"><div class="probability-bar__fill" style="width:${enabled ? prob : 0}%"></div></div>
          </div>
        </div>
      </div>`;
  }).join("");

  if (dom.enabledCount) {
    dom.enabledCount.textContent = `${enabledCount} / 16 enabled`;
  }

  CLASSES.forEach((cls) => {
    const prob = probabilities[cls] || 0;
    const fill = dom.classGrid.querySelector(`.class-card[data-class="${cssEscape(cls)}"] .probability-bar__fill`);
    if (fill) animateProbability(fill, state.enabledClasses[cls] ? prob : 0);
  });
}

/**
 * Converts a numeric weight value back to a star count (1-4) for display.
 * @param {number} weight - numeric weight (1,2,3,5)
 * @returns {number} star count
 */
function weightToStar(weight) {
  const entry = Object.entries(WEIGHT_VALUES).find(([, v]) => v === weight);
  return entry ? Number(entry[0]) : 3;
}

/**
 * Minimal CSS.escape fallback for class names used in attribute selectors.
 * @param {string} value - value to escape
 * @returns {string} escaped value
 */
function cssEscape(value) {
  return window.CSS && CSS.escape ? CSS.escape(value) : value.replace(/"/g, '\\"');
}

/**
 * Populates and syncs the three slot-pool multi-selects with current state.
 * Only enabled classes are offered as options — a disabled class can't be
 * chosen for any slot, open or explicit.
 * @param {object} state - application state
 */
export function renderSlotPools(state) {
  const selects = {
    primary: dom.slotPoolPrimary,
    secondaryOne: dom.slotPoolSecondaryOne,
    secondaryTwo: dom.slotPoolSecondaryTwo,
  };

  const enabled = CLASSES.filter((cls) => state.enabledClasses[cls]);

  Object.entries(selects).forEach(([slot, selectEl]) => {
    if (!selectEl) return;
    const pool = (state.slotPools && state.slotPools[slot]) || [];
    selectEl.innerHTML = enabled
      .map((cls) => `<option value="${cls}" ${pool.includes(cls) ? "selected" : ""}>${cls}</option>`)
      .join("");
  });
}

/**
 * Renders the three build tablets with a completed build (no animation;
 * animation.js handles the rolling transition separately).
 * @param {object} build - {primary, secondaryOne, secondaryTwo}
 */
export function renderBuild(build) {
  dom.tabletPrimary.querySelector(".tablet__value").textContent = build.primary || "—";
  dom.tabletSecondaryOne.querySelector(".tablet__value").textContent = build.secondaryOne || "—";
  dom.tabletSecondaryTwo.querySelector(".tablet__value").textContent = build.secondaryTwo || "—";
}

/**
 * Returns references to the tablet elements, for animation.js to animate.
 * @returns {{primaryEl:HTMLElement, secondaryOneEl:HTMLElement, secondaryTwoEl:HTMLElement}}
 */
export function getTabletSlots() {
  return {
    primaryEl: dom.tabletPrimary,
    secondaryOneEl: dom.tabletSecondaryOne,
    secondaryTwoEl: dom.tabletSecondaryTwo,
  };
}

/**
 * Updates the favorite button's pressed state to reflect whether the
 * current build is favorited.
 * @param {boolean} isFav - whether current build is a favorite
 */
export function setFavoriteButtonState(isFav) {
  if (!dom.favoriteBtn) return;
  dom.favoriteBtn.setAttribute("aria-pressed", String(isFav));
  dom.favoriteBtn.textContent = isFav ? "★ Favorited" : "☆ Favorite";
  dom.favoriteBtn.classList.toggle("is-active", isFav);
}

/**
 * Renders the build history list, newest first.
 * @param {Array<object>} history - history entries
 */
export function renderHistory(history) {
  if (!history.length) {
    dom.historyList.innerHTML = `<li class="empty-state">No builds rolled yet.</li>`;
    return;
  }

  dom.historyList.innerHTML = history
    .map(
      (entry) => `
      <li class="history-entry" data-timestamp="${entry.timestamp}">
        <span class="history-entry__build">${entry.primary} / ${entry.secondaryOne} / ${entry.secondaryTwo}</span>
        <button type="button" class="history-entry__reroll" data-timestamp="${entry.timestamp}"
          aria-label="Load this build">Load</button>
      </li>`
    )
    .join("");
}

/**
 * Renders the favorites list.
 * @param {Array<object>} favorites - favorite entries ({id, build})
 * @param {object|null} currentBuild - current build, to sync the favorite button
 */
export function renderFavorites(favorites, currentBuild) {
  if (!favorites.length) {
    dom.favoritesList.innerHTML = `<li class="empty-state">No favorites saved yet.</li>`;
  } else {
    dom.favoritesList.innerHTML = favorites
      .map(
        (fav) => `
        <li class="favorite-entry" data-id="${fav.id}">
          <span class="favorite-entry__build">${fav.build.primary} / ${fav.build.secondaryOne} / ${fav.build.secondaryTwo}</span>
          <div class="favorite-entry__actions">
            <button type="button" class="favorite-entry__load" data-id="${fav.id}" aria-label="Load this favorite">Load</button>
            <button type="button" class="favorite-entry__remove" data-id="${fav.id}" aria-label="Remove favorite">✕</button>
          </div>
        </li>`
      )
      .join("");
  }
}

/**
 * Displays a toast notification.
 * @param {string} message - message text
 * @param {'success'|'warning'|'error'|'info'} [type] - toast style
 */
export function renderToast(message, type = "info") {
  dom.toast.textContent = message;
  dom.toast.className = `toast toast--${type}`;
  dom.toast.classList.add("is-visible");
  clearTimeout(renderToast._timer);
  renderToast._timer = setTimeout(() => {
    dom.toast.classList.remove("is-visible");
  }, TOAST_DURATION);
}

/**
 * Renders validation/error messages into the inline error region.
 * @param {Array<string>} errors - list of error messages
 */
export function renderErrors(errors) {
  if (!errors.length) {
    dom.errorRegion.innerHTML = "";
    dom.errorRegion.classList.remove("has-errors");
    return;
  }
  dom.errorRegion.classList.add("has-errors");
  dom.errorRegion.innerHTML = errors.map((e) => `<p>${e}</p>`).join("");
}

/**
 * Triggers a brief pulse animation on a specific class card, e.g. after
 * a weight change.
 * @param {string} className - class whose card should pulse
 */
export function pulseCard(className) {
  const card = dom.classGrid.querySelector(`.class-card[data-class="${cssEscape(className)}"]`);
  if (card) animateCards(card);
}
