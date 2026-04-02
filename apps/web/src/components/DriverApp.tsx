import { useState } from 'react';
import { useDriverStore } from '../stores/rideStore';
import type { Location } from '../types';

export function DriverApp() {
  const { driver, isOnline, login, logout, setOnline, acceptRide, rejectRide, availableRides, updateLocation } = useDriverStore();
  const [name, setName] = useState('Driver 1');
  const [location, setLocation] = useState<Location>({ lat: 40.7128, lon: -74.006 });

  const handleLogin = () => {
    login(name, location);
  };

  const handleToggleOnline = () => {
    setOnline(!isOnline);
  };

  const handleUpdateLocation = () => {
    updateLocation(location);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-6">Driver App</h1>
        
        {!driver ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full border rounded p-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Location Lat</label>
              <input
                type="number"
                value={location.lat}
                onChange={e => setLocation(l => ({ ...l, lat: parseFloat(e.target.value) }))}
                className="w-full border rounded p-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Location Lon</label>
              <input
                type="number"
                value={location.lon}
                onChange={e => setLocation(l => ({ ...l, lon: parseFloat(e.target.value) }))}
                className="w-full border rounded p-2"
              />
            </div>
            <button
              onClick={handleLogin}
              className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
            >
              Login
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 p-4 bg-gray-100 rounded">
              <p className="font-medium">Driver: {driver.name}</p>
              <p className="text-sm text-gray-600">ID: {driver.id}</p>
              <p className="text-sm text-gray-600">Status: {driver.state}</p>
            </div>

            <div className="flex gap-2 mb-6">
              <button
                onClick={handleToggleOnline}
                className={`flex-1 py-2 rounded ${isOnline ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-500 hover:bg-gray-600'} text-white`}
              >
                {isOnline ? 'Online' : 'Offline'}
              </button>
              <button
                onClick={handleUpdateLocation}
                className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
              >
                Update Location
              </button>
            </div>

            {availableRides.length > 0 && (
              <div className="mb-6">
                <h2 className="font-medium mb-2">Available Rides</h2>
                {availableRides.map(ride => (
                  <div key={ride.id} className="p-3 bg-yellow-50 border rounded mb-2">
                    <p className="text-sm">Ride ID: {ride.id}</p>
                    <p className="text-sm">From: {ride.pickup.lat}, {ride.pickup.lon}</p>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => acceptRide(ride.id)}
                        className="flex-1 bg-green-600 text-white py-1 rounded hover:bg-green-700"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => rejectRide(ride.id)}
                        className="flex-1 bg-red-600 text-white py-1 rounded hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={logout}
              className="w-full bg-gray-500 text-white py-2 rounded hover:bg-gray-600"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
}
