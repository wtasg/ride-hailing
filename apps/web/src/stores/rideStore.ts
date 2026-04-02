import { create } from 'zustand';
import type { Ride, Driver, Location } from '../types';

interface RideState {
  ride: Ride | null;
  driver: Driver | null;
  isConnecting: boolean;
  error: string | null;
  ws: WebSocket | null;
  
  connect: (riderId: string) => void;
  disconnect: () => void;
  requestRide: (pickup: Location, dropoff: Location) => void;
  cancelRide: () => void;
  updateRide: (ride: Ride) => void;
  updateDriver: (driver: Driver) => void;
}

export const useRideStore = create<RideState>((set, get) => ({
  ride: null,
  driver: null,
  isConnecting: false,
  error: null,
  ws: null,

  connect: (riderId: string) => {
    const ws = new WebSocket(`ws://localhost:31102/ws?channel=rider:${riderId}`);
    
    ws.onopen = () => {
      set({ ws, isConnecting: false, error: null });
      ws.send(JSON.stringify({ type: 'subscribe', channel: `rider:${riderId}` }));
    };
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'ride_update' || data.type === 'ride_created') {
        set({ ride: data.ride });
      } else if (data.type === 'ride_status_update') {
        const { ride } = get();
        if (ride) {
          set({ ride: { ...ride, status: data.status, driverId: data.driverId } });
        }
      }
    };
    
    ws.onerror = () => set({ error: 'Connection error' });
    ws.onclose = () => set({ ws: null, isConnecting: false });
    
    set({ isConnecting: true });
  },

  disconnect: () => {
    const { ws } = get();
    if (ws) ws.close();
    set({ ws: null, ride: null, driver: null });
  },

  requestRide: (pickup: Location, dropoff: Location) => {
    const { ws } = get();
    if (ws) {
      ws.send(JSON.stringify({ type: 'ride_request', riderId: 'rider-1', pickup, dropoff }));
    }
  },

  cancelRide: () => {
    const { ws, ride } = get();
    if (ws && ride) {
      ws.send(JSON.stringify({ type: 'cancel_ride', rideId: ride.id }));
    }
  },

  updateRide: (ride: Ride) => set({ ride }),
  updateDriver: (driver: Driver) => set({ driver }),
}));

interface DriverState {
  driver: Driver | null;
  availableRides: Ride[];
  isOnline: boolean;
  ws: WebSocket | null;
  
  login: (name: string, location: Location) => void;
  logout: () => void;
  setOnline: (online: boolean) => void;
  acceptRide: (rideId: string) => void;
  rejectRide: (rideId: string) => void;
  updateLocation: (location: Location) => void;
}

export const useDriverStore = create<DriverState>((set, get) => ({
  driver: null,
  availableRides: [],
  isOnline: false,
  ws: null,

  login: async (name: string, location: Location) => {
    const res = await fetch('/drivers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, location }),
    });
    const driver = await res.json();
    
    const ws = new WebSocket(`ws://localhost:31102/ws?channel=driver:${driver.id}`);
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'new_ride_offer') {
        set(s => ({ availableRides: [...s.availableRides, data.ride] }));
      }
    };
    
    set({ driver, ws, isOnline: true });
  },

  logout: () => {
    const { ws } = get();
    if (ws) ws.close();
    set({ driver: null, ws: null, isOnline: false });
  },

  setOnline: (online: boolean) => set({ isOnline: online }),

  acceptRide: (rideId: string) => {
    const { ws, driver } = get();
    if (ws && driver) {
      ws.send(JSON.stringify({ type: 'accept_ride', rideId, driverId: driver.id }));
    }
  },

  rejectRide: (rideId: string) => {
    const { ws, driver, availableRides } = get();
    if (ws && driver) {
      ws.send(JSON.stringify({ type: 'reject_ride', rideId, driverId: driver.id }));
      set({ availableRides: availableRides.filter(r => r.id !== rideId) });
    }
  },

  updateLocation: (location: Location) => {
    const { ws, driver } = get();
    if (ws && driver) {
      ws.send(JSON.stringify({ type: 'location_update', driverId: driver.id, location }));
    }
  },
}));
