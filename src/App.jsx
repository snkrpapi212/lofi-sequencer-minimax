/**
 * @fileoverview App component - main application component for the Lo-Fi Sequencer.
 * Manages application state, audio initialization, keyboard shortcuts, and
 * coordinates between the sequencer grid, controls, and audio engine.
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Window95Container from './components/Window95Container.jsx';
import Sequencer from './components/Sequencer.jsx';
import Controls from './components/Controls.jsx';
import { initialPattern, loFiPreset, trapPreset, jazzPreset, presets, DEFAULT_TEMPO } from './utils/constants.js';
import { scheduler } from './audio/Scheduler.js';

/**
 * Main App component - orchestrates the entire sequencer application.
 * 
 * @returns {JSX.Element}
 */
function App() {
  // Pattern state - 4 tracks x 16 steps
  const [pattern, setPattern] = useState(() => {
    // Try to load from localStorage
    const saved = localStorage.getItem('lofi-sequencer-pattern');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return { ...initialPattern };
      }
    }
    return { ...initialPattern };
  });

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [tempo, setTempo] = useState(DEFAULT_TEMPO);
  const [currentStep, setCurrentStep] = useState(-1);
  const [currentPreset, setCurrentPreset] = useState('lo-fi');
  const [mutedTracks, setMutedTracks] = useState({ 0: false, 1: false, 2: false, 3: false });

  // Track current pattern version for scheduler sync
  const patternRef = useRef(pattern);

  /**
   * Updates pattern ref whenever pattern changes.
   * This ensures the scheduler always has access to the latest pattern.
   */
  useEffect(() => {
    patternRef.current = pattern;
  }, [pattern]);

  /**
   * Saves pattern to localStorage whenever it changes.
   */
  useEffect(() => {
    localStorage.setItem('lofi-sequencer-pattern', JSON.stringify(pattern));
  }, [pattern]);

  /**
   * Updates scheduler tempo when tempo state changes.
   */
  useEffect(() => {
    if (isPlaying) {
      scheduler.setTempo(tempo);
    }
  }, [tempo, isPlaying]);

  /**
   * Toggles a single step on/off in the pattern.
   * 
   * @param {number} trackIndex - Index of the track (0-3)
   * @param {number} stepIndex - Index of the step (0-15)
   */
  const toggleStep = useCallback((trackIndex, stepIndex) => {
    const trackKeys = Object.keys(pattern);
    const trackName = trackKeys[trackIndex];
    
    setPattern(prevPattern => {
      // Create immutable copy
      const newPattern = { ...prevPattern };
      newPattern[trackName] = [...prevPattern[trackName]];
      
      // Toggle the step (0 -> 1, 1 -> 0)
      newPattern[trackName][stepIndex] = newPattern[trackName][stepIndex] ? 0 : 1;
      
      return newPattern;
    });
  }, [pattern]);

  /**
   * Toggles mute state for a track.
   * 
   * @param {number} trackIndex - Index of the track (0-3)
   */
  const toggleMute = useCallback((trackIndex) => {
    setMutedTracks(prev => ({
      ...prev,
      [trackIndex]: !prev[trackIndex]
    }));
  }, []);

  /**
   * Clears the pattern - resets all steps to 0.
   */
  const clearPattern = useCallback(() => {
    setPattern({
      kick: Array(16).fill(0),
      snare: Array(16).fill(0),
      hihat: Array(16).fill(0),
      chord: Array(16).fill(0)
    });
    setCurrentPreset('');
  }, []);

  /**
   * Loads a preset pattern.
   * 
   * @param {string} presetName - Name of the preset to load
   */
  const loadPreset = useCallback((presetName) => {
    let preset;
    
    switch (presetName) {
      case 'lo-fi':
        preset = loFiPreset;
        break;
      case 'trap':
        preset = trapPreset;
        break;
      case 'jazz':
        preset = jazzPreset;
        break;
      default:
        return;
    }
    
    setPattern({ ...preset });
    setCurrentPreset(presetName);
  }, []);

  /**
   * Handles play/stop button click.
   * Initializes audio context and starts/stops the scheduler.
   */
  const handlePlayToggle = useCallback(async () => {
    if (isPlaying) {
      // Stop playback
      scheduler.stop();
      setIsPlaying(false);
      setCurrentStep(-1);
    } else {
      // Start playback
      const patternGetter = () => patternRef.current;
      const stepCallback = (step) => {
        setCurrentStep(step);
      };
      
      await scheduler.start(pattern, stepCallback, patternGetter);
      scheduler.setTempo(tempo);
      setIsPlaying(true);
    }
  }, [isPlaying, tempo, pattern]);

  /**
   * Handles tempo slider change.
   * 
   * @param {number} newTempo - New tempo value
   */
  const handleTempoChange = useCallback((newTempo) => {
    setTempo(newTempo);
  }, []);

  /**
   * Handles preset selection change.
   * 
   * @param {string} presetName - Name of selected preset
   */
  const handlePresetChange = useCallback((presetName) => {
    loadPreset(presetName);
  }, [loadPreset]);

  /**
   * Handles keyboard shortcuts.
   */
  const handleKeyDown = useCallback((e) => {
    // Ignore if typing in input/select
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') {
      return;
    }

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        handlePlayToggle();
        break;
      case 'KeyC':
        e.preventDefault();
        clearPattern();
        break;
      default:
        break;
    }
  }, [handlePlayToggle, clearPattern]);

  // Attach keyboard event listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="app-container">
      {/* Rain background effect */}
      <div className="rain-background">
        {Array(20).fill(0).map((_, i) => (
          <div key={i} className="rain-drop" style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${0.5 + Math.random() * 0.5}s`
          }} />
        ))}
      </div>

      {/* Main window */}
      <Window95Container>
        <Controls
          isPlaying={isPlaying}
          tempo={tempo}
          currentPreset={currentPreset}
          onPlayToggle={handlePlayToggle}
          onTempoChange={handleTempoChange}
          onPresetChange={handlePresetChange}
          onClear={clearPattern}
        />
        
        <Sequencer
          pattern={pattern}
          currentStep={currentStep}
          isPlaying={isPlaying}
          mutedTracks={mutedTracks}
          onToggleStep={toggleStep}
          onToggleMute={toggleMute}
        />
        
        {/* Keyboard shortcuts help */}
        <div className="keyboard-help">
          <span>SPACE: Play/Stop</span>
          <span>C: Clear</span>
          <span>ARROWS: Navigate</span>
          <span>ENTER: Toggle</span>
        </div>
      </Window95Container>
    </div>
  );
}

export default App;
