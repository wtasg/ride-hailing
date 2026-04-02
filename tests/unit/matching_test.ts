import { createInMemoryDriverStore } from "../../packages/matching-engine/mod.ts";
import { assertEquals, assert } from "@std/assert";

Deno.test("DriverStore - compareAndSet atomic", () => {
  const store = createInMemoryDriverStore();
  
  store.setDriver("driver-1", {
    id: "driver-1",
    name: "Test Driver",
    location: { lat: 40.7128, lon: -74.006 },
    state: "IDLE",
    rating: 5.0,
    idleTime: 0,
    lastUpdate: Date.now(),
  });
  
  const success = store.compareAndSet("driver-1", "IDLE", "ASSIGNED");
  
  assertEquals(success, true);
  
  const driver = store.getDriver("driver-1");
  assertEquals(driver?.state, "ASSIGNED");
});

Deno.test("DriverStore - compareAndSet fails on wrong state", () => {
  const store = createInMemoryDriverStore();
  
  store.setDriver("driver-1", {
    id: "driver-1",
    name: "Test Driver",
    location: { lat: 40.7128, lon: -74.006 },
    state: "BUSY",
    rating: 5.0,
    idleTime: 0,
    lastUpdate: Date.now(),
  });
  
  const success = store.compareAndSet("driver-1", "IDLE", "ASSIGNED");
  
  assertEquals(success, false);
  
  const driver = store.getDriver("driver-1");
  assertEquals(driver?.state, "BUSY");
});

Deno.test("DriverStore - compareAndSet reverts on reject", () => {
  const store = createInMemoryDriverStore();
  
  store.setDriver("driver-1", {
    id: "driver-1",
    name: "Test Driver",
    location: { lat: 40.7128, lon: -74.006 },
    state: "ASSIGNED",
    rating: 5.0,
    idleTime: 0,
    lastUpdate: Date.now(),
  });
  
  const reverted = store.compareAndSet("driver-1", "ASSIGNED", "IDLE");
  
  assertEquals(reverted, true);
  
  const driver = store.getDriver("driver-1");
  assertEquals(driver?.state, "IDLE");
});
