<?php

namespace Tests\Feature;

use App\Models\Pole;
use App\Models\User;
use Database\Seeders\RolesPermissionsSeeder;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AcademicSimplePaginationTest extends TestCase
{

    public function test_academic_simple_pagination_works(): void
    {
        $this->seed(RolesPermissionsSeeder::class);
        $user = User::factory()->create();
        $user->assignRole('Admin');
        Sanctum::actingAs($user);

        Pole::create(['code' => 'P1', 'name' => 'Pole 1']);
        Pole::create(['code' => 'P2', 'name' => 'Pole 2']);

        $response = $this->getJson('/api/v1/poles?simple=1&per_page=1')
            ->assertOk()
            ->assertJsonPath('status', 'success');

        $data = $response->json('data');
        $this->assertArrayHasKey('next_page_url', $data);
        $this->assertArrayNotHasKey('last_page', $data);
    }
}
