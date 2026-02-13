/**
 * @fileoverview Window95Container component - main window wrapper
 * with Windows 95 styling including 3D borders and inset content area.
 */

import React from 'react';
import PropTypes from 'prop-types';
import TitleBar from './TitleBar.jsx';

/**
 * Window95Container component - provides Windows 95 window styling
 * with the characteristic 3D borders and title bar.
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Window content
 * @param {boolean} props.showTitleBar - Whether to show the title bar (default: true)
 * @returns {JSX.Element}
 */
const Window95Container = ({
  children,
  showTitleBar = true
}) => {
  return (
    <div className="win95-window">
      {showTitleBar && <TitleBar />}
      <div className="win95-content">
        {children}
      </div>
    </div>
  );
};

Window95Container.propTypes = {
  children: PropTypes.node,
  showTitleBar: PropTypes.bool
};

export default Window95Container;
