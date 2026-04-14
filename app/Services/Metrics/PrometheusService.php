<?php

namespace App\Services\Metrics;

use Prometheus\CollectorRegistry;
use Prometheus\RenderTextFormat;
use Prometheus\Storage\InMemory;
use Prometheus\Storage\Redis;

class PrometheusService
{
    private CollectorRegistry $registry;
    private RenderTextFormat $renderer;

    public function __construct()
    {
        $this->renderer = new RenderTextFormat();
        $this->registry = $this->buildRegistry();
    }

    public function registry(): CollectorRegistry
    {
        return $this->registry;
    }

    public function render(): string
    {
        return $this->renderer->render($this->registry->getMetricFamilySamples());
    }

    public function observeRequest(string $method, string $route, int $status, float $durationSeconds): void
    {
        $namespace = config('prometheus.namespace', 'mycmc');
        $counter = $this->registry->getOrRegisterCounter(
            $namespace,
            'http_requests_total',
            'Total HTTP requests',
            ['method', 'route', 'status']
        );
        $counter->inc([$method, $route, (string) $status]);

        $histogram = $this->registry->getOrRegisterHistogram(
            $namespace,
            'http_request_duration_seconds',
            'HTTP request duration in seconds',
            ['method', 'route', 'status'],
            config('prometheus.histogram_buckets')
        );
        $histogram->observe($durationSeconds, [$method, $route, (string) $status]);
    }

    private function buildRegistry(): CollectorRegistry
    {
        if (config('prometheus.storage') === 'memory') {
            return new CollectorRegistry(new InMemory());
        }

        $redis = config('prometheus.redis');
        $adapter = new Redis([
            'host' => $redis['host'],
            'port' => $redis['port'],
            'password' => $redis['password'],
            'database' => $redis['database'],
            'timeout' => $redis['timeout'],
            'read_timeout' => $redis['read_timeout'],
            'persistent_connections' => $redis['persistent_connections'],
        ]);

        return new CollectorRegistry($adapter);
    }
}
