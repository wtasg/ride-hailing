#!/usr/bin/env -S deno run --allow-all

import { createGeoIndex } from "../packages/geo-index/mod.ts";
import { createInMemoryDriverStore } from "../packages/matching-engine/mod.ts";

const BASE_LAT = 40.7128;
const BASE_LON = -74.006;

async function seed() {
  console.log("Seeding drivers...");
  
  const geoIndex = createGeoIndex();
  const driverStore = createInMemoryDriverStore();
  
  const driverNames = [
    "Alice Driver",
    "Bob Driver", 
    "Charlie Driver",
    "Diana Driver",
    "Eve Driver",
  ];
  
  for (let i = 0; i < driverNames.length; i++) {
    const driverId = crypto.randomUUID();
    const lat = BASE_LAT + (Math.random() - 0.5) * 0.01;
    const lon = BASE_LON + (Math.random() - 0.5) * 0.01;
    
    const driver = {
      id: driverId,
      name: driverNames[i],
      location: { lat, lon },
      state: "IDLE" as const,
      rating: 4.5 + Math.random() * 0.5,
      idleTime: 0,
      lastUpdate: Date.now(),
    };
    
    driverStore.setDriver(driverId, driver);
    geoIndex.upsertDriver(driverId, lat, lon);
    
    console.log(`Created driver: ${driverNames[i]} (${driverId}) at ${lat}, ${lon}`);
  }
  
  console.log(`Seeded ${driverNames.length} drivers`);
  console.log(`Seed data ready for testing`);
}

seed();
