# Scaling Strategy

## Current Bottlenecks

### 1. Geo Index
- In-memory Map-based implementation
- Single-threaded access
- No persistence

**Mitigation:**
- Plug in Redis for distributed geo index
- Use Redis Geospatial commands (GEOADD, GEORADIUS)
- Implement read replicas for query heavy loads

### 2. Driver Store
- In-memory Map
- No horizontal scaling
- Single point of failure

**Mitigation:**
- Migrate to PostgreSQL with connection pooling
- Use Redis for hot driver state
- Implement driver shard by region/geohash

### 3. Matching Engine
- Centralized matching
- Timeout: 5 seconds
- Single assignment logic

**Mitigation:**
- Add matching workers per region
- Use message queue (Redis pub/sub, Kafka)
- Implement eventual consistency

### 4. WebSocket Connections
- Channel-based broadcasting
- Memory per connection

**Mitigation:**
- Use connection pooling (Socket.io with Redis adapter)
- Implement connection offloading to edge
- Rate limiting per channel

## Horizontal Scaling Plan

### Tier 1: Stateless API Servers
- Deploy multiple Deno instances behind load balancer
- Share driver/ride state via Redis
- Session affinity not required

### Tier 2: Sharding by Region
- Partition by geohash prefix
- Each shard handles its region
- Cross-region rides handled by routing layer

### Tier 3: Event-Driven Architecture
- Ride requests published to Kafka
- Matching workers consume and process
- Results published back

## Performance Targets

| Metric | Target |
|--------|--------|
| Matching latency | < 2 seconds |
| Driver location update | < 100ms |
| WebSocket message delivery | < 50ms |
| API p99 latency | < 200ms |

## Monitoring

- Request latency histograms
- Driver state transitions
- Matching success/failure rates
- WebSocket connection count
