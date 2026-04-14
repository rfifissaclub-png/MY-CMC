<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Assessment extends Model
{
    protected $fillable = ['module_id', 'group_id', 'semester_id', 'title', 'type', 'coefficient', 'max_score', 'scheduled_at', 'status', 'created_by', 'validated_by', 'validated_at', 'locked_at'];
}
