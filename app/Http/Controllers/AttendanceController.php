<?php

namespace App\Http\Controllers;

use App\Http\Requests\Attendance\BulkAttendanceRequest;
use App\Http\Requests\Attendance\AttendanceActionRequest;
use App\Http\Requests\Attendance\AttendanceJustifyRequest;
use App\Http\Resources\AttendanceResource;
use App\Models\AttendanceRecord;
use App\Services\AttendanceService;
use App\Traits\ApiResponse;

class AttendanceController extends Controller
{
    use ApiResponse;

    public function __construct(private AttendanceService $attendanceService)
    {
    }

    public function index()
    {
        $query = AttendanceRecord::query()->orderByDesc('recorded_at')->orderByDesc('id');

        if ($status = request()->get('status')) {
            $query->where('attendance_status', $status);
        }

        if ($workflow = request()->get('workflow_status')) {
            $query->where('workflow_status', $workflow);
        }

        if ($start = request()->get('start_date')) {
            $query->whereDate('recorded_at', '>=', $start);
        }

        if ($end = request()->get('end_date')) {
            $query->whereDate('recorded_at', '<=', $end);
        }

        $perPage = min(max((int) request()->get('per_page', 15), 1), 100);
        $simple = request()->boolean('simple');
        $records = $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);

        return $this->success(AttendanceResource::collection($records));
    }

    public function bulkStore(BulkAttendanceRequest $request, $sessionId)
    {
        $records = $this->attendanceService->bulkStore($sessionId, $request->validated(), $request->user());
        return $this->success($records, 'Attendance recorded', 201);
    }

    public function submit(AttendanceActionRequest $request, AttendanceRecord $attendance)
    {
        $record = $this->attendanceService->submit($attendance, $request->user());
        return $this->success($record, 'Submitted');
    }

    public function validateRecord(AttendanceActionRequest $request, AttendanceRecord $attendance)
    {
        $record = $this->attendanceService->validateRecord($attendance, $request->user());
        return $this->success($record, 'Validated');
    }

    public function rejectRecord(AttendanceActionRequest $request, AttendanceRecord $attendance)
    {
        $record = $this->attendanceService->rejectRecord($attendance, $request->user());
        return $this->success($record, 'Rejected');
    }

    public function justify(AttendanceJustifyRequest $request, AttendanceRecord $attendance)
    {
        $justification = $this->attendanceService->justify($attendance, $request->validated(), $request->user());
        return $this->success($justification, 'Justification submitted');
    }
}
