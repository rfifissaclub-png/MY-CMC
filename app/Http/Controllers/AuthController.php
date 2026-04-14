<?php

namespace App\Http\Controllers;

use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\ChangePasswordRequest;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\ResetPasswordWithTokenRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\AuthService;
use App\Services\SecurityMonitor;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;

class AuthController extends Controller
{
    use ApiResponse;

    public function __construct(private AuthService $authService, private SecurityMonitor $securityMonitor)
    {
    }

    public function login(LoginRequest $request)
    {
        try {
            $payload = $this->authService->login($request->validated());

            // Monitor successful login
            $this->securityMonitor->detectAnomalousLogin($payload['user'], $request);

            Auth::guard('web')->login($payload['user']);
            if ($request->hasSession()) {
                $request->session()->regenerate();
            }

            return $this->success([
                'token' => $payload['token'],
                'user' => new UserResource($payload['user']->load('roles')),
            ], 'Logged in');
        } catch (\Illuminate\Validation\ValidationException $e) {
            // Monitor failed login attempt
            $this->securityMonitor->recordFailedAttempt($request->ip(), 'login');
            $this->securityMonitor->logSuspiciousActivity('login_failed', [
                'email' => $request->email ?? 'unknown',
                'ip' => $request->ip(),
            ], $request);

            throw $e;
        }
    }

    /**
     * Inscription portail (si FEATURE_REGISTRATION). Compte actif immédiat ou en attente selon REGISTRATION_REQUIRES_APPROVAL.
     */
    public function register(RegisterRequest $request)
    {
        if (! config('features.registration', false)) {
            return $this->error('Registration is disabled.', 403);
        }

        $payload = $this->authService->register($request->validated());
        $user = $payload['user']->load('roles');

        if (! empty($payload['token'])) {
            Auth::guard('web')->login($user);
            if ($request->hasSession()) {
                $request->session()->regenerate();
            }

            return $this->success([
                'token' => $payload['token'],
                'user' => new UserResource($user),
                'pending_approval' => false,
            ], 'Registered', 201);
        }

        return $this->success([
            'token' => null,
            'user' => new UserResource($user),
            'pending_approval' => true,
        ], 'Registration pending approval', 201);
    }

    public function mobileLogin(LoginRequest $request)
    {
        $payload = $this->authService->login($request->validated());

        return $this->success([
            'token' => $payload['token'],
            'user' => new UserResource($payload['user']->load('roles')),
        ], 'Logged in');
    }

    public function logout(Request $request)
    {
        $token = $request->user()->currentAccessToken();
        if ($token) {
            $token->delete();
        }
        Auth::guard('web')->logout();
        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }
        return $this->success(null, 'Logged out');
    }

    public function mobileLogout(Request $request)
    {
        $token = $request->user()->currentAccessToken();
        if ($token) {
            $token->delete();
        }
        return $this->success(null, 'Logged out');
    }

    public function logoutAll(Request $request)
    {
        $this->authService->logoutAll($request->user());
        return $this->success(null, 'All tokens revoked');
    }

    public function rotateToken(Request $request)
    {
        $currentToken = $request->user()->currentAccessToken();
        $token = $this->authService->rotateToken($request->user(), $currentToken?->id);

        return $this->success(['token' => $token], 'Token rotated');
    }

    public function me(Request $request)
    {
        return $this->success(new UserResource($request->user()->load('roles')));
    }

    public function changePassword(ChangePasswordRequest $request)
    {
        $user = $request->user();

        if (!Hash::check($request->input('current_password'), $user->password)) {
            return $this->error('Current password is invalid', 422);
        }

        $user->update([
            'password' => Hash::make($request->input('new_password')),
            'must_reset_password' => false,
        ]);

        $user->tokens()->delete();
        $token = $user->createToken('api')->plainTextToken;

        return $this->success([
            'token' => $token,
            'user' => new UserResource($user->load('roles')),
        ], 'Password updated');
    }

    /**
     * Demande de lien de reinitialisation (reponse identique que l'email existe ou non).
     */
    public function forgotPassword(ForgotPasswordRequest $request)
    {
        $email = $request->validated()['email'];

        $user = User::where('email', $email)->first();
        if ($user && ($user->status !== 'active' || $user->trashed())) {
            return $this->success(null, 'If an account exists for this email, you will receive reset instructions.');
        }

        Password::broker('users')->sendResetLink(['email' => $email]);

        return $this->success(null, 'If an account exists for this email, you will receive reset instructions.');
    }

    /**
     * Reinitialisation du mot de passe via token (email), puis session API.
     */
    public function resetPasswordWithToken(ResetPasswordWithTokenRequest $request)
    {
        $credentials = $request->only('email', 'password', 'password_confirmation', 'token');

        $status = Password::broker('users')->reset(
            $credentials,
            function (User $user, string $password) {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'must_reset_password' => false,
                ])->save();
                $user->tokens()->delete();
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            $message = match ($status) {
                Password::INVALID_TOKEN, Password::INVALID_USER => 'This password reset link is invalid or has expired.',
                Password::RESET_THROTTLED => 'Please wait before requesting another reset.',
                default => 'Unable to reset password.',
            };

            return $this->error($message, 422);
        }

        $user = User::where('email', $request->validated()['email'])->firstOrFail();
        $token = $user->createToken('api')->plainTextToken;

        return $this->success([
            'token' => $token,
            'user' => new UserResource($user->load('roles')),
        ], 'Password reset');
    }
}
