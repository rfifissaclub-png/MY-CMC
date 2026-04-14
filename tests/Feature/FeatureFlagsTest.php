<?php

namespace Tests\Feature;

use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FeatureFlagsTest extends TestCase
{
    public function test_tickets_routes_disabled_when_flag_off(): void
    {
        config(['features.tickets' => false]);
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/v1/tickets')->assertStatus(404);
    }

    public function test_analytics_routes_disabled_when_flag_off(): void
    {
        config(['features.analytics' => false]);
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/v1/reports/dashboard/global')->assertStatus(404);
    }

    public function test_attestations_routes_disabled_when_flag_off(): void
    {
        config(['features.attestations' => false]);
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/v1/tickets/1/attestation')->assertStatus(404);
    }
}
