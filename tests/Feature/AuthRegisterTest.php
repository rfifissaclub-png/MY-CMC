<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\Config;
use Tests\TestCase;

class AuthRegisterTest extends TestCase
{
    public function test_register_creates_user_with_stagiaire_role_and_returns_token(): void
    {
        Config::set('features.registration', true);
        Config::set('features.registration_requires_approval', false);

        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Nouveau Stagiaire',
            'email' => 'nouveau.stagiaire@example.test',
            'phone' => null,
            'password' => 'Str0ng#Pass99',
            'password_confirmation' => 'Str0ng#Pass99',
            'accept_terms' => true,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('status', 'success')
            ->assertJsonStructure(['data' => ['token', 'user' => ['id', 'email', 'roles']]]);

        $user = User::query()->where('email', 'nouveau.stagiaire@example.test')->first();
        $this->assertNotNull($user);
        $this->assertSame('active', $user->status);
        $this->assertTrue($user->hasRole('Stagiaire'));
    }

    public function test_register_returns_pending_when_approval_required(): void
    {
        Config::set('features.registration', true);
        Config::set('features.registration_requires_approval', true);

        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'En attente',
            'email' => 'pending.user@example.test',
            'password' => 'Str0ng#Pass88',
            'password_confirmation' => 'Str0ng#Pass88',
            'accept_terms' => true,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.pending_approval', true);

        $user = User::query()->where('email', 'pending.user@example.test')->first();
        $this->assertNotNull($user);
        $this->assertSame('inactive', $user->status);
    }

    public function test_register_forbidden_when_feature_disabled(): void
    {
        Config::set('features.registration', false);

        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'X',
            'email' => 'x@example.test',
            'password' => 'Str0ng#Pass77',
            'password_confirmation' => 'Str0ng#Pass77',
            'accept_terms' => true,
        ]);

        $response->assertStatus(403);
    }
}
