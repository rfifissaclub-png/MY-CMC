<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class MobileAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_mobile_login_and_me_alias(): void
    {
        $user = User::factory()->create([
            'email' => 'mobile@cmc.local',
            'password' => Hash::make('Password!123'),
        ]);

        $response = $this->postJson('/api/v1/auth/mobile/login', [
            'email' => 'mobile@cmc.local',
            'password' => 'Password!123',
        ])->assertOk();

        $token = $response->json('data.token');
        $this->assertNotEmpty($token);

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'mobile@cmc.local');
    }
}
