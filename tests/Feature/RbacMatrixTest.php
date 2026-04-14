<?php

namespace Tests\Feature;

use Database\Seeders\RolesPermissionsSeeder;
use Spatie\Permission\PermissionRegistrar;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RbacMatrixTest extends TestCase
{

    public function test_roles_permissions_matrix_matches_expected_defaults(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();
        $this->seed(RolesPermissionsSeeder::class);
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $this->assertRoleHasPermissions('Direction', [
            'users.view',
            'announcements.view',
            'tickets.view',
            'audit.view',
        ]);

        $this->assertRoleHasPermissions('Chef de pole', [
            'attendance.view',
            'grades.update',
            'tickets.update',
        ]);

        $this->assertRoleHasPermissions('Formateur', [
            'attendance.create',
            'grades.create',
            'documents.create',
        ]);

        $this->assertRoleHasPermissions('Stagiaire', [
            'tickets.create',
            'documents.view',
        ]);

        $this->assertFalse(
            Role::findByName('Stagiaire', 'web')->hasPermissionTo('announcements.view')
        );
    }

    private function assertRoleHasPermissions(string $roleName, array $permissions): void
    {
        $role = Role::findByName($roleName, 'web');
        foreach ($permissions as $permission) {
            $this->assertTrue(
                $role->hasPermissionTo($permission),
                sprintf('Role %s should have permission %s', $roleName, $permission)
            );
        }
    }
}
