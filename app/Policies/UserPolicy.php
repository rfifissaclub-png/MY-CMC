<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('users.view');
    }

    public function view(User $user, User $model): bool
    {
        return $user->can('users.view');
    }

    public function create(User $user): bool
    {
        return $user->can('users.create');
    }

    public function update(User $user, User $model): bool
    {
        return $user->can('users.update');
    }

    public function delete(User $user, User $model): bool
    {
        return $user->can('users.delete');
    }

    public function deactivate(User $user, User $model): bool
    {
        return $user->can('users.deactivate');
    }

    public function reactivate(User $user, User $model): bool
    {
        return $user->can('users.reactivate');
    }

    public function resetPassword(User $user, User $model): bool
    {
        return $user->can('users.reset_password');
    }
}
