<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SkillQuestionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'assessment_id' => $this->assessment_id,
            'domain' => $this->domain,
            'type' => $this->type,
            'question' => $this->question,
            'options' => $this->options,
            'weight' => $this->weight,
            'position' => $this->position,
        ];
    }
}
