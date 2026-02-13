/**
 * @fileoverview Constants for the Lo-Fi Sequencer application including initial patterns,
 * presets, and configuration values used throughout the audio engine and UI components.
 */

/**
 * Initial empty pattern with 4 tracks, each having 16 steps (all zeros).
 * @constant {Object}
 */
export const initialPattern = {
  kick: Array(16).fill(0),
  snare: Array(16).fill(0),
  hihat: Array(16).fill(0),
  chord: Array(16).fill(0)
};

/**
 * Lo-Fi preset pattern - classic hip hop beat on steps 0, 4, 8, 12.
 * @constant {Object}
 */
export const loFiPreset = {
  kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
  hihat: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
  chord: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]
};

/**
 * Trap preset pattern - faster hi-hats with off-beat chord accents.
 * @constant {Object}
 */
export const trapPreset = {
  kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
  snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  hihat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
  chord: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
};

/**
 * Jazz preset pattern - syncopated chord hits with sparse drums.
 * @constant {Object}
 */
export const jazzPreset = {
  kick: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0],
  snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  hihat: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
  chord: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
};

/**
 * Available presets for the sequencer.
 * @constant {Array<{name: string, pattern: Object}>}
 */
export const presets = [
  { name: 'lo-fi', pattern: loFiPreset },
  { name: 'trap', pattern: trapPreset },
  { name: 'jazz', pattern: jazzPreset }
];

/**
 * Default tempo in beats per minute.
 * @constant {number}
 */
export const DEFAULT_TEMPO = 85;

/**
 * Minimum tempo value.
 * @constant {number}
 */
export const MIN_TEMPO = 60;

/**
 * Maximum tempo value.
 * @constant {number}
 */
export const MAX_TEMPO = 180;

/**
 * Number of steps in the sequencer grid.
 * @constant {number}
 */
export const STEP_COUNT = 16;

/**
 * Track names displayed in the UI.
 * @constant {Array<string>}
 */
export const TRACK_NAMES = ['KICK', 'SNARE', 'HI-HAT', 'CHORD'];

/**
 * Track names for internal audio processing (matches pattern keys).
 * @constant {Array<string>}
 */
export const TRACK_KEYS = ['kick', 'snare', 'hihat', 'chord'];
