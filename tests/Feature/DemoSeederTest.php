<?php

namespace Tests\Feature;

use Database\Seeders\DemoDataSeeder;
use Database\Seeders\RolesPermissionsSeeder;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DemoSeederTest extends TestCase
{

    public function test_demo_seeders_create_required_accounts_and_data(): void
    {
        $this->seed(RolesPermissionsSeeder::class);
        $this->seed(DemoDataSeeder::class);

        $this->assertDatabaseHas('users', ['email' => 'admin@cmc.local', 'status' => 'active']);
        $this->assertDatabaseHas('users', ['email' => 'direction@cmc.local']);
        $this->assertDatabaseHas('users', ['email' => 'chef.pole@cmc.local']);
        $this->assertDatabaseHas('users', ['email' => 'formateur@cmc.local']);
        $this->assertDatabaseHas('users', ['email' => 'stagiaire1@cmc.local']);
        $this->assertDatabaseHas('users', ['email' => 'stagiaire2@cmc.local']);

        $this->assertNotNull(Role::findByName('Admin', 'web'));
        $this->assertDatabaseHas('tickets', ['code' => 'TCK-DEMO-001', 'category' => 'attestation']);
        $this->assertDatabaseHas('announcements', ['title' => 'Bienvenue - session demo']);
        $this->assertDatabaseCount('students', 2);
        $this->assertDatabaseCount('trainers', 1);
    }
}
