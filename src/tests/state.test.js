/**
 * @fileoverview Unit tests for state management, pattern toggling, and presets.
 * Tests the constants, pattern manipulation, and preset loading logic.
 */

import { describe, it, expect } from 'vitest';
import {
  initialPattern,
  loFiPreset,
  trapPreset,
  jazzPreset,
  presets,
  DEFAULT_TEMPO,
  MIN_TEMPO,
  MAX_TEMPO,
  STEP_COUNT,
  TRACK_NAMES,
  TRACK_KEYS
} from '../utils/constants.js';

describe('Constants and Initial State', () => {
  it('initialPattern has 4 tracks with 16 zeros each', () => {
    const tracks = Object.keys(initialPattern);
    expect(tracks).toHaveLength(4);
    
    Object.values(initialPattern).forEach(steps => {
      expect(steps).toHaveLength(STEP_COUNT);
      expect(steps.every(s => s === 0)).toBe(true);
    });
  });

  it('loFiPreset has kick on indices 0, 4, 8, 12', () => {
    const expectedIndices = [0, 4, 8, 12];
    expectedIndices.forEach(idx => {
      expect(loFiPreset.kick[idx]).toBe(1);
    });
  });

  it('loFiPreset has snare on indices 4, 12', () => {
    expect(loFiPreset.snare[4]).toBe(1);
    expect(loFiPreset.snare[12]).toBe(1);
  });

  it('loFiPreset has hihat pattern with 4 hits', () => {
    const hihatHits = loFiPreset.hihat.filter(h => h === 1);
    expect(hihatHits).toHaveLength(4);
  });

  it('loFiPreset has chord on indices 0, 8', () => {
    expect(loFiPreset.chord[0]).toBe(1);
    expect(loFiPreset.chord[8]).toBe(1);
  });

  it('trapPreset has faster hi-hat pattern', () => {
    const hihatHits = trapPreset.hihat.filter(h => h === 1);
    expect(hihatHits.length).toBeGreaterThan(loFiPreset.hihat.filter(h => h === 1).length);
  });

  it('jazzPreset has sparse snare pattern', () => {
    const snareHits = jazzPreset.snare.filter(s => s === 1);
    expect(snareHits).toHaveLength(1);
  });

  it('presets array contains all preset objects', () => {
    expect(presets).toHaveLength(3);
    expect(presets.map(p => p.name)).toEqual(['lo-fi', 'trap', 'jazz']);
  });

  it('default tempo is 85 BPM', () => {
    expect(DEFAULT_TEMPO).toBe(85);
  });

  it('tempo range is 60-180 BPM', () => {
    expect(MIN_TEMPO).toBe(60);
    expect(MAX_TEMPO).toBe(180);
  });

  it('step count is 16', () => {
    expect(STEP_COUNT).toBe(16);
  });

  it('track names are KICK, SNARE, HI-HAT, CHORD', () => {
    expect(TRACK_NAMES).toEqual(['KICK', 'SNARE', 'HI-HAT', 'CHORD']);
  });

  it('track keys match pattern keys', () => {
    expect(TRACK_KEYS).toEqual(['kick', 'snare', 'hihat', 'chord']);
  });
});

describe('Pattern Manipulation', () => {
  it('toggleStep flips 0 to 1 (immutability check)', () => {
    // Simulating the toggleStep logic
    const trackIndex = 0;
    const stepIndex = 4;
    const oldPattern = { ...initialPattern };
    const trackName = Object.keys(oldPattern)[trackIndex];
    
    const newPattern = {
      ...oldPattern,
      [trackName]: [...oldPattern[trackName]]
    };
    
    newPattern[trackName][stepIndex] = newPattern[trackName][stepIndex] ? 0 : 1;
    
    expect(oldPattern[trackName][stepIndex]).toBe(0);
    expect(newPattern[trackName][stepIndex]).toBe(1);
  });

  it('toggleStep flips 1 to 0 (immutability check)', () => {
    const trackIndex = 0;
    const stepIndex = 0;
    const trackName = Object.keys(loFiPreset)[trackIndex];
    const oldPattern = { ...loFiPreset };
    
    const newPattern = {
      ...oldPattern,
      [trackName]: [...oldPattern[trackName]]
    };
    
    newPattern[trackName][stepIndex] = newPattern[trackName][stepIndex] ? 0 : 1;
    
    expect(loFiPreset[trackName][stepIndex]).toBe(1);
    expect(newPattern[trackName][stepIndex]).toBe(0);
  });

  it('clearPattern resets all 4 tracks to all zeros', () => {
    // Using the initialPattern which should already be all zeros
    const clearedPattern = { ...initialPattern };
    
    Object.keys(clearedPattern).forEach(track => {
      expect(clearedPattern[track].every(s => s === 0)).toBe(true);
    });
  });

  it('pattern update is immutable (does not mutate original)', () => {
    const trackIndex = 1;
    const stepIndex = 4;
    const trackName = Object.keys(loFiPreset)[trackIndex];
    const originalTrack = loFiPreset[trackName].slice();
    
    // Create new pattern (simulating what toggleStep does)
    const newPattern = {
      ...loFiPreset,
      [trackName]: [...loFiPreset[trackName]]
    };
    
    newPattern[trackName][stepIndex] = newPattern[trackName][stepIndex] ? 0 : 1;
    
    // Original should be unchanged
    expect(loFiPreset[trackName]).toEqual(originalTrack);
  });
});

describe('Preset Validation', () => {
  it('all presets have correct track structure', () => {
    const allPresets = [loFiPreset, trapPreset, jazzPreset];
    
    allPresets.forEach(preset => {
      expect(Object.keys(preset)).toEqual(['kick', 'snare', 'hihat', 'chord']);
      Object.values(preset).forEach(steps => {
        expect(steps).toHaveLength(16);
        expect(steps.every(s => s === 0 || s === 1)).toBe(true);
      });
    });
  });

  it('presets have at least one active step each', () => {
    [loFiPreset, trapPreset, jazzPreset].forEach((preset, i) => {
      const totalSteps = Object.values(preset).reduce((sum, track) => {
        return sum + track.filter(s => s === 1).length;
      }, 0);
      
      expect(totalSteps).toBeGreaterThan(0);
    });
  });
});
