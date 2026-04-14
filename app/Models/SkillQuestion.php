<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SkillQuestion extends Model
{
    protected $fillable = [
        'assessment_id',
        'domain',
        'type',
        'question',
        'options',
        'correct_answer',
        'weight',
        'position',
    ];

    protected $casts = [
        'options' => 'array',
        'correct_answer' => 'array',
    ];

    public function assessment(): BelongsTo
    {
        return $this->belongsTo(SkillAssessment::class, 'assessment_id');
    }
}
