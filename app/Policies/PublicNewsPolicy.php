<?php

namespace App\Policies;

use App\Models\PublicNews;
use App\Models\User;

class PublicNewsPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('public.news.view');
    }

    public function view(User $user, PublicNews $news): bool
    {
        return $user->can('public.news.view');
    }

    public function create(User $user): bool
    {
        return $user->can('public.news.create');
    }

    public function update(User $user, PublicNews $news): bool
    {
        return $user->can('public.news.update');
    }

    public function delete(User $user, PublicNews $news): bool
    {
        return $user->can('public.news.delete');
    }
}
