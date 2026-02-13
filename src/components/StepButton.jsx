/**
 * @fileoverview StepButton component - individual step button in the sequencer grid.
 * Memoized for performance optimization to prevent unnecessary re-renders.
 */

import React, { memo } from 'react';
import PropTypes from 'prop-types';

/**
 * StepButton component - renders a single step in the sequencer grid.
 * 
 * @param {Object} props - Component props
 * @param {number} props.step - Step index (0-15)
 * @param {number} props.track - Track index (0-3)
 * @param {boolean} props.isActive - Whether this step is active (has sound)
 * @param {boolean} props.isCurrent - Whether this is the currently playing step
 * @param {boolean} props.isSelected - Whether this step is keyboard selected
 * @param {Function} props.onToggle - Callback when step is clicked
 * @returns {JSX.Element}
 */
const StepButton = ({
  step,
  track,
  isActive,
  isCurrent,
  isSelected,
  onToggle
}) => {
  // Build CSS classes based on state
  const classNames = ['step-button'];
  
  if (isActive) {
    classNames.push('active');
  }
  
  if (isCurrent) {
    classNames.push('current-step');
  }
  
  if (isSelected) {
    classNames.push('selected');
  }

  return (
    <button
      className={classNames.join(' ')}
      onClick={() => onToggle(track, step)}
      aria-label={`${['Kick', 'Snare', 'Hi-Hat', 'Chord'][track]} step ${step + 1}`}
      aria-pressed={isActive}
    />
  );
};

StepButton.propTypes = {
  step: PropTypes.number.isRequired,
  track: PropTypes.number.isRequired,
  isActive: PropTypes.bool,
  isCurrent: PropTypes.bool,
  isSelected: PropTypes.bool,
  onToggle: PropTypes.func
};

StepButton.defaultProps = {
  isActive: false,
  isCurrent: false,
  isSelected: false,
  onToggle: () => {}
};

// Memoize to prevent unnecessary re-renders during playback
export default memo(StepButton);
