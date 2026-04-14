<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CourseModuleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'course_id' => $this->course_id,
            'title' => $this->title,
            'content_type' => $this->content_type,
            'content_url' => $this->content_url,
            'duration_minutes' => $this->duration_minutes,
            'position' => $this->position,
            'is_required' => $this->is_required,
            'metadata' => $this->metadata,
        ];
    }
}
