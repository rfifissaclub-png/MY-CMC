<?php

namespace App\Policies;

use App\Models\Ticket;
use App\Models\User;

class TicketPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('tickets.view');
    }

    public function view(User $user, Ticket $ticket): bool
    {
        return $user->can('tickets.view') && $this->ownsOrAssigned($user, $ticket);
    }

    public function create(User $user): bool
    {
        return $user->can('tickets.create');
    }

    public function update(User $user, Ticket $ticket): bool
    {
        return $user->can('tickets.update') && $this->ownsOrAssigned($user, $ticket);
    }

    public function delete(User $user, Ticket $ticket): bool
    {
        return $user->can('tickets.delete') && (int) $ticket->created_by === (int) $user->id;
    }

    private function ownsOrAssigned(User $user, Ticket $ticket): bool
    {
        if ((int) $ticket->created_by === (int) $user->id) {
            return true;
        }

        if (!is_null($ticket->assigned_to) && (int) $ticket->assigned_to === (int) $user->id) {
            return true;
        }

        return false;
    }
}
