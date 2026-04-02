import { assert, assertEquals } from "@std/assert";
import { createApp } from "../../apps/server/app.ts";

Deno.test("Integration - Full ride lifecycle", async () => {
  const port = 32102;
  const abortController = new AbortController();
  const server = Deno.serve(
    { port, signal: abortController.signal, onListen() {} },
    createApp(),
  );
  const baseUrl = `http://localhost:${port}`;

  try {
    const driverRes = await fetch(`${baseUrl}/drivers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Driver",
        location: { lat: 40.7128, lon: -74.006 },
      }),
    });

    const driver = await driverRes.json();
    assertEquals(driverRes.status, 201);
    assertEquals(typeof driver.id, "string");

    const rideRes = await fetch(`${baseUrl}/rides/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        riderId: "rider-1",
        pickup: { lat: 40.7128, lon: -74.006 },
        dropoff: { lat: 40.7580, lon: -73.9855 },
      }),
    });

    const ride = await rideRes.json();
    assertEquals(rideRes.status, 201);
    assert(
      ride.status === "SEARCHING" || ride.status === "DRIVER_ASSIGNED",
      `unexpected ride status: ${ride.status}`,
    );

    const getRes = await fetch(`${baseUrl}/rides/${ride.id}`);
    const getRide = await getRes.json();
    assertEquals(getRes.status, 200);
    assertEquals(getRide.id, ride.id);

    const cancelRes = await fetch(`${baseUrl}/rides/${ride.id}/cancel`, {
      method: "POST",
    });
    await cancelRes.json();
    assertEquals(cancelRes.status, 200);
  } finally {
    abortController.abort();
    await server.finished;
  }
});
