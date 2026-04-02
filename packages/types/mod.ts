export type DriverState = "IDLE" | "ASSIGNED" | "BUSY" | "OFFLINE";

export type RideStatus = 
  | "REQUESTED"
  | "SEARCHING"
  | "DRIVER_ASSIGNED"
  | "ACCEPTED"
  | "PICKUP"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface Location {
  lat: number;
  lon: number;
}

export interface Driver {
  id: string;
  name: string;
  location: Location;
  state: DriverState;
  rating: number;
  idleTime: number;
  lastUpdate: number;
}

export interface Rider {
  id: string;
  name: string;
  location: Location;
}

export interface Ride {
  id: string;
  riderId: string;
  driverId: string | null;
  pickup: Location;
  dropoff: Location;
  status: RideStatus;
  createdAt: number;
  updatedAt: number;
}

export interface RideRequest {
  riderId: string;
  pickup: Location;
  dropoff: Location;
}

export interface DriverLocationUpdate {
  driverId: string;
  location: Location;
}

export interface WSMessage {
  type: string;
  payload: unknown;
}

export interface DriverAssignedPayload {
  rideId: string;
  driverId: string;
  driverLocation: Location;
  driverName: string;
}

export interface RideStatusUpdatePayload {
  rideId: string;
  status: RideStatus;
  driverLocation?: Location;
}

export interface DriverLocationUpdatePayload {
  rideId: string;
  driverId: string;
  location: Location;
}

export interface MatchCandidate {
  driverId: string;
  distance: number;
  rating: number;
  idleTime: number;
}
