/**
 * @fileoverview TrackRow component - renders a single row in the sequencer grid
 * containing the track label and 16 step buttons.
 */

import React from 'react';
import PropTypes from 'prop-types';
import StepButton from './StepButton.jsx';

/**
 * TrackRow component - displays a track label and its 16 step buttons.
 * 
 * @param {Object} props - Component props
 * @param {number} props.trackIndex - Index of this track (0-3)
 * @param {string} props.trackName - Display name for the track
 * @param {Array<number>} props.steps - Array of 16 values (0 or 1)
 * @param {number} props.currentStep - Currently playing step (0-15)
 * @param {number} props.selectedStep - Keyboard-selected step (0-15)
 * @param {boolean} props.isMuted - Whether this track is muted
 * @param {Function} props.onToggleStep - Callback when a step is toggled
 * @param {Function} props.onToggleMute - Callback when mute button is clicked
 * @returns {JSX.Element}
 */
const TrackRow = ({
  trackIndex,
  trackName,
  steps,
  currentStep,
  selectedStep,
  isMuted,
  onToggleStep,
  onToggleMute
}) => {
  return (
    <div className="track-row">
      {/* Track label with mute button */}
      <div className="track-label-container">
        <button
          className={`mute-button ${isMuted ? 'muted' : ''}`}
          onClick={() => onToggleMute(trackIndex)}
          aria-label={`Mute ${trackName} track`}
        >
          {isMuted ? 'M' : trackName}
        </button>
      </div>
      
      {/* Step buttons */}
      <div className="steps-container">
        {steps.map((isActive, stepIndex) => (
          <StepButton
            key={stepIndex}
            step={stepIndex}
            track={trackIndex}
            isActive={isActive === 1 && !isMuted}
            isCurrent={stepIndex === currentStep}
            isSelected={stepIndex === selectedStep}
            onToggle={onToggleStep}
          />
        ))}
      </div>
    </div>
  );
};

TrackRow.propTypes = {
  trackIndex: PropTypes.number.isRequired,
  trackName: PropTypes.string.isRequired,
  steps: PropTypes.arrayOf(PropTypes.number).isRequired,
  currentStep: PropTypes.number,
  selectedStep: PropTypes.number,
  isMuted: PropTypes.bool,
  onToggleStep: PropTypes.func,
  onToggleMute: PropTypes.func
};

TrackRow.defaultProps = {
  currentStep: -1,
  selectedStep: -1,
  isMuted: false,
  onToggleStep: () => {},
  onToggleMute: () => {}
};

export default TrackRow;
