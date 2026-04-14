<?php

namespace App\Policies;

use App\Models\Attestation;
use App\Models\Ticket;
use App\Models\User;

class AttestationPolicy
{
    public function view(User $user, Attestation $attestation): bool
    {
        return $this->canAccessTicket($user, $attestation->ticket);
    }

    public function create(User $user, Ticket $ticket): bool
    {
        return $this->canManage($user, $ticket);
    }

    public function update(User $user, Attestation $attestation): bool
    {
        return $this->canManage($user, $attestation->ticket);
    }

    private function canManage(User $user, Ticket $ticket): bool
    {
        if ($user->hasRole('Admin') || $user->hasRole('Direction') || $user->hasRole('Chef de pole')) {
            return true;
        }

        return (int) $ticket->created_by === (int) $user->id;
    }

    private function canAccessTicket(User $user, Ticket $ticket): bool
    {
        if ($this->canManage($user, $ticket)) {
            return true;
        }

        return !is_null($ticket->assigned_to) && (int) $ticket->assigned_to === (int) $user->id;
    }
}

