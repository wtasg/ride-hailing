export interface Location {
  lat: number;
  lon: number;
}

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

export interface Driver {
  id: string;
  name: string;
  location: Location;
  state: DriverState;
  rating: number;
  idleTime: number;
  lastUpdate: number;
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
