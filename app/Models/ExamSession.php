<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamSession extends Model
{
    protected $fillable = ['group_id', 'module_id', 'trainer_id', 'room_id', 'exam_type', 'starts_at', 'ends_at', 'coefficient', 'created_by', 'validated_by', 'validated_at'];
}
