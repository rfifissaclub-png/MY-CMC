<?php

namespace App\Http\Controllers;

use App\Http\Requests\AttestationGenerateRequest;
use App\Http\Requests\AttestationUploadRequest;
use App\Models\Attestation;
use App\Models\Ticket;
use App\Services\AttestationService;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;

class AttestationController extends Controller
{
    use ApiResponse;

    public function __construct(private AttestationService $attestationService)
    {
    }

    public function showByTicket(Ticket $ticket)
    {
        $this->authorize('view', $ticket);
        $attestation = $this->attestationService->byTicket($ticket);

        if (!$attestation) {
            return $this->error('Attestation not generated yet.', 404);
        }

        $this->authorize('view', $attestation);
        return $this->success($attestation);
    }

    public function generate(AttestationGenerateRequest $request, Ticket $ticket)
    {
        $this->authorize('create', [Attestation::class, $ticket]);
        $attestation = $this->attestationService->generate($ticket, $request->validated(), $request->user());
        return $this->success($attestation, 'Attestation generated');
    }

    public function issue(Ticket $ticket)
    {
        $attestation = $this->attestationService->byTicket($ticket);
        if (!$attestation) {
            return $this->error('Attestation not generated yet.', 404);
        }

        $this->authorize('update', $attestation);
        $attestation = $this->attestationService->issue($ticket, request()->user());
        return $this->success($attestation, 'Attestation issued');
    }

    public function upload(AttestationUploadRequest $request, Ticket $ticket)
    {
        $this->authorize('create', [Attestation::class, $ticket]);

        $attestation = $this->attestationService->upload(
            $ticket,
            $request->file('file'),
            $request->user()
        );

        return $this->success($attestation, 'Attestation uploaded');
    }

    public function signedUrl(Attestation $attestation)
    {
        $this->authorize('view', $attestation);

        $url = URL::temporarySignedRoute(
            'attestations.download',
            now()->addMinutes(10),
            ['attestation' => $attestation->id]
        );

        return $this->success(['url' => $url], 'Signed URL generated');
    }

    public function download(Attestation $attestation)
    {
        $this->authorize('view', $attestation);
        return Storage::disk('local')->download($attestation->file_path, 'attestation-'.$attestation->ticket_id.'.pdf');
    }
}
