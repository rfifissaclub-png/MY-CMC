<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ScheduleSession extends Model
{
    protected $fillable = ['group_id', 'module_id', 'trainer_id', 'room_id', 'starts_at', 'ends_at', 'session_type', 'status', 'created_by'];
}
