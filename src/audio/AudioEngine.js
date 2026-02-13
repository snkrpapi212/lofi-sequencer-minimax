/**
 * @fileoverview AudioEngine class that manages the Web Audio API context,
 * master audio chain, and audio effect processing for the lo-fi sequencer.
 * Implements a singleton-like pattern for audio state management.
 */

import { createLoFiEffect } from './SoundGenerator.js';

/**
 * AudioEngine class - manages Web Audio context, master effects, and audio routing.
 * Follows browser policies by initializing AudioContext on user interaction.
 */
class AudioEngine {
  /**
   * Creates a new AudioEngine instance.
   * Does not initialize audio context immediately (waits for user interaction).
   */
  constructor() {
    /** @type {AudioContext|null} */
    this.context = null;
    
    /** @type {GainNode|null} */
    this.masterGain = null;
    
    /** @type {DynamicsCompressorNode|null} */
    this.compressor = null;
    
    /** @type {ScriptProcessorNode|null} */
    this.bitcrusher = null;
    
    /** @type {boolean} */
    this.initialized = false;
  }

  /**
   * Initializes the audio context and master effects chain.
   * Must be called on user interaction (click/keypress) due to browser autoplay policy.
   * 
   * @returns {AudioContext} The initialized audio context
   * @throws {Error} If audio context cannot be created
   */
  init() {
    if (this.initialized) {
      return this.context;
    }

    // Create audio context (handles browser prefixes if needed)
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.context = new AudioContext();

    // Create master gain for volume control (-6dB to prevent clipping)
    this.masterGain = this.context.createGain();
    this.masterGain.gain.value = 0.5; // -6dB approx

    // Create compressor for dynamic control (glues sounds together)
    this.compressor = this.context.createDynamicsCompressor();
    this.compressor.threshold.value = -20; // dB
    this.compressor.ratio.value = 4;
    this.compressor.attack.value = 0.003; // 3ms
    this.compressor.release.value = 0.25; // 250ms

    // Create lo-fi bitcrusher effect
    this.bitcrusher = createLoFiEffect(this.context);

    // Build master chain: bitcrusher -> compressor -> gain -> destination
    this.bitcrusher.connect(this.compressor);
    this.compressor.connect(this.masterGain);
    this.masterGain.connect(this.context.destination);

    this.initialized = true;
    
    return this.context;
  }

  /**
   * Resumes the audio context if it was suspended.
   * Useful for handling browser autoplay policies.
   * 
   * @returns {Promise<void>}
   */
  async resume() {
    if (this.context && this.context.state === 'suspended') {
      await this.context.resume();
    }
  }

  /**
   * Gets the current audio context or initializes it if needed.
   * 
   * @returns {AudioContext}
   */
  getContext() {
    if (!this.context) {
      this.init();
    }
    return this.context;
  }

  /**
   * Sets the master volume gain.
   * 
   * @param {number} value - Gain value (0.0 to 1.0)
   */
  setMasterVolume(value) {
    if (this.masterGain) {
      this.masterGain.gain.value = value;
    }
  }

  /**
   * Cleans up audio resources.
   * Call when unmounting or closing the application.
   */
  dispose() {
    if (this.context) {
      this.context.close();
      this.context = null;
      this.initialized = false;
    }
  }
}

// Export singleton instance for use throughout the application
export const audioEngine = new AudioEngine();
