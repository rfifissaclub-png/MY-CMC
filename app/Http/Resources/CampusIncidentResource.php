<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class CampusIncidentResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'resource' => $this->whenLoaded('resource', fn () => new CampusResourceResource($this->resource)),
            'resource_id' => $this->resource_id,
            'reported_by' => $this->reported_by,
            'assigned_to' => $this->assigned_to,
            'status' => $this->status,
            'priority' => $this->priority,
            'subject' => $this->subject,
            'description' => $this->description,
            'sla_due_at' => $this->sla_due_at,
            'resolved_at' => $this->resolved_at,
            'attachments' => CampusIncidentAttachmentResource::collection($this->whenLoaded('attachments')),
            'created_at' => $this->created_at,
        ];
    }
}
