<?php

namespace App\Policies;

use App\Models\GradePV;
use App\Models\User;

class GradePVPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('grades.view');
    }

    public function view(User $user, GradePV $pv): bool
    {
        return $user->can('grades.view');
    }

    public function create(User $user): bool
    {
        return $user->can('grades.create');
    }
}

