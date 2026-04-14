<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AttendanceJustification extends Model
{
    protected $fillable = ['attendance_record_id', 'reason', 'document_path', 'status', 'reviewed_by', 'reviewed_at'];
}
