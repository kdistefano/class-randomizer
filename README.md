/**
 * animations.css
 * Keyframes referenced by ui.js/animation.js via class toggles.
 */

@keyframes tablet-settle {
  0% {
    transform: scale(1.04);
    box-shadow: var(--shadow-tablet), 0 0 30px var(--magic-glow);
  }
  60% {
    transform: scale(0.99);
  }
  100% {
    transform: scale(1);
    box-shadow: var(--shadow-tablet);
  }
}

@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.history-entry,
.favorite-entry {
  animation: fade-in-up var(--duration-base) var(--ease-standard);
}
