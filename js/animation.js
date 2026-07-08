/**
 * animation.js
 * Responsible only for animating elements that ui.js has already created
 * and handed over. Does not build markup or query the document itself.
 */

import { CLASSES, SLOT_STAGGER } from "./constants.js";

/**
 * Cycles a single tablet element through random class names, then settles
 * on the final value.
 * @param {HTMLElement} slotEl - the tablet element to animate
 * @param {string} finalValue - the value to settle on
 * @param {number} duration - total cycle duration in ms
 * @returns {Promise<void>} resolves once the slot has settled
 */
function cycleSlot(slotEl, finalValue, duration) {
  return new Promise((resolve) => {
    const labelEl = slotEl.querySelector(".tablet__value");
    const startTime = performance.now();
    slotEl.classList.add("is-rolling");

    function tick(now) {
      const elapsed = now - startTime;
      if (elapsed >= duration) {
        labelEl.textContent = finalValue;
        slotEl.classList.remove("is-rolling");
        slotEl.classList.add("is-settled");
        requestAnimationFrame(() => slotEl.classList.remove("is-settled"));
        resolve();
        return;
      }

      // Slow down the cycle rate as it approaches settling for anticipation.
      const progress = elapsed / duration;
      const cycleEvery = 40 + progress * 120;
      if (!tick.lastSwap || now - tick.lastSwap >= cycleEvery) {
        labelEl.textContent = CLASSES[Math.floor(Math.random() * CLASSES.length)];
        tick.lastSwap = now;
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  });
}

/**
 * Animates the three build-result tablets rolling and settling in sequence
 * (Primary, then Secondary 1, then Secondary 2).
 * @param {{primaryEl:HTMLElement, secondaryOneEl:HTMLElement, secondaryTwoEl:HTMLElement}} slots
 * @param {{primary:string, secondaryOne:string, secondaryTwo:string}} build
 * @param {number} duration - base duration in ms for each slot
 * @returns {Promise<void>} resolves once all slots have settled
 */
export async function animateRoll(slots, build, duration) {
  const { primaryEl, secondaryOneEl, secondaryTwoEl } = slots;

  const rollPrimary = cycleSlot(primaryEl, build.primary, duration);
  await new Promise((r) => setTimeout(r, SLOT_STAGGER));
  const rollSecondaryOne = cycleSlot(secondaryOneEl, build.secondaryOne, duration);
  await new Promise((r) => setTimeout(r, SLOT_STAGGER));
  const rollSecondaryTwo = cycleSlot(secondaryTwoEl, build.secondaryTwo, duration);

  await Promise.all([rollPrimary, rollSecondaryOne, rollSecondaryTwo]);
}

/**
 * Applies a brief glow/pulse animation to a card element, e.g. on hover
 * or weight change.
 * @param {HTMLElement} cardEl - the card element to animate
 * @returns {Promise<void>}
 */
export function animateCards(cardEl) {
  return new Promise((resolve) => {
    cardEl.classList.add("is-pulsing");
    setTimeout(() => {
      cardEl.classList.remove("is-pulsing");
      resolve();
    }, 260);
  });
}

/**
 * Shows a toast element with an enter/exit transition.
 * @param {HTMLElement} toastEl - the toast element
 * @param {number} duration - how long the toast stays visible in ms
 * @returns {Promise<void>} resolves once the toast has fully dismissed
 */
export function animateToast(toastEl, duration) {
  return new Promise((resolve) => {
    toastEl.classList.add("is-visible");
    setTimeout(() => {
      toastEl.classList.remove("is-visible");
      setTimeout(resolve, 220);
    }, duration);
  });
}

/**
 * Animates a probability bar's width transition. Relies on a CSS transition
 * already defined on the element; this just triggers it.
 * @param {HTMLElement} barEl - the bar fill element
 * @param {number} percentage - target width percentage (0-100)
 */
export function animateProbability(barEl, percentage) {
  requestAnimationFrame(() => {
    barEl.style.width = `${percentage}%`;
  });
}
