import { useState } from 'react';
import { useRideStore } from '../stores/rideStore';
import type { Location } from '../types';

export function RiderApp() {
  const { ride, connect, disconnect, requestRide, cancelRide } = useRideStore();
  const [pickup, setPickup] = useState<Location>({ lat: 40.7128, lon: -74.006 });
  const [dropoff, setDropoff] = useState<Location>({ lat: 40.7580, lon: -73.9855 });
  const [connected, setConnected] = useState(false);

  const handleConnect = () => {
    connect('rider-1');
    setConnected(true);
  };

  const handleRequestRide = () => {
    requestRide(pickup, dropoff);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SEARCHING': return 'text-yellow-500';
      case 'DRIVER_ASSIGNED': return 'text-blue-500';
      case 'ACCEPTED': return 'text-green-500';
      case 'COMPLETED': return 'text-green-700';
      case 'CANCELLED': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-6">Rider App</h1>
        
        {!connected ? (
          <button
            onClick={handleConnect}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Connect
          </button>
        ) : (
          <>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-1">Pickup Lat</label>
                <input
                  type="number"
                  value={pickup.lat}
                  onChange={e => setPickup(p => ({ ...p, lat: parseFloat(e.target.value) }))}
                  className="w-full border rounded p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Pickup Lon</label>
                <input
                  type="number"
                  value={pickup.lon}
                  onChange={e => setPickup(p => ({ ...p, lon: parseFloat(e.target.value) }))}
                  className="w-full border rounded p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Dropoff Lat</label>
                <input
                  type="number"
                  value={dropoff.lat}
                  onChange={e => setDropoff(d => ({ ...d, lat: parseFloat(e.target.value) }))}
                  className="w-full border rounded p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Dropoff Lon</label>
                <input
                  type="number"
                  value={dropoff.lon}
                  onChange={e => setDropoff(d => ({ ...d, lon: parseFloat(e.target.value) }))}
                  className="w-full border rounded p-2"
                />
              </div>
            </div>

            {!ride && (
              <button
                onClick={handleRequestRide}
                className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
              >
                Request Ride
              </button>
            )}

            {ride && (
              <div className="mt-6 p-4 bg-gray-100 rounded">
                <p className="font-medium">Ride Status: <span className={getStatusColor(ride.status)}>{ride.status}</span></p>
                <p className="text-sm text-gray-600">Ride ID: {ride.id}</p>
                {ride.driverId && (
                  <p className="text-sm text-gray-600">Driver ID: {ride.driverId}</p>
                )}
                {(ride.status === 'SEARCHING' || ride.status === 'DRIVER_ASSIGNED') && (
                  <button
                    onClick={cancelRide}
                    className="mt-4 w-full bg-red-600 text-white py-2 rounded hover:bg-red-700"
                  >
                    Cancel Ride
                  </button>
                )}
              </div>
            )}

            <button
              onClick={() => { disconnect(); setConnected(false); }}
              className="mt-4 w-full bg-gray-500 text-white py-2 rounded hover:bg-gray-600"
            >
              Disconnect
            </button>
          </>
        )}
      </div>
    </div>
  );
}
