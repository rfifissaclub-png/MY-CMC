<?php

namespace Tests\Feature;

use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ReportsProfileTest extends TestCase
{
    public function test_reports_dashboard_includes_profile_when_debug_header_set(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $response = $this->getJson('/api/v1/reports/dashboard/global', [
            'X-Debug-Reports' => '1',
        ])->assertOk();

        $response->assertJsonPath('status', 'success');
        $this->assertIsArray($response->json('data.profile'));
        $this->assertNotNull($response->json('data.profile_total_ms'));
    }

    public function test_reports_dashboard_omits_profile_by_default(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $response = $this->getJson('/api/v1/reports/dashboard/global')->assertOk();

        $this->assertNull($response->json('data.profile'));
        $this->assertNull($response->json('data.profile_total_ms'));
    }
}
