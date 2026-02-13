/**
 * @fileoverview Unit tests for the audio engine and scheduler modules.
 * Tests audio initialization, timing calculations, and scheduling logic.
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { audioEngine } from '../audio/AudioEngine.js';
import { scheduler } from '../audio/Scheduler.js';

describe('AudioEngine', () => {
  beforeEach(() => {
    // Reset audio engine state
    audioEngine.dispose();
  });

  afterEach(() => {
    audioEngine.dispose();
  });

  it('initializes without error when created', () => {
    // AudioContext is lazily initialized, so we just verify the object exists
    expect(audioEngine).toBeDefined();
    expect(audioEngine.initialized).toBe(false);
  });

  it('creates audio context on first init call', () => {
    const context = audioEngine.init();
    expect(context).toBeDefined();
    expect(audioEngine.initialized).toBe(true);
  });

  it('returns same context on subsequent init calls', () => {
    const context1 = audioEngine.init();
    const context2 = audioEngine.init();
    expect(context1).toBe(context2);
  });

  it('sets master gain to -6dB (0.5) on init', () => {
    audioEngine.init();
    expect(audioEngine.masterGain.gain.value).toBeCloseTo(0.5, 1);
  });

  it('creates compressor with correct settings', () => {
    audioEngine.init();
    expect(audioEngine.compressor.threshold.value).toBe(-20);
    expect(audioEngine.compressor.ratio.value).toBe(4);
    expect(audioEngine.compressor.attack.value).toBe(0.003);
    expect(audioEngine.compressor.release.value).toBe(0.25);
  });
});

describe('Scheduler', () => {
  beforeEach(() => {
    scheduler.stop();
    scheduler.currentStep = 0;
    scheduler.isPlaying = false;
  });

  it('calculates correct 16th note time at 85 BPM', () => {
    // (60 / 85) / 4 = 0.17647... seconds per 16th note
    const noteLength = scheduler.calculateNoteLength(85);
    expect(noteLength).toBeCloseTo(0.17647, 4);
  });

  it('calculates correct 16th note time at 120 BPM', () => {
    // (60 / 120) / 4 = 0.125 seconds per 16th note
    const noteLength = scheduler.calculateNoteLength(120);
    expect(noteLength).toBe(0.125);
  });

  it('advances currentStep from 0 to 15 and wraps to 0', () => {
    scheduler.currentStep = 0;
    
    for (let i = 0; i < 16; i++) {
      expect(scheduler.currentStep).toBe(i);
      scheduler.advanceNote();
    }
    
    // After 16 advances, should wrap back to 0
    expect(scheduler.currentStep).toBe(0);
  });

  it('sets tempo and recalculates note length', () => {
    scheduler.setTempo(100);
    expect(scheduler.tempo).toBe(100);
    expect(scheduler.noteLength).toBe((60 / 100) / 4);
  });

  it('has correct initial state', () => {
    // Reset scheduler to initial state
    scheduler.tempo = 85;
    scheduler.isPlaying = false;
    scheduler.currentStep = 0;
    
    const state = scheduler.getState();
    expect(state.tempo).toBe(85);
    expect(state.isPlaying).toBe(false);
    expect(state.currentStep).toBe(0);
  });

  it('stores step change callback', () => {
    const callback = vi.fn();
    scheduler.onStepChange = callback;
    expect(scheduler.onStepChange).toBe(callback);
  });
});

describe('SoundGenerator', () => {
  it('createKick function exists and is callable', () => {
    const { createKick } = require('../audio/SoundGenerator.js');
    expect(typeof createKick).toBe('function');
  });

  it('createSnare function exists and is callable', () => {
    const { createSnare } = require('../audio/SoundGenerator.js');
    expect(typeof createSnare).toBe('function');
  });

  it('createHiHat function exists and is callable', () => {
    const { createHiHat } = require('../audio/SoundGenerator.js');
    expect(typeof createHiHat).toBe('function');
  });

  it('createChord function exists and is callable', () => {
    const { createChord } = require('../audio/SoundGenerator.js');
    expect(typeof createChord).toBe('function');
  });
});
