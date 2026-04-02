import type { RideService } from "../services/ride.ts";
import type { DriverService } from "../services/driver.ts";

type RouteHandler = (req: Request) => Promise<Response>;

export function createRideRouter(rideService: RideService): RouteHandler {
  return async (req: Request): Promise<Response> => {
    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;

    if (method === "POST" && path === "/rides/request") {
      const body = await req.json();
      const { riderId, pickup, dropoff } = body;

      if (!riderId || !pickup || !dropoff) {
        return new Response(JSON.stringify({ error: "Missing required fields" }), { status: 400 });
      }

      const ride = await rideService.requestRide({ riderId, pickup, dropoff });
      return new Response(JSON.stringify(ride), { status: 201 });
    }

    if (method === "GET" && path.match(/^\/rides\/[\w-]+$/)) {
      const rideId = path.split("/")[2];
      const ride = rideService.getRide(rideId);

      if (!ride) {
        return new Response(JSON.stringify({ error: "Ride not found" }), { status: 404 });
      }

      return new Response(JSON.stringify(ride));
    }

    if (method === "POST" && path.match(/^\/rides\/[\w-]+\/cancel$/)) {
      const rideId = path.split("/")[2];
      const success = rideService.cancelRide(rideId);

      if (!success) {
        return new Response(JSON.stringify({ error: "Ride not found" }), { status: 404 });
      }

      return new Response(JSON.stringify({ success: true }));
    }

    if (method === "GET" && path.match(/^\/rides\/rider\/[\w-]+$/)) {
      const riderId = path.split("/")[3];
      const ride = rideService.getRideByRider(riderId);

      if (!ride) {
        return new Response(JSON.stringify({ error: "No active ride found" }), { status: 404 });
      }

      return new Response(JSON.stringify(ride));
    }

    return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  };
}
