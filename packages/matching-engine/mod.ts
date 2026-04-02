import type { Location, Driver, MatchCandidate, DriverState } from "../../packages/types/mod.ts";

function calculateDistance(loc1: Location, loc2: Location): number {
  const R = 6371000;
  const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
  const dLon = (loc2.lon - loc1.lon) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(loc1.lat * Math.PI / 180) * Math.cos(loc2.lat * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export interface DriverStore {
  getDriver(driverId: string): Driver | undefined;
  setDriver(driverId: string, driver: Driver): void;
  getDrivers(): Map<string, Driver>;
  compareAndSet(driverId: string, expectedState: DriverState, newState: DriverState): boolean;
}

export interface MatchingEngine {
  findAndDispatch(
    rideId: string,
    pickup: Location,
    onCandidates: (candidates: MatchCandidate[]) => void,
    onAssignment: (driverId: string) => void,
    onTimeout: () => void
  ): void;
  cancelSearch(rideId: string): void;
  acceptRide(driverId: string, rideId: string): boolean;
  rejectRide(driverId: string, rideId: string): void;
}

export interface MatchingConfig {
  maxCandidates: number;
  dispatchTimeoutMs: number;
  geoIndex: {
    findNearby(lat: number, lon: number, limit: number): string[];
  };
}

export function createMatchingEngine(
  store: DriverStore,
  config: MatchingConfig
): MatchingEngine {
  const pendingSearches = new Map<string, { cancel: () => void }>();

  function rankCandidates(
    pickup: Location,
    driverIds: string[]
  ): MatchCandidate[] {
    const candidates: MatchCandidate[] = [];
    
    for (const driverId of driverIds) {
      const driver = store.getDriver(driverId);
      if (driver && driver.state === "IDLE") {
        const distance = calculateDistance(pickup, driver.location);
        candidates.push({
          driverId,
          distance,
          rating: driver.rating,
          idleTime: driver.idleTime,
        });
      }
    }
    
    candidates.sort((a, b) => {
      if (Math.abs(a.distance - b.distance) > 100) {
        return a.distance - b.distance;
      }
      return b.rating - a.rating;
    });
    
    return candidates;
  }

  return {
    findAndDispatch(rideId, pickup, onCandidates, onAssignment, onTimeout) {
      const driverIds = config.geoIndex.findNearby(pickup.lat, pickup.lon, config.maxCandidates);
      const candidates = rankCandidates(pickup, driverIds);
      
      onCandidates(candidates.slice(0, 5));
      
      const dispatchedDrivers = new Set<string>();
      let resolved = false;
      
      const cancel = () => {
        resolved = true;
        clearTimeout(timeoutId);
        pendingSearches.delete(rideId);
      };
      
      pendingSearches.set(rideId, { cancel });
      
      for (const candidate of candidates.slice(0, 5)) {
        if (resolved) break;
        
        const success = store.compareAndSet(candidate.driverId, "IDLE", "ASSIGNED");
        if (success) {
          dispatchedDrivers.add(candidate.driverId);
        }
      }
      
      const timeoutId = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          pendingSearches.delete(rideId);
          
          for (const driverId of dispatchedDrivers) {
            const driver = store.getDriver(driverId);
            if (driver && driver.state === "ASSIGNED") {
              store.compareAndSet(driverId, "ASSIGNED", "IDLE");
            }
          }
          
          onTimeout();
        }
      }, config.dispatchTimeoutMs);
    },

    cancelSearch(rideId: string) {
      const search = pendingSearches.get(rideId);
      if (search) {
        search.cancel();
        pendingSearches.delete(rideId);
      }
    },

    acceptRide(driverId: string, rideId: string): boolean {
      return store.compareAndSet(driverId, "ASSIGNED", "BUSY");
    },

    rejectRide(driverId: string, _rideId: string): void {
      store.compareAndSet(driverId, "ASSIGNED", "IDLE");
    },
  };
}

export function createInMemoryDriverStore(): DriverStore {
  const drivers = new Map<string, Driver>();

  return {
    getDriver(driverId: string): Driver | undefined {
      return drivers.get(driverId);
    },

    setDriver(driverId: string, driver: Driver): void {
      drivers.set(driverId, driver);
    },

    getDrivers(): Map<string, Driver> {
      return drivers;
    },

    compareAndSet(driverId: string, expectedState: DriverState, newState: DriverState): boolean {
      const driver = drivers.get(driverId);
      if (!driver) return false;
      
      if (driver.state === expectedState) {
        driver.state = newState;
        driver.idleTime = 0;
        drivers.set(driverId, driver);
        return true;
      }
      return false;
    },
  };
}
