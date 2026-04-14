<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Alert extends Model
{
    protected $fillable = ['alert_type', 'student_id', 'context', 'status'];

    protected $casts = [
        'context' => 'array',
    ];
}
