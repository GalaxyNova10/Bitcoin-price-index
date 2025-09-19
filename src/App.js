import React, { useState } from 'react';
import './App.css';
import EntryPage from './EntryPage';
import BitcoinDashboard from './BitcoinDashboard';

function App() {
  const [view, setView] = useState('entry'); // 'entry' or 'dashboard'

  const handleEnter = () => {
    setView('dashboard');
  };

  return (
    <div className="App">
      {view === 'entry' ? (
        <EntryPage onEnter={handleEnter} />
      ) : (
        <BitcoinDashboard />
      )}
    </div>
  );
}

export default App;