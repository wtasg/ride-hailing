import type { DriverService } from "../services/driver.ts";

type RouteHandler = (req: Request) => Promise<Response>;

export function createDriverRouter(driverService: DriverService): RouteHandler {
  return async (req: Request): Promise<Response> => {
    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;

    if (method === "POST" && path === "/drivers") {
      const body = await req.json();
      const { name, location } = body;

      if (!name || !location) {
        return new Response(JSON.stringify({ error: "Missing required fields" }), { status: 400 });
      }

      const driver = driverService.createDriver(name, location);
      return new Response(JSON.stringify(driver), { status: 201 });
    }

    if (method === "GET" && path.match(/^\/drivers\/[\w-]+$/)) {
      const driverId = path.split("/")[2];
      const driver = driverService.getDriver(driverId);

      if (!driver) {
        return new Response(JSON.stringify({ error: "Driver not found" }), { status: 404 });
      }

      return new Response(JSON.stringify(driver));
    }

    if (method === "POST" && path === "/drivers/location") {
      const body = await req.json();
      const { driverId, location } = body;

      if (!driverId || !location) {
        return new Response(JSON.stringify({ error: "Missing required fields" }), { status: 400 });
      }

      driverService.updateLocation({ driverId, location });
      return new Response(JSON.stringify({ success: true }));
    }

    if (method === "POST" && path === "/drivers/state") {
      const body = await req.json();
      const { driverId, state } = body;

      if (!driverId || !state) {
        return new Response(JSON.stringify({ error: "Missing required fields" }), { status: 400 });
      }

      driverService.setDriverState(driverId, state);
      return new Response(JSON.stringify({ success: true }));
    }

    if (method === "POST" && path.match(/^\/drivers\/[\w-]+\/accept$/)) {
      const driverId = path.split("/")[2];
      const body = await req.json();
      const { rideId } = body;

      return new Response(JSON.stringify({ success: true, driverId, rideId }));
    }

    if (method === "POST" && path.match(/^\/drivers\/[\w-]+\/reject$/)) {
      const driverId = path.split("/")[2];
      const body = await req.json();
      const { rideId } = body;

      return new Response(JSON.stringify({ success: true, driverId, rideId }));
    }

    return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  };
}
