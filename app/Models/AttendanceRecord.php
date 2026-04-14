<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AttendanceRecord extends Model
{
    protected $fillable = ['session_id', 'student_id', 'attendance_status', 'minutes_late', 'workflow_status', 'recorded_by', 'recorded_at', 'validated_by', 'validated_at'];
}
