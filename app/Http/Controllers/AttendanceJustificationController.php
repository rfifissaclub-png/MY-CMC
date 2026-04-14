<?php

namespace App\Http\Controllers;

use App\Models\AttendanceJustification;
use App\Services\AttendanceService;
use App\Traits\ApiResponse;

class AttendanceJustificationController extends Controller
{
    use ApiResponse;

    public function __construct(private AttendanceService $attendanceService)
    {
    }

    public function approve(AttendanceJustification $justification)
    {
        $record = $this->attendanceService->approveJustification($justification, request()->user());
        return $this->success($record, 'Approved');
    }

    public function reject(AttendanceJustification $justification)
    {
        $record = $this->attendanceService->rejectJustification($justification, request()->user());
        return $this->success($record, 'Rejected');
    }
}
