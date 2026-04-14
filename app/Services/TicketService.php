<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\TicketStatusHistory;
use Illuminate\Support\Str;

class TicketService
{
    public function store(array $data, $user): Ticket
    {
        $ticket = Ticket::create([
            'code' => 'TCK-' . Str::upper(Str::random(8)),
            'subject' => $data['subject'],
            'description' => $data['description'],
            'created_by' => $user->id,
            'status' => 'open',
            'priority' => $data['priority'],
            'category' => $data['category'] ?? null,
            'sla_due_at' => $this->calculateSla($data['priority']),
        ]);

        return $ticket;
    }

    public function update(Ticket $ticket, array $data): Ticket
    {
        $ticket->update($data);
        return $ticket;
    }

    public function assign(Ticket $ticket, array $data): Ticket
    {
        $ticket->update(['assigned_to' => $data['assigned_to']]);
        return $ticket;
    }

    public function message(Ticket $ticket, array $data, $user): TicketMessage
    {
        return TicketMessage::create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'message' => $data['message'],
            'is_internal' => $data['is_internal'] ?? false,
        ]);
    }

    public function changeStatus(Ticket $ticket, array $data, $user): Ticket
    {
        TicketStatusHistory::create([
            'ticket_id' => $ticket->id,
            'old_status' => $ticket->status,
            'new_status' => $data['status'],
            'changed_by' => $user->id,
            'changed_at' => now(),
        ]);
        $ticket->update(['status' => $data['status']]);
        return $ticket;
    }

    protected function calculateSla(string $priority)
    {
        return match ($priority) {
            'high' => now()->addHours(24),
            'medium' => now()->addHours(72),
            default => now()->addDays(5),
        };
    }
}
