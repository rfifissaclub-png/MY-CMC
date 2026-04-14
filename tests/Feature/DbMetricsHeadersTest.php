<?php

namespace Tests\Feature;

use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DbMetricsHeadersTest extends TestCase
{

    public function test_db_metrics_headers_are_added_when_enabled(): void
    {
        putenv('DB_METRICS_RESPONSE_HEADERS=true');

        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertHeader('X-DB-Queries')
            ->assertHeader('X-DB-Time-Ms');

        putenv('DB_METRICS_RESPONSE_HEADERS=false');
    }

    public function test_db_metrics_headers_are_added_with_debug_header(): void
    {
        putenv('DB_METRICS_RESPONSE_HEADERS=false');
        putenv('DB_METRICS_DEBUG_HEADER=true');

        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/v1/auth/me', [
            'X-Debug-Metrics' => '1',
        ])
            ->assertOk()
            ->assertHeader('X-DB-Queries')
            ->assertHeader('X-DB-Time-Ms');
    }
}
