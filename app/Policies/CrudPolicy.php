<?php

namespace App\Policies;

use App\Models\User;

class CrudPolicy
{
    protected function isAdmin(User $user): bool
    {
        return $user->hasRole('Admin');
    }

    protected function prefix($model): string
    {
        $map = config('rbac.model_permissions');
        if ($model !== null) {
            $class = is_string($model) ? $model : get_class($model);
            if (isset($map[$class])) {
                return $map[$class];
            }
        }

        $routeName = request()->route()?->getName();
        if (is_string($routeName) && str_contains($routeName, '.')) {
            return explode('.', $routeName)[0];
        }

        return 'unknown';
    }

    public function viewAny(User $user, $model = null): bool
    {
        if ($this->isAdmin($user)) {
            return true;
        }
        return $user->can($this->prefix($model) . '.view');
    }

    public function view(User $user, $model = null): bool
    {
        if ($this->isAdmin($user)) {
            return true;
        }
        return $user->can($this->prefix($model) . '.view');
    }

    public function create(User $user, $model = null): bool
    {
        if ($this->isAdmin($user)) {
            return true;
        }
        return $user->can($this->prefix($model) . '.create');
    }

    public function update(User $user, $model = null): bool
    {
        if ($this->isAdmin($user)) {
            return true;
        }
        return $user->can($this->prefix($model) . '.update');
    }

    public function delete(User $user, $model = null): bool
    {
        if ($this->isAdmin($user)) {
            return true;
        }
        return $user->can($this->prefix($model) . '.delete');
    }
}
