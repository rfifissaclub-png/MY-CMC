<?php

namespace Tests\Feature;

use App\Models\Pole;
use App\Models\User;
use Illuminate\Foundation\Testing\WithFaker;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AcademicSearchTest extends TestCase
{
    use WithFaker;

    public function test_academic_reference_search_filters_results(): void
    {
        $user = User::factory()->create();
        $user->assignRole('Admin');
        Sanctum::actingAs($user);

        Pole::create(['code' => 'IND', 'name' => 'Industrie']);
        Pole::create(['code' => 'AGR', 'name' => 'Agriculture']);

        $this->getJson('/api/v1/poles?q=Industrie&simple=1')
            ->assertOk()
            ->assertJsonPath('data.data.0.name', 'Industrie');
    }
}
