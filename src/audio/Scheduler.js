/**
 * @fileoverview Scheduler module for precise musical timing using the Web Audio API.
 * Implements a lookahead scheduler that schedules audio events ahead of time
 * while using requestAnimationFrame/setTimeout for UI updates.
 */

import { audioEngine } from './AudioEngine.js';
import { createKick, createSnare, createHiHat, createChord } from './SoundGenerator.js';

/**
 * Sound type mapping to their creation functions.
 * @constant {Object}
 */
const SOUND_CREATORS = {
  kick: createKick,
  snare: createSnare,
  hihat: createHiHat,
  chord: createChord
};

/**
 * Scheduler class - manages precise timing for the step sequencer.
 * Uses the "lookahead" technique from Chris Wilson's article:
 * - setTimeout schedules ahead in small chunks (25ms)
 * - AudioContext time schedules actual audio events
 * - This provides rock-solid timing even when UI lags
 */
class Scheduler {
  /**
   * Creates a new Scheduler instance.
   */
  constructor() {
    /** @type {number} - Current tempo in BPM */
    this.tempo = 85;
    
    /** @type {boolean} - Whether the scheduler is running */
    this.isPlaying = false;
    
    /** @type {number} - Current step position (0-15) */
    this.currentStep = 0;
    
    /** @type {number} - Next scheduled note time (AudioContext time) */
    this.nextNoteTime = 0;
    
    /** @type {number} - Timer ID for the lookahead scheduler */
    this.schedulerInterval = null;
    
    /** @type {number} - Lookahead interval in milliseconds */
    this.lookahead = 25.0;
    
    /** @type {number} - How far ahead to schedule audio (seconds) */
    this.scheduleAheadTime = 0.1;
    
    /** @type {number} - 16th note duration in seconds */
    this.noteLength = 0;
    
    /** @type {Function|null} - Callback for UI updates */
    this.onStepChange = null;
    
    /** @type {Function|null} - Pattern data callback */
    this.getPattern = null;
  }

  /**
   * Calculates the duration of a 16th note based on tempo.
   * 16th note time = (60 seconds / BPM) / 4
   * 
   * @param {number} bpm - Tempo in beats per minute
   * @returns {number} Duration of one 16th note in seconds
   */
  calculateNoteLength(bpm) {
    return (60.0 / bpm) / 4;
  }

  /**
   * Sets the tempo and recalculates note length.
   * 
   * @param {number} bpm - New tempo in beats per minute
   */
  setTempo(bpm) {
    this.tempo = bpm;
    this.noteLength = this.calculateNoteLength(bpm);
  }

  /**
   * Starts the scheduler.
   * Initializes audio context if needed and begins the lookahead loop.
   * 
   * @param {Object} pattern - The current pattern data
   * @param {Function} onStepChange - Callback when step changes
   * @param {Function} getPatternFn - Callback to get current pattern data
   * @returns {Promise<void>}
   */
  async start(pattern, onStepChange, getPatternFn) {
    // Initialize audio context on user interaction
    const context = audioEngine.init();
    await audioEngine.resume();
    
    this.getPattern = getPatternFn;
    this.onStepChange = onStepChange;
    this.isPlaying = true;
    
    // Calculate note length from current tempo
    this.noteLength = this.calculateNoteLength(this.tempo);
    
    // Start from the current time
    this.nextNoteTime = context.currentTime;
    
    // Start the lookahead scheduler
    this.schedulerInterval = setTimeout(() => {
      this.schedulerLoop();
    }, this.lookahead);
  }

  /**
   * Stops the scheduler.
   */
  stop() {
    this.isPlaying = false;
    
    if (this.schedulerInterval) {
      clearTimeout(this.schedulerInterval);
      this.schedulerInterval = null;
    }
  }

  /**
   * Resets the scheduler to step 0.
   */
  reset() {
    this.currentStep = 0;
  }

  /**
   * The main scheduler loop - called every 25ms via setTimeout.
   * Schedules notes that fall within the lookahead window.
   */
  schedulerLoop() {
    if (!this.isPlaying) return;

    const context = audioEngine.getContext();
    const currentTime = context.currentTime;

    // Schedule notes that are due within the lookahead window
    while (
      this.nextNoteTime < currentTime + this.scheduleAheadTime &&
      this.isPlaying
    ) {
      this.scheduleNote(this.nextNoteTime);
      this.advanceNote();
    }

    // Schedule next loop iteration
    this.schedulerInterval = setTimeout(() => {
      this.schedulerLoop();
    }, this.lookahead);
  }

  /**
   * Schedules a note at the specified time if the pattern has an active step.
   * 
   * @param {number} time - AudioContext time to schedule the note
   */
  scheduleNote(time) {
    if (!this.getPattern) return;

    const pattern = this.getPattern();
    
    // Schedule sounds for each track if active at this step
    Object.keys(SOUND_CREATORS).forEach(track => {
      if (pattern[track] && pattern[track][this.currentStep] === 1) {
        const creator = SOUND_CREATORS[track];
        creator(audioEngine.getContext(), time);
      }
    });

    // Update UI in the next frame for smooth rendering
    requestAnimationFrame(() => {
      if (this.onStepChange) {
        this.onStepChange(this.currentStep);
      }
    });
  }

  /**
   * Advances to the next note (16th step).
   * Wraps from step 15 back to 0.
   */
  advanceNote() {
    // Advance time by one 16th note
    this.nextNoteTime += this.noteLength;
    
    // Advance step (16 steps per bar)
    this.currentStep = (this.currentStep + 1) % 16;
  }

  /**
   * Gets the current scheduler state.
   * 
   * @returns {Object} Current state including tempo, playing status, and current step
   */
  getState() {
    return {
      tempo: this.tempo,
      isPlaying: this.isPlaying,
      currentStep: this.currentStep
    };
  }
}

// Export singleton instance for use throughout the application
export const scheduler = new Scheduler();
