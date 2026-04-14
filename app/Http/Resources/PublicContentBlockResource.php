<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PublicContentBlockResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'key' => $this->key,
            'title' => $this->title,
            'body' => $this->body,
            'data' => $this->data,
            'is_public' => $this->is_public,
            'updated_at' => optional($this->updated_at)->toIso8601String(),
        ];
    }
}
