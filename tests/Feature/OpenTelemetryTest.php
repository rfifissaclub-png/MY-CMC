<?php

namespace Tests\Feature;

use Tests\TestCase;

class OpenTelemetryTest extends TestCase
{
    public function test_trace_header_absent_when_disabled(): void
    {
        config(['telemetry.enabled' => false]);

        $response = $this->get('/api/v1/health');

        $response->assertOk();
        $response->assertHeaderMissing('X-Trace-Id');
    }

    public function test_trace_header_present_when_enabled(): void
    {
        config([
            'telemetry.enabled' => true,
            'telemetry.exporter' => 'none',
        ]);

        $response = $this->get('/api/v1/health');

        $response->assertOk();
        $response->assertHeader('X-Trace-Id');
        $this->assertNotEmpty($response->headers->get('X-Trace-Id'));
    }
}

