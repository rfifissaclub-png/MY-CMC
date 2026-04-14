<?php

namespace App\Policies;

use App\Models\CampusReservation;
use App\Models\User;

class CampusReservationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('campus.reservations.view');
    }

    public function view(User $user, CampusReservation $reservation): bool
    {
        if ($user->can('campus.reservations.manage')) {
            return true;
        }
        return $reservation->requested_by === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->can('campus.reservations.create');
    }

    public function update(User $user, CampusReservation $reservation): bool
    {
        return $user->can('campus.reservations.manage') || $reservation->requested_by === $user->id;
    }

    public function delete(User $user, CampusReservation $reservation): bool
    {
        return $user->can('campus.reservations.manage');
    }

    public function approve(User $user, CampusReservation $reservation): bool
    {
        return $user->can('campus.reservations.approve');
    }

    public function cancel(User $user, CampusReservation $reservation): bool
    {
        return $user->can('campus.reservations.manage') || $reservation->requested_by === $user->id;
    }
}
