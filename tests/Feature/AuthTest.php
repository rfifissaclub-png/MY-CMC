<?php

namespace Tests\Feature;

use App\Models\User;
use Laravel\Sanctum\PersonalAccessToken;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthTest extends TestCase
{
    public function test_can_login_and_get_token(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('Str0ng#Pass123'),
            'status' => 'active',
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'Str0ng#Pass123',
        ]);

        $response->assertStatus(200)->assertJsonStructure(['data' => ['token', 'user' => ['id', 'email']]]);
    }

    public function test_can_logout_all_tokens(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('Str0ng#Pass123'),
            'status' => 'active',
        ]);

        $tokenA = $user->createToken('a')->plainTextToken;
        $user->createToken('b');

        $this->postJson('/api/v1/auth/logout-all', [], [
            'Authorization' => 'Bearer '.$tokenA,
        ])->assertOk()->assertJsonPath('message', 'All tokens revoked');

        $this->assertSame(
            0,
            PersonalAccessToken::query()
                ->where('tokenable_type', User::class)
                ->where('tokenable_id', $user->id)
                ->count()
        );
    }

    public function test_can_rotate_current_token(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('Str0ng#Pass123'),
            'status' => 'active',
        ]);

        $token = $user->createToken('old')->plainTextToken;

        $response = $this->postJson('/api/v1/auth/rotate-token', [], [
            'Authorization' => 'Bearer '.$token,
        ]);

        $response->assertOk()
            ->assertJsonPath('message', 'Token rotated')
            ->assertJsonStructure(['data' => ['token']]);

        $this->assertSame(
            1,
            PersonalAccessToken::query()
                ->where('tokenable_type', User::class)
                ->where('tokenable_id', $user->id)
                ->count()
        );
    }
}
