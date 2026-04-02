import type { RideService } from "../services/ride.ts";
import type { DriverService } from "../services/driver.ts";

const wsConnections = new Map<string, Set<WebSocket>>();

function broadcast(channel: string, message: object): void {
  const connections = wsConnections.get(channel);
  if (connections) {
    const msg = JSON.stringify(message);
    for (const ws of connections) {
      ws.send(msg);
    }
  }
}

export function handleWebSocket(
  socket: WebSocket,
  rideService: RideService,
  driverService: DriverService
): Response {
  const url = new URL("ws://localhost");
  const channel = "default";

  if (!wsConnections.has(channel)) {
    wsConnections.set(channel, new Set());
  }
  wsConnections.get(channel)!.add(socket);

  socket.onopen = () => {
    console.log(`WebSocket connected: ${channel}`);
  };

  socket.onmessage = async (event) => {
    try {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case "subscribe": {
          const { channel: subChannel } = data;
          if (!wsConnections.has(subChannel)) {
            wsConnections.set(subChannel, new Set());
          }
          wsConnections.get(subChannel)!.add(socket);
          break;
        }
        
        case "ride_request": {
          const ride = await rideService.requestRide({
            riderId: data.riderId,
            pickup: data.pickup,
            dropoff: data.dropoff,
          });
          socket.send(JSON.stringify({ type: "ride_created", ride }));
          broadcast(`rider:${data.riderId}`, { type: "ride_update", ride });
          break;
        }
        
        case "location_update": {
          driverService.updateLocation({
            driverId: data.driverId,
            location: data.location,
          });
          break;
        }
        
        case "accept_ride": {
          const success = rideService.acceptRide(data.rideId, data.driverId);
          if (success) {
            const ride = rideService.getRide(data.rideId);
            if (ride) {
              broadcast(`rider:${ride.riderId}`, { 
                type: "ride_status_update", 
                status: "ACCEPTED",
                driverId: data.driverId,
              });
            }
          }
          break;
        }
        
        case "reject_ride": {
          rideService.rejectRide(data.rideId, data.driverId);
          break;
        }
        
        case "cancel_ride": {
          rideService.cancelRide(data.rideId);
          break;
        }
      }
    } catch (error) {
      console.error("WebSocket message error:", error);
    }
  };

  socket.onclose = () => {
    console.log(`WebSocket disconnected: ${channel}`);
    const connections = wsConnections.get(channel);
    if (connections) {
      connections.delete(socket);
      if (connections.size === 0) {
        wsConnections.delete(channel);
      }
    }
  };

  socket.onerror = (error) => {
    console.error("WebSocket error:", error);
  };

  return new Response(null, { status: 101 });
}
