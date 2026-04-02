# Architecture Decisions

## 1. Grid-Based Geo Index

**Decision:** Use 500m grid cells instead of geohash

**Pros:**
- O(1) updates when driver moves within cell
- Simple implementation
- Predictable cell boundaries
- Easy to expand search radius in cell increments

**Cons:**
- Less precise than geohash
- Distance calculations at cell edges less accurate

**Selected:** Grid-based for simplicity and O(1) updates

## 2. Matching Strategy

**Decision:** Dispatch to top 3-5 drivers in parallel, first accept wins

**Pros:**
- Reduces wait time for riders
- Increases acceptance probability
- Fair distribution across drivers

**Cons:**
- More complex state management
- Potential for race conditions (handled with atomic CAS)

**Selected:** Parallel dispatch with 5-second timeout

## 3. Concurrency Control

**Decision:** Atomic compare-and-swap on driver state

**Implementation:**
```typescript
if (driver.state === "IDLE") {
  driver.state = "ASSIGNED";
}
```

**Pros:**
- Simple to implement
- No locks needed
- Extensible to Redis SETNX

**Cons:**
- Requires careful state transitions
- No queuing

**Selected:** CAS for simplicity and Redis readiness

## 4. WebSocket Architecture

**Decision:** Channel-based subscription per rider/driver

**Pros:**
- Easy to scale per channel
- Simple broadcast implementation
- Works with Redis pub/sub

**Cons:**
- Channel per user can exhaust connections under load

**Selected:** Channel-based with Redis adapter ready

## 5. Backend Framework

**Decision:** Native Deno HTTP server

**Pros:**
- No external dependencies
- Native WebSocket support
- TypeScript first
- Better performance than Oak (which doesn't export properly)

**Cons:**
- Manual routing
- No middleware framework

**Selected:** Native HTTP for minimal dependencies

## 6. Frontend State

**Decision:** Zustand for state management

**Pros:**
- Minimal boilerplate
- Type-safe
- Works well with React 19
- No context provider wrapping

**Selected:** Zustand for simplicity

## 7. Database

**Decision:** In-memory store for prototype, PostgreSQL ready

**Rationale:**
- In-memory for fast development
- PostgreSQL schema defined in docker-compose
- Easy migration path

**Selected:** In-memory with PostgreSQL docker ready
