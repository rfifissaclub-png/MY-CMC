<?php

namespace App\Policies;

use App\Models\PublicContentBlock;
use App\Models\User;

class PublicContentBlockPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('public.content.view');
    }

    public function view(User $user, PublicContentBlock $block): bool
    {
        return $user->can('public.content.view');
    }

    public function create(User $user): bool
    {
        return $user->can('public.content.manage');
    }

    public function update(User $user, PublicContentBlock $block): bool
    {
        return $user->can('public.content.manage');
    }

    public function delete(User $user, PublicContentBlock $block): bool
    {
        return $user->can('public.content.manage');
    }
}
