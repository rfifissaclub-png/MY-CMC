<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PublicNewsResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'summary' => $this->summary,
            'body' => $this->body,
            'is_published' => $this->is_published,
            'published_at' => optional($this->published_at)->toIso8601String(),
            'cover' => $this->cover ? new MediaResource($this->cover) : null,
        ];
    }
}
