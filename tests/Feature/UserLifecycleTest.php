<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class UserLifecycleTest extends TestCase
{

    private function adminWithPermissions(array $permissions): User
    {
        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }
        $role = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'web']);
        $role->syncPermissions($permissions);

        $admin = User::factory()->create([
            'status' => 'active',
            'password' => Hash::make('Str0ng#Pass123'),
        ]);
        $admin->assignRole($role);
        return $admin;
    }

    public function test_admin_can_deactivate_and_reactivate_user(): void
    {
        $admin = $this->adminWithPermissions(['users.deactivate', 'users.reactivate']);
        $target = User::factory()->create(['status' => 'active']);

        $token = $admin->createToken('api')->plainTextToken;

        $this->postJson("/api/v1/users/{$target->id}/deactivate", [], [
            'Authorization' => 'Bearer '.$token,
        ])->assertOk()->assertJsonPath('data.status', 'inactive');

        $target->refresh();
        $this->assertSame('inactive', $target->status);
        $this->assertNotNull($target->deactivated_at);

        $this->postJson("/api/v1/users/{$target->id}/reactivate", [], [
            'Authorization' => 'Bearer '.$token,
        ])->assertOk()->assertJsonPath('data.status', 'active');

        $target->refresh();
        $this->assertSame('active', $target->status);
        $this->assertNull($target->deactivated_at);
    }

    public function test_admin_can_reset_password_and_force_change(): void
    {
        $admin = $this->adminWithPermissions(['users.reset_password']);
        $target = User::factory()->create(['status' => 'active']);
        $token = $admin->createToken('api')->plainTextToken;

        $response = $this->postJson("/api/v1/users/{$target->id}/reset-password", [], [
            'Authorization' => 'Bearer '.$token,
        ])->assertOk();

        $response->assertJsonStructure(['data' => ['temporary_password', 'user' => ['id']]]);
        $this->assertNotEmpty($response->json('data.temporary_password'));

        $target->refresh();
        $this->assertTrue((bool) $target->must_reset_password);
    }

    public function test_user_can_change_password(): void
    {
        $user = User::factory()->create([
            'status' => 'active',
            'password' => Hash::make('OldPass#1234'),
            'must_reset_password' => true,
        ]);

        $token = $user->createToken('api')->plainTextToken;

        $response = $this->postJson('/api/v1/auth/change-password', [
            'current_password' => 'OldPass#1234',
            'new_password' => 'NewPass#9876!',
        ], [
            'Authorization' => 'Bearer '.$token,
        ])->assertOk()->assertJsonPath('message', 'Password updated');

        $user->refresh();
        $this->assertFalse((bool) $user->must_reset_password);
        $this->assertTrue(Hash::check('NewPass#9876!', $user->password));
    }
}
