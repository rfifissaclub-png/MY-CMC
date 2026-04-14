<?php

namespace App\Policies;

use App\Models\CampusIncident;
use App\Models\User;

class CampusIncidentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('campus.incidents.view');
    }

    public function view(User $user, CampusIncident $incident): bool
    {
        if ($user->can('campus.incidents.manage')) {
            return true;
        }
        return $incident->reported_by === $user->id || $incident->assigned_to === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->can('campus.incidents.create');
    }

    public function update(User $user, CampusIncident $incident): bool
    {
        return $user->can('campus.incidents.manage') || $incident->reported_by === $user->id;
    }

    public function delete(User $user, CampusIncident $incident): bool
    {
        return $user->can('campus.incidents.manage');
    }

    public function status(User $user, CampusIncident $incident): bool
    {
        return $user->can('campus.incidents.manage') || $incident->assigned_to === $user->id;
    }

    public function assign(User $user, CampusIncident $incident): bool
    {
        return $user->can('campus.incidents.assign');
    }

    public function uploadAttachment(User $user, CampusIncident $incident): bool
    {
        return $this->view($user, $incident);
    }
}
