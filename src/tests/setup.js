/**
 * @fileoverview Vitest setup file for test configuration.
 * Sets up the testing environment including JSDOM and custom matchers.
 */

import { expect, afterEach, vi, beforeAll, afterAll } from 'vitest';
import '@testing-library/jest-dom';

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock AudioContext and related APIs for testing
class MockAudioContext {
  constructor() {
    this.state = 'running';
    this.sampleRate = 44100;
    this.currentTime = 0;
  }
  
  createOscillator() {
    return {
      frequency: { setValueAtTime: vi.fn(), value: 0, exponentialRampToValueAtTime: vi.fn() },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      type: 'sine',
      detune: { value: 0 }
    };
  }
  
  createGain() {
    return {
      gain: { setValueAtTime: vi.fn(), value: 1, exponentialRampToValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() },
      connect: vi.fn()
    };
  }
  
  createBufferSource() {
    return {
      buffer: null,
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn()
    };
  }
  
  createBiquadFilter() {
    return {
      type: 'lowpass',
      frequency: { value: 1000 },
      Q: { value: 1 },
      connect: vi.fn()
    };
  }
  
  createBuffer() {
    return {
      getChannelData: vi.fn().mockReturnValue(new Float32Array(44100))
    };
  }
  
  createDynamicsCompressor() {
    return {
      threshold: { value: -20 },
      ratio: { value: 4 },
      attack: { value: 0.003 },
      release: { value: 0.25 },
      connect: vi.fn()
    };
  }
  
  createScriptProcessor() {
    return {
      connect: vi.fn(),
      onaudioprocess: null
    };
  }
  
  get currentTime() {
    return this._currentTime || 0;
  }
  
  set currentTime(value) {
    this._currentTime = value;
  }
  
  resume() {
    return Promise.resolve();
  }
  
  suspend() {
    return Promise.resolve();
  }
  
  close() {
    return Promise.resolve();
  }
}

global.AudioContext = MockAudioContext;
global.webkitAudioContext = MockAudioContext;

// Suppress act() warnings in test output - these are expected in production React
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' && 
      args[0].includes('act(...) is not supported')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});

// Clean up after each test
afterEach(() => {
  vi.clearAllMocks();
  vi.resetModules();
  // Clear localStorage
  localStorage.clear();
});
