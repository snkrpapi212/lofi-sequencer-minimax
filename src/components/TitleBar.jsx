/**
 * @fileoverview TitleBar component - Windows 95 style title bar
 * for the sequencer window with minimize, maximize, and close buttons.
 */

import React from 'react';

/**
 * TitleBar component - displays the window title and control buttons.
 * Styled to match Windows 95 aesthetic with gradient background.
 * 
 * @returns {JSX.Element}
 */
const TitleBar = () => {
  return (
    <div className="win95-titlebar">
      <div className="titlebar-text">
        Lo-Fi Beats.exe
      </div>
      <div className="titlebar-controls">
        <button
          className="win95-control-button"
          aria-label="Minimize"
        >
          _
        </button>
        <button
          className="win95-control-button"
          aria-label="Maximize"
        >
          □
        </button>
        <button
          className="win95-control-button close-button"
          aria-label="Close"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default TitleBar;
