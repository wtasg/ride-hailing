# API Documentation

## Base URL
```
http://localhost:31102
```

## Rider Endpoints

### Request a Ride
```http
POST /rides/request
Content-Type: application/json

{
  "riderId": "rider-123",
  "pickup": { "lat": 40.7128, "lon": -74.006 },
  "dropoff": { "lat": 40.7580, "lon": -73.9855 }
}
```

Response:
```json
{
  "id": "ride-456",
  "riderId": "rider-123",
  "driverId": null,
  "pickup": { "lat": 40.7128, "lon": -74.006 },
  "dropoff": { "lat": 40.7580, "lon": -73.9855 },
  "status": "SEARCHING",
  "createdAt": 1234567890,
  "updatedAt": 1234567890
}
```

### Get Ride by ID
```http
GET /rides/:id
```

### Cancel Ride
```http
POST /rides/:id/cancel
```

### Get Ride by Rider
```http
GET /rides/rider/:riderId
```

## Driver Endpoints

### Create Driver
```http
POST /drivers
Content-Type: application/json

{
  "name": "John Driver",
  "location": { "lat": 40.7128, "lon": -74.006 }
}
```

### Get Driver
```http
GET /drivers/:id
```

### Update Location
```http
POST /drivers/location
Content-Type: application/json

{
  "driverId": "driver-123",
  "location": { "lat": 40.7128, "lon": -74.006 }
}
```

### Update State
```http
POST /drivers/state
Content-Type: application/json

{
  "driverId": "driver-123",
  "state": "IDLE"  // IDLE, ASSIGNED, BUSY, OFFLINE
}
```

### Accept Ride
```http
POST /drivers/:id/accept
Content-Type: application/json

{
  "rideId": "ride-456"
}
```

### Reject Ride
```http
POST /drivers/:id/reject
Content-Type: application/json

{
  "rideId": "ride-456"
}
```

## WebSocket

### Endpoint
```
ws://localhost:31102/ws?channel=rider:{riderId}
```

### Client Messages
```json
{ "type": "subscribe", "channel": "rider:123" }
{ "type": "ride_request", "riderId": "123", "pickup": {...}, "dropoff": {...} }
{ "type": "location_update", "driverId": "123", "location": {...} }
{ "type": "accept_ride", "rideId": "456", "driverId": "123" }
{ "type": "reject_ride", "rideId": "456", "driverId": "123" }
{ "type": "cancel_ride", "rideId": "456" }
```

### Server Messages
```json
{ "type": "ride_created", "ride": {...} }
{ "type": "ride_update", "ride": {...} }
{ "type": "ride_status_update", "status": "ACCEPTED", "driverId": "123" }
```
