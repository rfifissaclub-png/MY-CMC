<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'width' => $this->width,
            'height' => $this->height,
            'mime_type' => $this->mime_type,
            'size' => $this->size,
            'source' => $this->source,
            'author' => $this->author,
            'license' => $this->license,
            'attribution' => $this->attribution,
            'is_public' => $this->is_public,
            'published_at' => optional($this->published_at)->toIso8601String(),
            'original_url' => route('media.public.show', $this->id),
            'optimized_url' => $this->optimized_path ? route('media.public.optimized', $this->id) : null,
            'tags' => $this->tags?->pluck('name'),
            'albums' => $this->albums?->pluck('slug'),
        ];
    }
}
