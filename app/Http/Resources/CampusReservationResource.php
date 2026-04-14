<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class CampusReservationResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'resource' => $this->whenLoaded('resource', fn () => new CampusResourceResource($this->resource)),
            'resource_id' => $this->resource_id,
            'requested_by' => $this->requested_by,
            'approved_by' => $this->approved_by,
            'starts_at' => $this->starts_at,
            'ends_at' => $this->ends_at,
            'purpose' => $this->purpose,
            'status' => $this->status,
            'requested_at' => $this->requested_at,
            'decided_at' => $this->decided_at,
            'created_at' => $this->created_at,
        ];
    }
}
