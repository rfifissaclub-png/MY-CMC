<?php

namespace App\Services;

use App\Models\AttendanceRecord;
use App\Models\AttendanceJustification;
use Illuminate\Support\Facades\DB;

class AttendanceService
{
    public function bulkStore(int $sessionId, array $data, $user)
    {
        return DB::transaction(function () use ($sessionId, $data, $user) {
            $records = [];
            foreach ($data['records'] as $rec) {
                $records[] = AttendanceRecord::create([
                    'session_id' => $sessionId,
                    'student_id' => $rec['student_id'],
                    'attendance_status' => $rec['attendance_status'],
                    'minutes_late' => $rec['minutes_late'] ?? 0,
                    'workflow_status' => 'draft',
                    'recorded_by' => $user->id,
                    'recorded_at' => now(),
                ]);
            }
            return $records;
        });
    }

    public function submit(AttendanceRecord $attendance, $user)
    {
        $attendance->update(['workflow_status' => 'submitted']);
        return $attendance;
    }

    public function validateRecord(AttendanceRecord $attendance, $user)
    {
        $attendance->update([
            'workflow_status' => 'validated',
            'validated_by' => $user->id,
            'validated_at' => now(),
        ]);
        return $attendance;
    }

    public function rejectRecord(AttendanceRecord $attendance, $user)
    {
        $attendance->update([
            'workflow_status' => 'rejected',
            'validated_by' => $user->id,
            'validated_at' => now(),
        ]);
        return $attendance;
    }

    public function justify(AttendanceRecord $attendance, array $data, $user)
    {
        $path = null;
        if (request()->hasFile('document')) {
            $path = request()->file('document')->store('justifications');
        }
        return AttendanceJustification::create([
            'attendance_record_id' => $attendance->id,
            'reason' => $data['reason'],
            'document_path' => $path,
            'status' => 'pending',
        ]);
    }

    public function approveJustification(AttendanceJustification $justification, $user)
    {
        $justification->update(['status' => 'approved', 'reviewed_by' => $user->id, 'reviewed_at' => now()]);
        return $justification;
    }

    public function rejectJustification(AttendanceJustification $justification, $user)
    {
        $justification->update(['status' => 'rejected', 'reviewed_by' => $user->id, 'reviewed_at' => now()]);
        return $justification;
    }
}
