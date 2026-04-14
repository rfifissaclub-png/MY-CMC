<?php

namespace App\Console\Commands;

use App\Models\Alert;
use App\Models\Ticket;
use Illuminate\Console\Command;

class ScanTicketSla extends Command
{
    protected $signature = 'tickets:sla-scan';
    protected $description = 'Scan tickets and raise alerts for SLA breaches';

    public function handle(): int
    {
        $overdueTickets = Ticket::query()
            ->whereIn('status', ['open', 'in_progress', 'waiting_user'])
            ->whereNotNull('sla_due_at')
            ->where('sla_due_at', '<=', now())
            ->get();

        foreach ($overdueTickets as $ticket) {
            $alreadyExists = Alert::query()
                ->where('alert_type', 'ticket_sla_breach')
                ->where('status', 'open')
                ->whereRaw("context->>'ticket_id' = ?", [(string) $ticket->id])
                ->exists();

            if ($alreadyExists) {
                continue;
            }

            Alert::create([
                'alert_type' => 'ticket_sla_breach',
                'status' => 'open',
                'context' => [
                    'ticket_id' => $ticket->id,
                    'ticket_code' => $ticket->code,
                    'priority' => $ticket->priority,
                    'sla_due_at' => (string) $ticket->sla_due_at,
                ],
            ]);
        }

        $this->info('Ticket SLA scan completed');
        return Command::SUCCESS;
    }
}

