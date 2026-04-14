<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SkillAssessmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'level' => $this->level,
            'is_active' => $this->is_active,
            'questions' => SkillQuestionResource::collection($this->whenLoaded('questions')),
            'created_at' => optional($this->created_at)->toIso8601String(),
        ];
    }
}
