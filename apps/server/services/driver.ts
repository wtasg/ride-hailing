import type { Driver, DriverState, Location, DriverLocationUpdate } from "../../../packages/types/mod.ts";
import type { GeoIndex } from "../../../packages/geo-index/mod.ts";
import type { DriverStore } from "../../../packages/matching-engine/mod.ts";

export interface DriverService {
  getDriver(driverId: string): Driver | undefined;
  updateLocation(update: DriverLocationUpdate): void;
  setDriverState(driverId: string, state: DriverState): void;
  createDriver(name: string, location: Location): Driver;
  getNearbyDrivers(lat: number, lon: number, limit: number): Driver[];
}

export function createDriverService(
  geoIndex: GeoIndex,
  driverStore: DriverStore
): DriverService {
  return {
    getDriver(driverId: string): Driver | undefined {
      return driverStore.getDriver(driverId);
    },

    updateLocation(update: DriverLocationUpdate): void {
      const driver = driverStore.getDriver(update.driverId);
      if (driver) {
        driver.location = update.location;
        driver.lastUpdate = Date.now();
        driverStore.setDriver(update.driverId, driver);
        geoIndex.upsertDriver(update.driverId, update.location.lat, update.location.lon);
      }
    },

    setDriverState(driverId: string, state: DriverState): void {
      const driver = driverStore.getDriver(driverId);
      if (driver) {
        driver.state = state;
        if (state === "IDLE") {
          geoIndex.upsertDriver(driverId, driver.location.lat, driver.location.lon);
        } else if (state === "OFFLINE") {
          geoIndex.removeDriver(driverId);
        }
        driverStore.setDriver(driverId, driver);
      }
    },

    createDriver(name: string, location: Location): Driver {
      const driverId = crypto.randomUUID();
      const driver: Driver = {
        id: driverId,
        name,
        location,
        state: "IDLE",
        rating: 5.0,
        idleTime: 0,
        lastUpdate: Date.now(),
      };
      driverStore.setDriver(driverId, driver);
      geoIndex.upsertDriver(driverId, location.lat, location.lon);
      return driver;
    },

    getNearbyDrivers(lat: number, lon: number, limit: number): Driver[] {
      const driverIds = geoIndex.findNearby(lat, lon, limit);
      const drivers: Driver[] = [];
      for (const driverId of driverIds) {
        const driver = driverStore.getDriver(driverId);
        if (driver && driver.state === "IDLE") {
          drivers.push(driver);
        }
      }
      return drivers;
    },
  };
}
