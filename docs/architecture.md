# Architecture

## System Overview

This is a scalable ride-hailing system with a modern tech stack:

- **Backend**: Deno 2.x with native HTTP server
- **Frontend**: React 19 with TailwindCSS and Zustand
- **Database**: PostgreSQL 18 (Docker)
- **Realtime**: WebSockets

## Core Components

### Geo Index (`packages/geo-index`)
- Grid-based spatial indexing (500m cells)
- O(1) driver updates
- Fast nearby driver search
- Memory-first design, pluggable to Redis

### Matching Engine (`packages/matching-engine`)
- Finds nearby drivers using geo index
- Ranks by distance, rating, idle time
- Dispatches to top 3-5 drivers in parallel
- 5-second timeout for driver response
- **Concurrency control**: Atomic state transitions ensure single assignment per driver

### Backend (`apps/server`)
- Native Deno HTTP server on port 31102
- RESTful API routes for rides and drivers
- WebSocket endpoint for realtime updates

### Frontend (`apps/web`)
- React 19 with Zustand for state management
- Rider and Driver views
- WebSocket integration for live updates

## Data Flow

1. Rider requests ride via API or WebSocket
2. Backend queries geo index for nearby drivers
3. Matching engine ranks and dispatches to top candidates
4. Drivers receive offer via WebSocket
5. First driver to accept wins
6. Ride status updates broadcast to rider

## Scalability Considerations

- **Stateless backend**: Ready for horizontal scaling
- **Geo sharding**: By geohash prefix or region
- **TTL eviction**: Stale drivers removed after 10s inactivity
- **Connection pooling**: WebSocket connections per channel
