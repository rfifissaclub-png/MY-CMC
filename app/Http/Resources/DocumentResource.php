<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class DocumentResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'visibility' => $this->visibility,
            'mime_type' => $this->mime_type,
            'module_id' => $this->module_id,
            'group_id' => $this->group_id,
            'created_at' => $this->created_at,
        ];
    }
}
