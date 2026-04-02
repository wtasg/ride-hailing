import { createGeoIndex } from "../../packages/geo-index/mod.ts";
import { assertEquals, assertExists } from "@std/assert";

Deno.test("GeoIndex - upsert and find nearby", () => {
  const geoIndex = createGeoIndex();
  
  geoIndex.upsertDriver("driver-1", 40.7128, -74.006);
  geoIndex.upsertDriver("driver-2", 40.7130, -74.008);
  
  const nearby = geoIndex.findNearby(40.7128, -74.006, 5);
  
  assertEquals(nearby.length >= 1, true);
  assertEquals(nearby.includes("driver-1"), true);
});

Deno.test("GeoIndex - remove driver", () => {
  const geoIndex = createGeoIndex();
  
  geoIndex.upsertDriver("driver-1", 40.7128, -74.006);
  geoIndex.removeDriver("driver-1");
  
  const nearby = geoIndex.findNearby(40.7128, -74.006, 5);
  
  assertEquals(nearby.includes("driver-1"), false);
});

Deno.test("GeoIndex - cell transition", () => {
  const geoIndex = createGeoIndex();
  
  geoIndex.upsertDriver("driver-1", 40.7128, -74.006);
  geoIndex.upsertDriver("driver-1", 40.7200, -74.0100);
  
  const nearby = geoIndex.findNearby(40.7200, -74.0100, 5);
  
  assertEquals(nearby.includes("driver-1"), true);
});
