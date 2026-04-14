<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class AttendanceResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'status' => $this->attendance_status,
            'minutes_late' => $this->minutes_late,
            'workflow_status' => $this->workflow_status,
            'student' => $this->student_id,
            'session' => $this->session_id,
            'recorded_at' => $this->recorded_at,
        ];
    }
}
