<?php

namespace App\Policies;

use App\Models\CampusResource;
use App\Models\User;

class CampusResourcePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('campus.resources.view');
    }

    public function view(User $user, CampusResource $resource): bool
    {
        return $user->can('campus.resources.view');
    }

    public function create(User $user): bool
    {
        return $user->can('campus.resources.create');
    }

    public function update(User $user, CampusResource $resource): bool
    {
        return $user->can('campus.resources.update');
    }

    public function delete(User $user, CampusResource $resource): bool
    {
        return $user->can('campus.resources.delete');
    }
}
