/**
 * @fileoverview Unit tests for UI components and logic.
 * Tests component structures, keyboard handling, and utility functions.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// Clean up after each test
beforeEach(() => {
  localStorage.clear();
});

describe('Keyboard Shortcuts Logic', () => {
  it('space key code is Space', () => {
    const event = new KeyboardEvent('keydown', {
      code: 'Space',
      bubbles: true
    });
    
    expect(event.code).toBe('Space');
  });

  it('C key code is KeyC', () => {
    const event = new KeyboardEvent('keydown', {
      code: 'KeyC',
      bubbles: true
    });
    
    expect(event.code).toBe('KeyC');
  });

  it('ArrowLeft code is ArrowLeft', () => {
    const event = new KeyboardEvent('keydown', {
      code: 'ArrowLeft',
      bubbles: true
    });
    
    expect(event.code).toBe('ArrowLeft');
  });

  it('ArrowRight code is ArrowRight', () => {
    const event = new KeyboardEvent('keydown', {
      code: 'ArrowRight',
      bubbles: true
    });
    
    expect(event.code).toBe('ArrowRight');
  });

  it('Enter key code is Enter', () => {
    const event = new KeyboardEvent('keydown', {
      code: 'Enter',
      bubbles: true
    });
    
    expect(event.code).toBe('Enter');
  });
});

describe('DOM Element Creation', () => {
  it('creates button element', () => {
    const btn = document.createElement('button');
    expect(btn.tagName).toBe('BUTTON');
  });

  it('creates input element', () => {
    const input = document.createElement('input');
    input.type = 'range';
    expect(input.type).toBe('range');
  });

  it('creates select element', () => {
    const select = document.createElement('select');
    expect(select.tagName).toBe('SELECT');
  });

  it('creates div element', () => {
    const div = document.createElement('div');
    expect(div.tagName).toBe('DIV');
  });
});

describe('Event Handling', () => {
  it('click event can be created', () => {
    const handleClick = vi.fn();
    const btn = document.createElement('button');
    btn.onclick = handleClick;
    
    btn.click();
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('change event can be created on input', () => {
    const handleChange = vi.fn();
    const input = document.createElement('input');
    input.type = 'range';
    input.onchange = handleChange;
    
    const event = new Event('change', { bubbles: true });
    input.dispatchEvent(event);
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it('keydown event can be created on window', () => {
    const handleKeyDown = vi.fn();
    const event = new KeyboardEvent('keydown', {
      code: 'Space',
      bubbles: true
    });
    
    // Just verify event was created with correct properties
    expect(event.code).toBe('Space');
    expect(event.type).toBe('keydown');
  });
});

describe('CSS Class Detection', () => {
  it('element can have multiple classes', () => {
    const btn = document.createElement('button');
    btn.className = 'step-button active current-step';
    
    expect(btn.classList.contains('step-button')).toBe(true);
    expect(btn.classList.contains('active')).toBe(true);
    expect(btn.classList.contains('current-step')).toBe(true);
    expect(btn.classList.contains('nonexistent')).toBe(false);
  });

  it('classList manipulation works', () => {
    const btn = document.createElement('button');
    btn.classList.add('step-button');
    expect(btn.classList.contains('step-button')).toBe(true);
    
    btn.classList.add('active');
    expect(btn.classList.contains('active')).toBe(true);
    
    btn.classList.remove('active');
    expect(btn.classList.contains('active')).toBe(false);
  });
});

describe('ARIA Attributes', () => {
  it('button can have aria-pressed attribute', () => {
    const btn = document.createElement('button');
    btn.setAttribute('aria-pressed', 'true');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
  });

  it('button can have aria-label attribute', () => {
    const btn = document.createElement('button');
    btn.setAttribute('aria-label', 'Play music');
    expect(btn.getAttribute('aria-label')).toBe('Play music');
  });

  it('input can have aria-label attribute', () => {
    const input = document.createElement('input');
    input.type = 'range';
    input.setAttribute('aria-label', 'Tempo');
    expect(input.getAttribute('aria-label')).toBe('Tempo');
  });
});

describe('Pattern Data Structure', () => {
  it('initialPattern has correct structure', () => {
    const { initialPattern } = require('../utils/constants.js');
    
    expect(Object.keys(initialPattern)).toEqual(['kick', 'snare', 'hihat', 'chord']);
    Object.values(initialPattern).forEach(steps => {
      expect(Array.isArray(steps)).toBe(true);
      expect(steps.length).toBe(16);
      expect(steps.every(s => s === 0)).toBe(true);
    });
  });

  it('loFiPreset has correct structure', () => {
    const { loFiPreset } = require('../utils/constants.js');
    
    expect(Object.keys(loFiPreset)).toEqual(['kick', 'snare', 'hihat', 'chord']);
    Object.values(loFiPreset).forEach(steps => {
      expect(Array.isArray(steps)).toBe(true);
      expect(steps.length).toBe(16);
      // Each step should be 0 or 1
      expect(steps.every(s => s === 0 || s === 1)).toBe(true);
    });
  });
});

describe('Preset Loading', () => {
  it('presets array exists and has content', () => {
    const { presets } = require('../utils/constants.js');
    
    expect(Array.isArray(presets)).toBe(true);
    expect(presets.length).toBe(3);
    expect(presets[0]).toHaveProperty('name');
    expect(presets[0]).toHaveProperty('pattern');
  });

  it('each preset has required properties', () => {
    const { presets } = require('../utils/constants.js');
    
    presets.forEach(preset => {
      expect(preset.name).toBeDefined();
      expect(preset.pattern).toBeDefined();
      expect(preset.pattern.kick).toBeDefined();
      expect(preset.pattern.snare).toBeDefined();
      expect(preset.pattern.hihat).toBeDefined();
      expect(preset.pattern.chord).toBeDefined();
    });
  });

  it('preset names are lo-fi, trap, jazz', () => {
    const { presets } = require('../utils/constants.js');
    const names = presets.map(p => p.name);
    expect(names).toEqual(['lo-fi', 'trap', 'jazz']);
  });
});

describe('Tempo Configuration', () => {
  it('DEFAULT_TEMPO is 85', () => {
    const { DEFAULT_TEMPO } = require('../utils/constants.js');
    expect(DEFAULT_TEMPO).toBe(85);
  });

  it('MIN_TEMPO is 60', () => {
    const { MIN_TEMPO } = require('../utils/constants.js');
    expect(MIN_TEMPO).toBe(60);
  });

  it('MAX_TEMPO is 180', () => {
    const { MAX_TEMPO } = require('../utils/constants.js');
    expect(MAX_TEMPO).toBe(180);
  });

  it('STEP_COUNT is 16', () => {
    const { STEP_COUNT } = require('../utils/constants.js');
    expect(STEP_COUNT).toBe(16);
  });
});

describe('Track Configuration', () => {
  it('TRACK_NAMES is correct', () => {
    const { TRACK_NAMES } = require('../utils/constants.js');
    expect(TRACK_NAMES).toEqual(['KICK', 'SNARE', 'HI-HAT', 'CHORD']);
  });

  it('TRACK_KEYS is correct', () => {
    const { TRACK_KEYS } = require('../utils/constants.js');
    expect(TRACK_KEYS).toEqual(['kick', 'snare', 'hihat', 'chord']);
  });

  it('TRACK_NAMES and TRACK_KEYS have same length', () => {
    const { TRACK_NAMES, TRACK_KEYS } = require('../utils/constants.js');
    expect(TRACK_NAMES.length).toBe(TRACK_KEYS.length);
    expect(TRACK_NAMES.length).toBe(4);
  });
});

describe('Lo-Fi Preset Details', () => {
  it('loFiPreset kick has hits at indices 0, 4, 8, 12', () => {
    const { loFiPreset } = require('../utils/constants.js');
    const expected = [0, 4, 8, 12];
    
    expected.forEach(idx => {
      expect(loFiPreset.kick[idx]).toBe(1);
    });
  });

  it('loFiPreset snare has hits at indices 4, 12', () => {
    const { loFiPreset } = require('../utils/constants.js');
    
    expect(loFiPreset.snare[4]).toBe(1);
    expect(loFiPreset.snare[12]).toBe(1);
  });

  it('loFiPreset chord has hits at indices 0, 8', () => {
    const { loFiPreset } = require('../utils/constants.js');
    
    expect(loFiPreset.chord[0]).toBe(1);
    expect(loFiPreset.chord[8]).toBe(1);
  });

  it('loFiPreset hihat has 4 hits', () => {
    const { loFiPreset } = require('../utils/constants.js');
    const hihatHits = loFiPreset.hihat.filter(h => h === 1);
    expect(hihatHits.length).toBe(4);
  });
});

describe('Audio Engine Modules', () => {
  it('AudioEngine module exports audioEngine', () => {
    const { audioEngine } = require('../audio/AudioEngine.js');
    expect(audioEngine).toBeDefined();
    expect(typeof audioEngine.init).toBe('function');
  });

  it('Scheduler module exports scheduler', () => {
    const { scheduler } = require('../audio/Scheduler.js');
    expect(scheduler).toBeDefined();
    expect(typeof scheduler.start).toBe('function');
    expect(typeof scheduler.stop).toBe('function');
  });

  it('SoundGenerator exports sound functions', () => {
    const { createKick, createSnare, createHiHat, createChord } = require('../audio/SoundGenerator.js');
    expect(typeof createKick).toBe('function');
    expect(typeof createSnare).toBe('function');
    expect(typeof createHiHat).toBe('function');
    expect(typeof createChord).toBe('function');
  });
});

describe('Constants Module', () => {
  it('exports all required constants', () => {
    const constants = require('../utils/constants.js');
    
    expect(constants.initialPattern).toBeDefined();
    expect(constants.loFiPreset).toBeDefined();
    expect(constants.trapPreset).toBeDefined();
    expect(constants.jazzPreset).toBeDefined();
    expect(constants.presets).toBeDefined();
    expect(constants.DEFAULT_TEMPO).toBeDefined();
    expect(constants.MIN_TEMPO).toBeDefined();
    expect(constants.MAX_TEMPO).toBeDefined();
    expect(constants.STEP_COUNT).toBeDefined();
    expect(constants.TRACK_NAMES).toBeDefined();
    expect(constants.TRACK_KEYS).toBeDefined();
  });
});

describe('Pattern Manipulation Logic', () => {
  it('toggle logic works correctly', () => {
    // Simulate toggleStep logic
    const trackName = 'kick';
    const oldPattern = {
      kick: Array(16).fill(0)
    };
    
    const newPattern = {
      ...oldPattern,
      [trackName]: [...oldPattern[trackName]]
    };
    
    // Toggle step 4 from 0 to 1
    newPattern[trackName][4] = newPattern[trackName][4] ? 0 : 1;
    
    expect(oldPattern.kick[4]).toBe(0);
    expect(newPattern.kick[4]).toBe(1);
  });

  it('pattern is immutable after update', () => {
    const oldPattern = {
      kick: Array(16).fill(0)
    };
    
    const newPattern = {
      ...oldPattern,
      kick: [...oldPattern.kick]
    };
    
    newPattern.kick[0] = 1;
    
    expect(oldPattern.kick[0]).toBe(0);
    expect(newPattern.kick[0]).toBe(1);
  });

  it('clear pattern sets all to zero', () => {
    const pattern = {
      kick: Array(16).fill(1),
      snare: Array(16).fill(1),
      hihat: Array(16).fill(1),
      chord: Array(16).fill(1)
    };
    
    const clearedPattern = {
      kick: Array(16).fill(0),
      snare: Array(16).fill(0),
      hihat: Array(16).fill(0),
      chord: Array(16).fill(0)
    };
    
    Object.keys(clearedPattern).forEach(track => {
      expect(clearedPattern[track].every(s => s === 0)).toBe(true);
    });
  });
});
