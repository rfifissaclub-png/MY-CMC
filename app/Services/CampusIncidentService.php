<?php

namespace App\Services;

use App\Models\CampusIncident;
use App\Models\User;
use Illuminate\Support\Facades\Storage;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;

class CampusIncidentService
{
    public function store(array $data, User $user): CampusIncident
    {
        $slaHours = match ($data['priority'] ?? 'medium') {
            'high' => 24,
            'low' => 120,
            default => 72,
        };

        return CampusIncident::create([
            'resource_id' => $data['resource_id'] ?? null,
            'reported_by' => $user->id,
            'status' => 'open',
            'priority' => $data['priority'] ?? 'medium',
            'subject' => $data['subject'],
            'description' => $data['description'] ?? null,
            'sla_due_at' => Carbon::now()->addHours($slaHours),
        ]);
    }

    public function changeStatus(CampusIncident $incident, string $status): CampusIncident
    {
        $incident->status = $status;
        if (in_array($status, ['resolved', 'closed'], true)) {
            $incident->resolved_at = now();
        }
        $incident->save();

        return $incident;
    }

    public function assign(CampusIncident $incident, int $assignedTo): CampusIncident
    {
        $incident->assigned_to = $assignedTo;
        $incident->save();
        return $incident;
    }

    public function uploadAttachment(CampusIncident $incident, UploadedFile $file, User $user): array
    {
        $path = $file->store('private/campus_incidents');

        $attachment = $incident->attachments()->create([
            'uploaded_by' => $user->id,
            'storage_path' => $path,
            'mime_type' => $file->getClientMimeType(),
            'size' => $file->getSize(),
        ]);

        return ['attachment' => $attachment, 'path' => $path];
    }

    public function tempUrl(string $path): string
    {
        return Storage::temporaryUrl($path, now()->addMinutes(10));
    }
}
