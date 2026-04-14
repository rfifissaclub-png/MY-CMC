<?php

namespace Tests\Feature;

use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SettingsMatrixTest extends TestCase
{

    public function test_permissions_matrix_returns_roles_for_admin(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole(Role::findOrCreate('Admin', 'web'));
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/settings/permissions-matrix')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonStructure(['data']);
    }

    public function test_permissions_matrix_forbidden_for_non_admin(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole(Role::findOrCreate('Stagiaire', 'web'));
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/settings/permissions-matrix')
            ->assertForbidden();
    }
}
