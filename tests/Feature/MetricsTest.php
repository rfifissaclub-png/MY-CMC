<?php

namespace Tests\Feature;

use Tests\TestCase;

class MetricsTest extends TestCase
{
    public function test_metrics_endpoint_exposes_prometheus_payload(): void
    {
        $this->get('/api/v1/health')->assertOk();
        $response = $this->get('/metrics');

        $response->assertOk();
        $this->assertStringContainsString(
            'text/plain; version=0.0.4',
            (string) $response->headers->get('Content-Type')
        );
        $response->assertSee('http_requests_total');
        $response->assertSee('http_request_duration_seconds');
    }
}
