<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CourseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'summary' => $this->summary,
            'description' => $this->description,
            'type' => $this->type,
            'level' => $this->level,
            'duration_minutes' => $this->duration_minutes,
            'language' => $this->language,
            'rating_avg' => $this->rating_avg,
            'rating_count' => $this->rating_count,
            'is_active' => $this->is_active,
            'is_published' => $this->is_published,
            'published_at' => optional($this->published_at)->toIso8601String(),
            'cover' => $this->whenLoaded('cover'),
            'tags' => $this->whenLoaded('tags', fn () => $this->tags->pluck('name')),
            'modules' => CourseModuleResource::collection($this->whenLoaded('modules')),
            'created_at' => optional($this->created_at)->toIso8601String(),
            'updated_at' => optional($this->updated_at)->toIso8601String(),
        ];
    }
}
