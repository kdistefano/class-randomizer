/**
 * constants.js
 * Static configuration values used throughout the app.
 * No logic, no DOM access.
 */

/** All 16 legal classes for the multiclass system. */
export const CLASSES = [
  "Warrior",
  "Cleric",
  "Paladin",
  "Ranger",
  "Shadow Knight",
  "Druid",
  "Monk",
  "Bard",
  "Rogue",
  "Shaman",
  "Necromancer",
  "Wizard",
  "Magician",
  "Enchanter",
  "Beastlord",
  "Berserker",
];

/** One-letter/short glyphs used for the inline SVG monogram icons. */
export const CLASS_GLYPH = {
  Warrior: "W",
  Cleric: "C",
  Paladin: "P",
  Ranger: "R",
  "Shadow Knight": "SK",
  Druid: "D",
  Monk: "M",
  Bard: "B",
  Rogue: "Ro",
  Shaman: "Sh",
  Necromancer: "N",
  Wizard: "Wz",
  Magician: "Mg",
  Enchanter: "E",
  Beastlord: "Bl",
  Berserker: "Bk",
};

/** Star rating -> numeric weight, per PRD. */
export const WEIGHT_VALUES = {
  1: 1,
  2: 2,
  3: 3,
  4: 5,
};

export const DEFAULT_WEIGHT = 3; // ★★★
export const MIN_ENABLED = 1;
export const MAX_ENABLED = 16;

/** The three build result slots, in resolution-friendly order. */
export const SLOTS = ["primary", "secondaryOne", "secondaryTwo"];

export const SLOT_LABELS = {
  primary: "Primary",
  secondaryOne: "Secondary 1",
  secondaryTwo: "Secondary 2",
};

export const STORAGE_KEY = "eq-class-randomizer";
export const STORAGE_VERSION = 2;

export const MAX_HISTORY = 20;

export const ANIMATION_DURATION = 1000; // ms, within 900-1200ms PRD range
export const SLOT_STAGGER = 220; // ms delay between each slot settling

export const TOAST_DURATION = 3200; // ms

export const THEMES = ["dark"];
