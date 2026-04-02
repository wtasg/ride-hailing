#!/usr/bin/env -S deno run --allow-all

import { createGeoIndex } from "../packages/geo-index/mod.ts";
import { createInMemoryDriverStore, createMatchingEngine } from "../packages/matching-engine/mod.ts";

const BASE_LAT = 40.7128;
const BASE_LON = -74.006;
const NUM_DRIVERS = 50;
const NUM_RIDERS = 10;

async function loadTest() {
  console.log("Running load test...");
  console.log(`Simulating ${NUM_DRIVERS} drivers and ${NUM_RIDERS} riders`);
  
  const geoIndex = createGeoIndex();
  const driverStore = createInMemoryDriverStore();
  
  console.log("Creating drivers...");
  for (let i = 0; i < NUM_DRIVERS; i++) {
    const driverId = crypto.randomUUID();
    const lat = BASE_LAT + (Math.random() - 0.5) * 0.05;
    const lon = BASE_LON + (Math.random() - 0.5) * 0.05;
    
    const driver = {
      id: driverId,
      name: `Driver ${i}`,
      location: { lat, lon },
      state: "IDLE" as const,
      rating: 4.0 + Math.random(),
      idleTime: 0,
      lastUpdate: Date.now(),
    };
    
    driverStore.setDriver(driverId, driver);
    geoIndex.upsertDriver(driverId, lat, lon);
  }
  
  console.log("Testing geo index queries...");
  const start = Date.now();
  const nearby = geoIndex.findNearby(BASE_LAT, BASE_LON, 10);
  const duration = Date.now() - start;
  
  console.log(`Found ${nearby.length} nearby drivers in ${duration}ms`);
  
  console.log("Testing matching engine...");
  const matchingEngine = createMatchingEngine(driverStore, {
    maxCandidates: 10,
    dispatchTimeoutMs: 5000,
    geoIndex,
  });
  
  let accepted = 0;
  matchingEngine.findAndDispatch(
    crypto.randomUUID(),
    { lat: BASE_LAT, lon: BASE_LON },
    (candidates) => console.log(`Found ${candidates.length} candidates`),
    (driverId) => { accepted++; console.log(`Driver ${driverId} accepted`); },
    () => console.log("Matching timeout")
  );
  
  await new Promise(r => setTimeout(r, 6000));
  console.log(`Load test complete. Accepted: ${accepted}`);
}

if (import.meta.main) {
  await loadTest();
}
