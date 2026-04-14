<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LearningGoal extends Model
{
    protected $fillable = [
        'user_id',
        'weekly_minutes',
        'weekly_courses',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
