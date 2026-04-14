<?php

namespace Tests\Feature;

use App\Models\CampusResource;
use App\Models\CampusReservation;
use App\Models\User;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CampusReservationsTest extends TestCase
{
    //

    public function test_reservation_workflow(): void
    {
        $role = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'web']);
        $user = User::factory()->create();
        $user->assignRole($role);

        $resource = CampusResource::create([
            'type' => 'room',
            'name' => 'Salle A',
            'code' => 'R-A-' . uniqid(),
            'is_active' => true,
            'created_by' => $user->id,
        ]);

        $payload = [
            'resource_id' => $resource->id,
            'starts_at' => now()->addDay()->format('Y-m-d H:i:s'),
            'ends_at' => now()->addDay()->addHours(2)->format('Y-m-d H:i:s'),
            'purpose' => 'Atelier',
        ];

        $this->actingAs($user);

        $response = $this->postJson('/api/v1/campus/reservations', $payload)->assertStatus(201);
        $reservationId = $response->json('data.id');

        $this->postJson("/api/v1/campus/reservations/{$reservationId}/approve")->assertOk();

        $this->assertEquals('approved', CampusReservation::find($reservationId)->status);
    }
}
