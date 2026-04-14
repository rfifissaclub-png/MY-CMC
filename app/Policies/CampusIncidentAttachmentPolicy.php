<?php

namespace App\Policies;

use App\Models\CampusIncidentAttachment;
use App\Models\User;

class CampusIncidentAttachmentPolicy
{
    public function view(User $user, CampusIncidentAttachment $attachment): bool
    {
        $incident = $attachment->incident;
        if (!$incident) {
            return false;
        }
        if ($user->can('campus.incidents.manage')) {
            return true;
        }
        return $incident->reported_by === $user->id || $incident->assigned_to === $user->id;
    }
}
