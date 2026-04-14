<?php

namespace Tests\Feature;

use Tests\TestCase;

class HealthObservabilityTest extends TestCase
{
    public function test_health_endpoint_is_alive(): void
    {
        $response = $this->getJson('/api/v1/health');

        $response->assertOk()
            ->assertHeader('X-Request-Id')
            ->assertHeader('X-Response-Time-Ms')
            ->assertJsonPath('status', 'ok')
            ->assertJsonStructure(['status', 'service', 'timestamp']);
    }

    public function test_ready_endpoint_returns_checks(): void
    {
        $response = $this->getJson('/api/v1/ready');

        $response->assertOk()
            ->assertHeader('X-Request-Id')
            ->assertJsonPath('status', 'ready')
            ->assertJsonStructure([
                'status',
                'timestamp',
                'checks' => [
                    'database' => ['ok'],
                    'cache' => ['ok'],
                    'storage' => ['ok'],
                ],
            ]);
    }
}

