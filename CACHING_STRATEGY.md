# Advanced Caching Strategy for MyCMC

## 1. Multi-Layer Caching Architecture

### Layer 1: Browser Cache (Client-Side)
- **TTL**: 1-24 hours
- **Items**: Static assets, CSS, JS, images
- **Config**: 
  ```
  Cache-Control: public, max-age=86400, immutable
  ```
- **Benefits**: Reduces bandwidth, faster page loads

### Layer 2: CDN Cache (Cloudflare/CloudFront)
- **TTL**: 1-7 days
- **Items**: Public static assets, API responses (public)
- **Config on nginx**:
  ```nginx
  add_header Cache-Control "public, max-age=604800";
  add_header Surrogate-Control "max-age=604800";
  ```

### Layer 3: Application Cache (Redis)
- **TTL**: 5 minutes - 1 hour
- **Items**: Database queries, reports, user permissions
- **Strategies**:
  - Cache-aside (lazy loading)
  - Cache-through (write-through)
  - Cache-invalidation on write

### Layer 4: Database Cache (PostgreSQL)
- **Index cache**: OS-level page cache
- **Query cache**: Not applicable (PG relies on OS)
- **Materialized Views**: For heavy aggregations

---

## 2. Redis Optimization

### Memory Management
```redis
# Redis Config
maxmemory 512mb
maxmemory-policy allkeys-lru  # LRU eviction: good for query cache
timeout 0
tcp-keepalive 300
```

### Cache Key Patterns
```php
// Reports (1 hour)
cache:reports:{userId}:{range} -> TTL: 3600

// User Permissions (24 hours)
cache:permissions:{userId} -> TTL: 86400

// References (30 days)
cache:references:poles -> TTL: 2592000
cache:references:filieres -> TTL: 2592000

// Announcements (5 minutes)
cache:announcements:{role} -> TTL: 300
```

### Cache Invalidation
```php
// On Write/Update
event('AnnounceDeleted', $announce);
Cache::tags(['announcements', 'role:admin'])->flush();

// Scheduled cleanup
$this->call('cache:prune-expired');
```

---

## 3. Database Query Optimization

### Use Indexes
```sql
-- Frequently filtered columns
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_tickets_status_created ON tickets(status, created_at);
CREATE INDEX idx_students_group_id ON students(group_id);

-- Partial indexes for active records
CREATE INDEX idx_active_users ON users(id) WHERE status = 'active';
```

### Query Caching Strategy
```php
// Cache expensive queries
$students = Cache::remember(
    "group:{$groupId}:students",
    3600,
    fn() => Student::where('group_id', $groupId)->get()
);

// Use select() to fetch only needed columns
$users = User::select(['id', 'name', 'email'])
    ->where('status', 'active')
    ->get();
```

---

## 4. HTTP Caching Headers

### Public Endpoints
```php
return response($data)
    ->header('Cache-Control', 'public, max-age=300')
    ->header('ETag', hash('sha256', json_encode($data)));
```

### Private/User-Specific Data
```php
return response($data)
    ->header('Cache-Control', 'private, max-age=60')
    ->header('Vary', 'Authorization');
```

### No-Cache Endpoints
```php
return response($data)
    ->header('Cache-Control', 'no-store, must-revalidate');
```

---

## 5. Real-Time Cache Invalidation

### Event-Driven Invalidation
```php
class AnnouncementUpdated {
    public function handle(AnnouncementUpdated $event) {
        // Invalidate announcement caches
        Cache::tags(['announcements'])->flush();
        
        // Broadcast to connected clients via WebSocket
        broadcast(new AnnouncementChanged($event->announcement));
    }
}
```

### Scheduled Cache Refresh
```php
// artisan schedule:list
$schedule->command('cache:refresh-reports')
    ->hourly();

$schedule->command('cache:refresh-permissions')
    ->hourlyAt(0);
```

---

## 6. WebSocket Real-Time Updates

### Setup
```bash
npm install --save laravel-echo pusher-js
```

### Broadcasting
```php
// Announce changes in real-time
broadcast(new DashboardUpdated([
    'tickets' => Ticket::count(),
    'users' => User::count(),
]))->toOthers();
```

### Client-Side
```javascript
Echo.channel(`dashboard.admin`)
    .listen('DashboardUpdated', (data) => {
        setMetrics(data);
    });
```

---

## 7. Monitoring & Metrics

### Redis Metrics
```bash
redis-cli INFO stats
redis-cli INFO memory
redis-cli MONITOR  # Watch all commands
```

### Cache Hit Rate
```sql
SELECT 
    (hits / (hits + misses)) * 100 as cache_hit_rate
FROM redis_stats;
```

### Query Performance
```sql
-- Find slow queries
SELECT query, mean_time, calls
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

---

## 8. Policy & Decisions

### What to Cache?
✅ DO cache:
- Database query results (indices, lists)
- API responses (reports, dashboards)
- User permissions & roles
- Static content (announcements, news)
- Authentication tokens (session data)

❌ DON'T cache:
- Real-time data (live counts, websocket)
- No-cache by default (POST responses)
- Sensitive user data (passwords, tokens)
- Frequently changing data (without TTL)

### TTL Guidelines
| Data | TTL | Reason |
|------|-----|--------|
| User Sessions | 1h | Security, activity tracking |
| Reports | 1h | Accuracy, not real-time |
| Permissions | 24h | Rarely change, security acceptable |
| References | 30d | Static master data |
| Announcements | 5m | Moderate freshness |
| Tokens | 1h | Sanctum default |

---

## 9. Implementation Checklist

- [ ] Redis cluster setup (k8s StatefulSet)
- [ ] Cache tagging strategy implemented
- [ ] Cache invalidation on updates
- [ ] Database indexes created
- [ ] Monitoring dashboard (Grafana)
- [ ] Alert rules for cache hit rate < 70%
- [ ] Load test with k6 (cache vs no-cache)
- [ ] Cache warming on application startup
- [ ] Documentation in team wiki

---

## 10. Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| Cache Hit Rate | >80% | Measure after implementation |
| P95 Response Time | <200ms | Measure after caching |
| Database Query Count | <10/request | Monitor per endpoint |
| Redis Memory | <500MB | Set maxmemory limit |
| API Response Time | <100ms (cached) | Baseline existing |
