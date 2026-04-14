<?php

namespace Tests\Feature;

use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RbacUsersTest extends TestCase
{

    public function test_admin_can_list_users(): void
    {
        $permission = Permission::findOrCreate('users.view', 'web');
        $role = Role::findOrCreate('Admin', 'web');
        $role->givePermissionTo($permission);

        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($role);

        Sanctum::actingAs($admin);

        $this->getJson('/api/v1/users')
            ->assertOk()
            ->assertJsonPath('status', 'success');
    }

    public function test_user_without_permission_gets_403_on_users_list(): void
    {
        $role = Role::findOrCreate('Stagiaire', 'web');

        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);

        Sanctum::actingAs($user);

        $this->getJson('/api/v1/users')
            ->assertForbidden();
    }

    public function test_users_list_supports_filters_sort_and_pagination(): void
    {
        $permission = Permission::findOrCreate('users.view', 'web');
        $role = Role::findOrCreate('Admin', 'web');
        $role->syncPermissions([$permission]);

        $admin = User::factory()->create(['status' => 'active', 'name' => 'ZZ Admin']);
        $admin->assignRole($role);
        User::factory()->create(['status' => 'inactive', 'name' => 'Alice One']);
        User::factory()->create(['status' => 'inactive', 'name' => 'Alice Two']);

        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/v1/users?status=inactive&search=Alice&sort_by=name&sort_dir=asc&per_page=1');
        $response->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.0.status', 'inactive');

        $this->assertCount(1, $response->json('data'));
    }

    public function test_users_list_supports_simple_pagination_mode(): void
    {
        $permission = Permission::findOrCreate('users.view', 'web');
        $role = Role::findOrCreate('Admin', 'web');
        $role->syncPermissions([$permission]);

        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($role);

        User::factory()->count(3)->create(['status' => 'active']);

        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/v1/users?simple=1&per_page=2&sort_by=created_at&sort_dir=desc');
        $response->assertOk()
            ->assertJsonPath('status', 'success');

        $this->assertLessThanOrEqual(2, count($response->json('data')));
    }
}
