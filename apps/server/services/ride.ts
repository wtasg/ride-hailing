import type {
  Ride,
  RideRequest,
  RideStatus,
  Location,
  MatchCandidate,
} from "../../../packages/types/mod.ts";
import type { GeoIndex } from "../../../packages/geo-index/mod.ts";
import type { DriverStore, MatchingEngine } from "../../../packages/matching-engine/mod.ts";

export interface RideService {
  requestRide(req: RideRequest): Promise<Ride>;
  getRide(rideId: string): Ride | undefined;
  cancelRide(rideId: string): boolean;
  acceptRide(rideId: string, driverId: string): boolean;
  rejectRide(rideId: string, driverId: string): void;
  getRideByRider(riderId: string): Ride | undefined;
}

export function createRideService(
  geoIndex: GeoIndex,
  driverStore: DriverStore,
  matchingEngine: MatchingEngine
): RideService {
  const rides = new Map<string, Ride>();
  const riderRides = new Map<string, string>();
  const pendingAssignments = new Map<string, string>();

  return {
    async requestRide(req: RideRequest): Promise<Ride> {
      const rideId = crypto.randomUUID();
      const now = Date.now();
      
      const ride: Ride = {
        id: rideId,
        riderId: req.riderId,
        driverId: null,
        pickup: req.pickup,
        dropoff: req.dropoff,
        status: "SEARCHING",
        createdAt: now,
        updatedAt: now,
      };
      
      rides.set(rideId, ride);
      riderRides.set(req.riderId, rideId);
      
      matchingEngine.findAndDispatch(
        rideId,
        req.pickup,
        (candidates: MatchCandidate[]) => {
          const ride = rides.get(rideId);
          if (ride) {
            ride.status = "DRIVER_ASSIGNED";
            rides.set(rideId, ride);
            
            for (const candidate of candidates) {
              pendingAssignments.set(candidate.driverId, rideId);
            }
          }
        },
        (driverId: string) => {
          const ride = rides.get(rideId);
          if (ride) {
            ride.driverId = driverId;
            ride.status = "ACCEPTED";
            ride.updatedAt = Date.now();
            rides.set(rideId, ride);
          }
        },
        () => {
          const ride = rides.get(rideId);
          if (ride && ride.status === "DRIVER_ASSIGNED") {
            ride.status = "CANCELLED";
            ride.updatedAt = Date.now();
            rides.set(rideId, ride);
          }
        }
      );
      
      return ride;
    },

    getRide(rideId: string): Ride | undefined {
      return rides.get(rideId);
    },

    cancelRide(rideId: string): boolean {
      const ride = rides.get(rideId);
      if (!ride) return false;
      
      if (ride.status === "SEARCHING" || ride.status === "DRIVER_ASSIGNED") {
        matchingEngine.cancelSearch(rideId);
      }
      
      ride.status = "CANCELLED";
      ride.updatedAt = Date.now();
      rides.set(rideId, ride);
      return true;
    },

    acceptRide(rideId: string, driverId: string): boolean {
      const assignedRideId = pendingAssignments.get(driverId);
      if (assignedRideId !== rideId) return false;
      
      const ride = rides.get(rideId);
      if (!ride) return false;
      
      const success = matchingEngine.acceptRide(driverId, rideId);
      if (success) {
        ride.driverId = driverId;
        ride.status = "ACCEPTED";
        ride.updatedAt = Date.now();
        rides.set(rideId, ride);
        pendingAssignments.delete(driverId);
      }
      return success;
    },

    rejectRide(rideId: string, driverId: string): void {
      const assignedRideId = pendingAssignments.get(driverId);
      if (assignedRideId !== rideId) return;
      
      matchingEngine.rejectRide(driverId, rideId);
      pendingAssignments.delete(driverId);
    },

    getRideByRider(riderId: string): Ride | undefined {
      const rideId = riderRides.get(riderId);
      return rideId ? rides.get(rideId) : undefined;
    },
  };
}
