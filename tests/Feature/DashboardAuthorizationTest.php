<?php

namespace Tests\Feature;

use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DashboardAuthorizationTest extends TestCase
{
    public function test_stagiaire_cannot_access_admin_dashboard(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole(Role::findOrCreate('Stagiaire', 'web'));
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/dashboards/admin')->assertForbidden();
    }

    public function test_stagiaire_can_access_stagiaire_dashboard(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole(Role::findOrCreate('Stagiaire', 'web'));
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/dashboards/stagiaire')->assertOk()->assertJsonPath('status', 'success');
    }

    public function test_admin_can_access_direction_dashboard(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole(Role::findOrCreate('Admin', 'web'));
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/dashboards/direction')->assertOk();
    }
}
