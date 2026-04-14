<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function login(array $data): array
    {
        $user = User::where('email', $data['email'])->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => ['Invalid credentials']]);
        }
        if ($user->status != 'active' || $user->deactivated_at !== null) {
            throw ValidationException::withMessages(['email' => ['Account inactive']]);
        }
        $user->update(['last_login_at' => now()]);
        return [
            'user' => $user,
            'token' => $user->createToken('api')->plainTextToken,
        ];
    }

    public function rotateToken(User $user, ?int $currentTokenId = null): string
    {
        if ($currentTokenId) {
            $user->tokens()->where('id', $currentTokenId)->delete();
        }

        return $user->createToken('api')->plainTextToken;
    }

    public function logoutAll(User $user): void
    {
        $user->tokens()->delete();
    }

    /**
     * Création de compte depuis le portail public.
     *
     * @return array{user: User, token: ?string, pending_approval: bool}
     */
    public function register(array $data): array
    {
        $requiresApproval = (bool) config('features.registration_requires_approval', false);
        $status = $requiresApproval ? 'inactive' : 'active';

        $roleName = (string) config('features.registration_default_role', 'Stagiaire');
        if (! Role::query()->where('name', $roleName)->where('guard_name', 'web')->exists()) {
            $roleName = 'Stagiaire';
        }

        $user = User::query()->create([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'password' => Hash::make($data['password']),
            'status' => $status,
        ]);

        $user->assignRole($roleName);

        if ($status !== 'active') {
            return [
                'user' => $user->fresh(),
                'token' => null,
                'pending_approval' => true,
            ];
        }

        $user->update(['last_login_at' => now()]);

        return [
            'user' => $user->fresh(),
            'token' => $user->createToken('api')->plainTextToken,
            'pending_approval' => false,
        ];
    }
}
