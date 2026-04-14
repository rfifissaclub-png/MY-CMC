<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SkillResult extends Model
{
    protected $fillable = [
        'assessment_id',
        'user_id',
        'score',
        'max_score',
        'result',
    ];

    protected $casts = [
        'result' => 'array',
    ];

    public function assessment(): BelongsTo
    {
        return $this->belongsTo(SkillAssessment::class, 'assessment_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
