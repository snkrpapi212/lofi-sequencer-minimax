/**
 * @fileoverview Controls component - handles playback, tempo, presets,
 * and utility buttons for the sequencer.
 */

import React from 'react';
import PropTypes from 'prop-types';
import { presets, MIN_TEMPO, MAX_TEMPO } from '../utils/constants.js';

/**
 * Controls component - main control panel for the sequencer.
 * Includes play/stop button, tempo slider, preset selector, and clear button.
 * 
 * @param {Object} props - Component props
 * @param {boolean} props.isPlaying - Whether playback is active
 * @param {number} props.tempo - Current tempo in BPM
 * @param {string} props.currentPreset - Name of currently selected preset
 * @param {Function} props.onPlayToggle - Callback for play/stop button
 * @param {Function} props.onTempoChange - Callback for tempo slider
 * @param {Function} props.onPresetChange - Callback for preset selection
 * @param {Function} props.onClear - Callback for clear button
 * @returns {JSX.Element}
 */
const Controls = ({
  isPlaying,
  tempo,
  currentPreset,
  onPlayToggle,
  onTempoChange,
  onPresetChange,
  onClear
}) => {
  return (
    <div className="controls-container">
      {/* Play/Stop Button */}
      <div className="control-group">
        <button
          className={`win95-button play-button ${isPlaying ? 'playing' : ''}`}
          onClick={onPlayToggle}
          aria-label={isPlaying ? 'Stop' : 'Play'}
        >
          {isPlaying ? '■ STOP' : '▶ PLAY'}
        </button>
      </div>

      {/* Tempo Control */}
      <div className="control-group tempo-control">
        <label htmlFor="tempo-slider" className="control-label">
          TEMPO: {tempo} BPM
        </label>
        <input
          id="tempo-slider"
          type="range"
          min={MIN_TEMPO}
          max={MAX_TEMPO}
          value={tempo}
          onChange={(e) => onTempoChange(parseInt(e.target.value, 10))}
          className="tempo-slider"
          aria-label={`Tempo: ${tempo} beats per minute`}
        />
      </div>

      {/* Preset Selector */}
      <div className="control-group preset-control">
        <label htmlFor="preset-select" className="control-label">
          PRESET:
        </label>
        <select
          id="preset-select"
          value={currentPreset}
          onChange={(e) => onPresetChange(e.target.value)}
          className="preset-select"
          aria-label="Select preset pattern"
        >
          {presets.map((preset) => (
            <option key={preset.name} value={preset.name}>
              {preset.name.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {/* Clear Button */}
      <div className="control-group">
        <button
          className="win95-button clear-button"
          onClick={onClear}
          aria-label="Clear pattern"
        >
          🗑 CLEAR
        </button>
      </div>
    </div>
  );
};

Controls.propTypes = {
  isPlaying: PropTypes.bool,
  tempo: PropTypes.number,
  currentPreset: PropTypes.string,
  onPlayToggle: PropTypes.func,
  onTempoChange: PropTypes.func,
  onPresetChange: PropTypes.func,
  onClear: PropTypes.func
};

Controls.defaultProps = {
  isPlaying: false,
  tempo: 85,
  currentPreset: 'lo-fi',
  onPlayToggle: () => {},
  onTempoChange: () => {},
  onPresetChange: () => {},
  onClear: () => {}
};

export default Controls;
