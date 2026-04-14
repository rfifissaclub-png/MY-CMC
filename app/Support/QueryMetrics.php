<?php

namespace App\Support;

use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Support\Facades\Log;

class QueryMetrics
{
    private int $count = 0;
    private float $totalMs = 0.0;
    private int $slowCount = 0;
    private float $slowThresholdMs;
    private bool $logQueries;
    private bool $logBindings;

    public function __construct()
    {
        $this->slowThresholdMs = (float) env('DB_SLOW_QUERY_MS', 120);
        $this->logQueries = (bool) env('DB_LOG_QUERIES', false);
        $this->logBindings = (bool) env('DB_LOG_BINDINGS', false);
    }

    public function reset(): void
    {
        $this->count = 0;
        $this->totalMs = 0.0;
        $this->slowCount = 0;
    }

    public function record(QueryExecuted $event): void
    {
        $this->count++;
        $this->totalMs += $event->time;

        if ($event->time < $this->slowThresholdMs) {
            return;
        }

        $this->slowCount++;

        $payload = [
            'time_ms' => $event->time,
            'connection' => $event->connectionName,
        ];

        if ($this->logQueries) {
            $payload['sql'] = $event->sql;
        }
        if ($this->logBindings) {
            $payload['bindings'] = $event->bindings;
        }

        Log::channel('metrics')->warning('db_slow_query', $payload);
    }

    public function summary(): array
    {
        return [
            'db_queries' => $this->count,
            'db_time_ms' => (int) round($this->totalMs),
            'db_slow_queries' => $this->slowCount,
        ];
    }
}
