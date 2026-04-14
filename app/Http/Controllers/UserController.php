<?php

namespace App\Http\Controllers;

use App\Http\Requests\UserStoreRequest;
use App\Http\Requests\UserUpdateRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Models\AuditLog;
use App\Services\UserService;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use App\Support\CacheHelper;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserController extends Controller
{
    use ApiResponse;

    public function __construct(private UserService $userService)
    {
        $this->authorizeResource(User::class, 'user');
    }

    public function index()
    {
        $params = request()->only(['status', 'search', 'sort_by', 'sort_dir', 'per_page', 'simple', 'page']);
        $cacheKey = 'users:index:' . md5(json_encode($params));

        return Cache::tags(['users'])->remember($cacheKey, 600, function () use ($params) { // 10 minutes
            $query = User::query()
                ->select(['id', 'name', 'email', 'phone', 'status', 'created_at', 'must_reset_password', 'deactivated_at'])
                ->with('roles:id,name');

            if ($status = $params['status'] ?? null) {
                $query->where('status', $status);
            }

            if ($search = trim((string) ($params['search'] ?? ''))) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'ilike', "%{$search}%")
                        ->orWhere('email', 'ilike', "%{$search}%")
                        ->orWhere('phone', 'ilike', "%{$search}%");
                });
            }

            $sortBy = $params['sort_by'] ?? 'created_at';
            $sortDir = strtolower((string) ($params['sort_dir'] ?? 'desc')) === 'asc' ? 'asc' : 'desc';
            if (in_array($sortBy, ['name', 'email', 'status', 'created_at'], true)) {
                $query->orderBy($sortBy, $sortDir);
            }

            $perPage = min(max((int) ($params['per_page'] ?? 15), 1), 100);
            $simple = (bool) ($params['simple'] ?? false);
            $paginator = $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);

            return $this->success(UserResource::collection($paginator));
        });
    }

    public function store(UserStoreRequest $request)
    {
        $user = $this->userService->create($request->validated());
        CacheHelper::forgetUsers();
        return $this->success(new UserResource($user), 'Created', 201);
    }

    public function show(User $user)
    {
        return $this->success(new UserResource($user->load('roles')));
    }

    public function update(UserUpdateRequest $request, User $user)
    {
        $user = $this->userService->update($user, $request->validated());
        CacheHelper::forgetUsers();
        return $this->success(new UserResource($user), 'Updated');
    }

    public function destroy(User $user)
    {
        $user->delete();
        CacheHelper::forgetUsers();
        return $this->success(null, 'Deleted');
    }

    public function assignRoles(User $user)
    {
        $this->authorize('update', $user);
        $roles = request()->validate(['roles' => 'array'])['roles'] ?? [];
        $user->syncRoles($roles);
        $this->audit('user.roles_updated', $user, ['roles' => $roles]);
        CacheHelper::forgetUsers();
        return $this->success($user->load('roles'), 'Roles updated');
    }

    public function deactivate(Request $request, User $user)
    {
        $this->authorize('deactivate', $user);
        if ($request->user()->id === $user->id) {
            return $this->error('Cannot deactivate your own account', 422);
        }

        $before = $user->only(['status', 'deactivated_at']);
        $user->update([
            'status' => 'inactive',
            'deactivated_at' => now(),
        ]);
        $user->tokens()->delete();

        $this->audit('user.deactivated', $user, [
            'before' => $before,
            'after' => $user->only(['status', 'deactivated_at']),
        ]);

        CacheHelper::forgetUsers();
        return $this->success(new UserResource($user), 'User deactivated');
    }

    public function reactivate(Request $request, User $user)
    {
        $this->authorize('reactivate', $user);

        $before = $user->only(['status', 'deactivated_at']);
        $user->update([
            'status' => 'active',
            'deactivated_at' => null,
        ]);

        $this->audit('user.reactivated', $user, [
            'before' => $before,
            'after' => $user->only(['status', 'deactivated_at']),
        ]);

        CacheHelper::forgetUsers();
        return $this->success(new UserResource($user), 'User reactivated');
    }

    public function resetPassword(Request $request, User $user)
    {
        $this->authorize('resetPassword', $user);
        if ($request->user()->id === $user->id) {
            return $this->error('Cannot reset your own password', 422);
        }

        $payload = $request->validate([
            'temporary_password' => 'nullable|string|min:8|max:255',
        ]);

        $temporaryPassword = $payload['temporary_password'] ?? Str::password(12);

        $user->update([
            'password' => Hash::make($temporaryPassword),
            'must_reset_password' => true,
        ]);
        $user->tokens()->delete();

        $this->audit('user.password_reset', $user, [
            'forced' => true,
        ]);

        CacheHelper::forgetUsers();
        return $this->success([
            'user' => new UserResource($user),
            'temporary_password' => $temporaryPassword,
        ], 'Password reset');
    }

    private function audit(string $action, User $user, array $after): void
    {
        AuditLog::create([
            'user_id' => request()->user()?->id,
            'action' => $action,
            'auditable_type' => User::class,
            'auditable_id' => $user->id,
            'before_data' => null,
            'after_data' => $after,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);
    }
}
