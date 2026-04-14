<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LearningPathResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'summary' => $this->summary,
            'description' => $this->description,
            'level' => $this->level,
            'duration_minutes' => $this->duration_minutes,
            'is_active' => $this->is_active,
            'is_published' => $this->is_published,
            'published_at' => optional($this->published_at)->toIso8601String(),
            'courses' => CourseResource::collection($this->whenLoaded('courses')),
        ];
    }
}
