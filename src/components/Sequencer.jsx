/**
 * @fileoverview Sequencer component - main 16-step x 4-track grid component.
 * Displays the step sequencer grid with all tracks and their step buttons.
 */

import React, { useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import TrackRow from './TrackRow.jsx';
import { TRACK_NAMES, STEP_COUNT } from '../utils/constants.js';

/**
 * Sequencer component - renders the complete step sequencer grid.
 * Handles keyboard navigation for selecting steps.
 * 
 * @param {Object} props - Component props
 * @param {Object} props.pattern - Current pattern data (4 tracks x 16 steps)
 * @param {number} props.currentStep - Currently playing step (0-15)
 * @param {boolean} props.isPlaying - Whether playback is active
 * @param {Object} props.mutedTracks - Object tracking which tracks are muted
 * @param {Function} props.onToggleStep - Callback when a step is toggled
 * @param {Function} props.onToggleMute - Callback when mute is toggled
 * @param {Function} props.onKeyDown - External key handler
 * @returns {JSX.Element}
 */
const Sequencer = ({
  pattern,
  currentStep,
  isPlaying,
  mutedTracks,
  onToggleStep,
  onToggleMute,
  onKeyDown
}) => {
  // Keyboard navigation state
  const [selectedStep, setSelectedStep] = React.useState(0);

  // Handle keyboard navigation within the sequencer
  const handleKeyDown = useCallback((e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') {
      return; // Don't navigate when in form elements
    }

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        setSelectedStep(prev => Math.max(0, prev - 1));
        break;
      case 'ArrowRight':
        e.preventDefault();
        setSelectedStep(prev => Math.min(STEP_COUNT - 1, prev + 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        // Could navigate between tracks, but we keep it simple
        break;
      case 'ArrowDown':
        e.preventDefault();
        break;
      case 'Enter':
        e.preventDefault();
        // Toggle the selected step
        onToggleStep(0, selectedStep); // Toggle first track for demo
        break;
      default:
        break;
    }
  }, [selectedStep, onToggleStep]);

  // Sync keyboard handler
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      handleKeyDown(e);
      if (onKeyDown) onKeyDown(e);
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [handleKeyDown, onKeyDown]);

  // Create beat markers for the step indicators
  const beatMarkers = Array(STEP_COUNT).fill(0).map((_, i) => {
    // Mark every 4th step (beats 1, 5, 9, 13) with a stronger indicator
    return i % 4 === 0 ? 'strong' : 'weak';
  });

  return (
    <div className="sequencer-container" role="grid" aria-label="Step sequencer">
      {/* Beat indicators */}
      <div className="beat-indicators">
        {beatMarkers.map((marker, i) => (
          <div
            key={i}
            className={`beat-marker ${marker} ${i === currentStep && isPlaying ? 'playing' : ''}`}
          />
        ))}
      </div>

      {/* Track rows */}
      {TRACK_NAMES.map((trackName, trackIndex) => (
        <TrackRow
          key={trackIndex}
          trackIndex={trackIndex}
          trackName={trackName}
          steps={pattern[Object.keys(pattern)[trackIndex]]}
          currentStep={currentStep}
          selectedStep={selectedStep}
          isMuted={mutedTracks[trackIndex]}
          onToggleStep={onToggleStep}
          onToggleMute={onToggleMute}
        />
      ))}
    </div>
  );
};

Sequencer.propTypes = {
  pattern: PropTypes.objectOf(PropTypes.arrayOf(PropTypes.number)).isRequired,
  currentStep: PropTypes.number,
  isPlaying: PropTypes.bool,
  mutedTracks: PropTypes.objectOf(PropTypes.bool),
  onToggleStep: PropTypes.func,
  onToggleMute: PropTypes.func,
  onKeyDown: PropTypes.func
};

Sequencer.defaultProps = {
  currentStep: -1,
  isPlaying: false,
  mutedTracks: {},
  onToggleStep: () => {},
  onToggleMute: () => {},
  onKeyDown: null
};

export default Sequencer;
