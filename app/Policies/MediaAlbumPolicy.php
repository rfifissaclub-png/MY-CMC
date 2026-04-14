<?php

namespace App\Policies;

use App\Models\MediaAlbum;
use App\Models\User;

class MediaAlbumPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('media.view');
    }
}
