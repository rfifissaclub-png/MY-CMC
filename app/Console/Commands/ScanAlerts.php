<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Alert;
use App\Models\AttendanceRecord;
use App\Models\Grade;

class ScanAlerts extends Command
{
    protected $signature = 'alerts:scan';
    protected $description = 'Scan and generate alerts for absences and low grades';

    public function handle(): int
    {
        $absentQuery = AttendanceRecord::where('attendance_status', 'absent');
        $absentCount = $absentQuery->count();
        if ($absentCount > 0) {
            Alert::create([
                'alert_type' => 'absence_high',
                'student_id' => $absentQuery->value('student_id'),
                'context' => ['count' => $absentCount],
                'status' => 'open',
            ]);
        }

        $lowGradesQuery = Grade::where('score', '<', 10);
        $lowGrades = $lowGradesQuery->count();
        if ($lowGrades > 0) {
            Alert::create([
                'alert_type' => 'low_grade',
                'student_id' => $lowGradesQuery->value('student_id'),
                'context' => ['count' => $lowGrades],
                'status' => 'open',
            ]);
        }

        $this->info('Alerts scanned');
        return Command::SUCCESS;
    }
}
