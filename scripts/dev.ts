#!/usr/bin/env -S deno run --allow-all

import { createGeoIndex } from "../packages/geo-index/mod.ts";
import { createInMemoryDriverStore, createMatchingEngine } from "../packages/matching-engine/mod.ts";

async function startDev() {
  console.log("Starting development environment...");
  
  console.log("Initializing geo index...");
  const geoIndex = createGeoIndex();
  
  console.log("Initializing driver store...");
  const driverStore = createInMemoryDriverStore();
  
  console.log("Initializing matching engine...");
  const matchingEngine = createMatchingEngine(driverStore, {
    maxCandidates: 10,
    dispatchTimeoutMs: 5000,
    geoIndex,
  });
  
  console.log("All services initialized.");
  console.log("Backend running on http://localhost:31102");
  console.log("Frontend should be started separately: cd apps/web && npm run dev");
}

startDev();
