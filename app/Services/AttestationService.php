<?php

namespace App\Services;

use App\Models\Attestation;
use App\Models\AttestationTemplate;
use App\Models\Ticket;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AttestationService
{
    public function generate(Ticket $ticket, array $data, $actor): Attestation
    {
        if (($ticket->category ?? '') !== 'attestation') {
            throw ValidationException::withMessages([
                'ticket' => ['Ticket category must be attestation.'],
            ]);
        }

        $template = $this->resolveTemplate($data);
        $requester = $ticket->created_by ? $ticket->creator : null;

        $payload = [
            'ticket_code' => $ticket->code,
            'requester_name' => $requester?->name ?? 'N/A',
            'requester_email' => $requester?->email ?? 'N/A',
            'purpose' => $data['purpose'] ?? 'Demande administrative',
            'academic_year' => $data['academic_year'] ?? now()->format('Y') . '/' . now()->addYear()->format('Y'),
            'issued_on' => now()->format('Y-m-d'),
        ];

        $html = view('attestations/default', [
            'template' => $template,
            'payload' => $payload,
            'ticket' => $ticket,
        ])->render();

        $pdf = Pdf::loadHTML($html);
        $filename = 'attestation_'.$ticket->id.'_'.Str::uuid().'.pdf';
        $path = 'attestations/private/'.$filename;
        Storage::disk('local')->put($path, $pdf->output());

        return DB::transaction(function () use ($ticket, $template, $actor, $payload, $path) {
            $attestation = Attestation::updateOrCreate(
                ['ticket_id' => $ticket->id],
                [
                    'template_id' => $template->id,
                    'requested_by' => $ticket->created_by,
                    'generated_by' => $actor->id,
                    'status' => 'generated',
                    'file_path' => $path,
                    'payload' => $payload,
                    'generated_at' => now(),
                    'issued_at' => null,
                ]
            );

            if ($ticket->status === 'open') {
                $ticket->update(['status' => 'in_progress']);
            }

            return $attestation;
        });
    }

    public function issue(Ticket $ticket, $actor): Attestation
    {
        $attestation = Attestation::where('ticket_id', $ticket->id)->firstOrFail();

        return DB::transaction(function () use ($attestation, $ticket) {
            $attestation->update([
                'status' => 'issued',
                'issued_at' => now(),
            ]);

            $ticket->update([
                'status' => 'resolved',
                'closed_at' => now(),
            ]);

            return $attestation;
        });
    }

    public function byTicket(Ticket $ticket): ?Attestation
    {
        return Attestation::where('ticket_id', $ticket->id)->first();
    }

    public function upload(Ticket $ticket, $file, $actor): Attestation
    {
        if (($ticket->category ?? '') !== 'attestation') {
            throw ValidationException::withMessages([
                'ticket' => ['Ticket category must be attestation.'],
            ]);
        }

        $template = $this->resolveTemplate([]);
        $filename = 'attestation_'.$ticket->id.'_'.Str::uuid().'.pdf';
        $path = 'attestations/uploaded/'.$filename;

        return DB::transaction(function () use ($ticket, $template, $actor, $file, $path) {
            $existing = Attestation::where('ticket_id', $ticket->id)->first();
            if ($existing && $existing->file_path) {
                Storage::disk('local')->delete($existing->file_path);
            }

            Storage::disk('local')->putFileAs('attestations/uploaded', $file, basename($path));

            $attestation = Attestation::updateOrCreate(
                ['ticket_id' => $ticket->id],
                [
                    'template_id' => $template->id,
                    'requested_by' => $ticket->created_by,
                    'generated_by' => $actor->id,
                    'status' => 'generated',
                    'file_path' => $path,
                    'payload' => [
                        'source' => 'upload',
                        'uploaded_at' => now()->toISOString(),
                    ],
                    'generated_at' => now(),
                    'issued_at' => null,
                ]
            );

            if ($ticket->status === 'open') {
                $ticket->update(['status' => 'in_progress']);
            }

            return $attestation;
        });
    }

    private function resolveTemplate(array $data): AttestationTemplate
    {
        if (!empty($data['template_code'])) {
            $template = AttestationTemplate::where('code', $data['template_code'])
                ->where('is_active', true)
                ->first();
            if ($template) {
                return $template;
            }
        }

        return AttestationTemplate::where('is_active', true)->firstOrFail();
    }
}
