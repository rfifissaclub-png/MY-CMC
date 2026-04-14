<?php

namespace App\Policies;

use App\Models\Document;
use App\Models\User;

class DocumentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('documents.view');
    }

    public function view(User $user, Document $document): bool
    {
        if (!$user->can('documents.view')) {
            return false;
        }

        if ((int) $document->uploaded_by === (int) $user->id) {
            return true;
        }

        if ($document->visibility === 'all') {
            return true;
        }

        if ($document->visibility === 'role') {
            $roles = $user->roles->pluck('name')->all();
            return $document->targets()
                ->where('target_type', 'role')
                ->whereIn('target_id', $this->roleIds($roles))
                ->exists();
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->can('documents.create');
    }

    public function update(User $user, Document $document): bool
    {
        if (!$user->can('documents.update')) {
            return false;
        }

        return (int) $document->uploaded_by === (int) $user->id || $user->hasRole('Direction');
    }

    public function delete(User $user, Document $document): bool
    {
        if (!$user->can('documents.delete')) {
            return false;
        }

        return (int) $document->uploaded_by === (int) $user->id || $user->hasRole('Direction');
    }

    private function roleIds(array $roleNames): array
    {
        return \Spatie\Permission\Models\Role::query()
            ->whereIn('name', $roleNames)
            ->pluck('id')
            ->map(fn ($id) => (int) $id)
            ->all();
    }
}

