import { createGeoIndex } from "../../packages/geo-index/mod.ts";
import {
  createInMemoryDriverStore,
  createMatchingEngine,
} from "../../packages/matching-engine/mod.ts";
import { createRideService } from "./services/ride.ts";
import { createDriverService } from "./services/driver.ts";
import { createRideRouter } from "./routes/rides.ts";
import { createDriverRouter } from "./routes/drivers.ts";
import { handleWebSocket } from "./realtime/ws.ts";

export function createApp(): (req: Request) => Promise<Response> {
  const geoIndex = createGeoIndex();
  const driverStore = createInMemoryDriverStore();

  const matchingEngine = createMatchingEngine(driverStore, {
    maxCandidates: 10,
    dispatchTimeoutMs: 5000,
    geoIndex,
  });

  const rideService = createRideService(geoIndex, driverStore, matchingEngine);
  const driverService = createDriverService(geoIndex, driverStore);

  const rideRouter = createRideRouter(rideService);
  const driverRouter = createDriverRouter(driverService);

  return async function handleRequest(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;

    if (path === "/ws" && req.method === "GET") {
      const { socket } = Deno.upgradeWebSocket(req);
      return handleWebSocket(socket, rideService, driverService);
    }

    if (path.startsWith("/rides")) {
      return rideRouter(req);
    }

    if (path.startsWith("/drivers")) {
      return driverRouter(req);
    }

    return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  };
}
