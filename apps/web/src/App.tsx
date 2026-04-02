import React from 'react';
import { RiderApp } from './components/RiderApp';
import { DriverApp } from './components/DriverApp';
import './index.css';

function App() {
  const [mode, setMode] = React.useState<'rider' | 'driver'>('rider');
  
  return (
    <div>
      <nav className="bg-gray-800 text-white p-4">
        <div className="max-w-md mx-auto flex gap-4">
          <button
            onClick={() => setMode('rider')}
            className={`px-4 py-2 rounded ${mode === 'rider' ? 'bg-blue-600' : 'bg-gray-700'}`}
          >
            Rider
          </button>
          <button
            onClick={() => setMode('driver')}
            className={`px-4 py-2 rounded ${mode === 'driver' ? 'bg-blue-600' : 'bg-gray-700'}`}
          >
            Driver
          </button>
        </div>
      </nav>
      {mode === 'rider' ? <RiderApp /> : <DriverApp />}
    </div>
  );
}

export default App;
