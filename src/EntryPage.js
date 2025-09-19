import React from 'react';
import './EntryPage.css';

function EntryPage({ onEnter }) {
  return (
    <div className="entry-container">
      <div className="entry-box">
        <h1 className="entry-title">Bitcoin Price Index</h1>
        <p className="entry-description">
          Welcome to the live Bitcoin price tracker. This dashboard provides real-time price updates, historical data charts, and currency conversion for USD, GBP, and EUR.
        </p>
        <button className="entry-button" onClick={onEnter}>
          Enter Dashboard
        </button>
      </div>
    </div>
  );
}

export default EntryPage;