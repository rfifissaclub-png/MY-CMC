<?php

namespace App\Http\Controllers;

use App\Http\Requests\Grades\BulkGradesRequest;
use App\Http\Requests\Grades\GradeUpdateRequest;
use App\Models\Grade;
use App\Services\GradesService;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class GradeController extends Controller
{
    use ApiResponse;

    public function __construct(private GradesService $gradesService)
    {
    }

    public function index(Request $request)
    {
        $query = Grade::query()->orderByDesc('created_at');
        if ($studentId = $request->get('student_id')) {
            $query->where('student_id', $studentId);
        }
        if ($assessmentId = $request->get('assessment_id')) {
            $query->where('assessment_id', $assessmentId);
        }
        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }
        $perPage = min(max((int) $request->get('per_page', 15), 1), 100);
        $simple = $request->boolean('simple');
        $data = $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);

        return $this->success($data);
    }

    public function bulkStore(BulkGradesRequest $request)
    {
        $grades = $this->gradesService->bulkStore($request->validated(), $request->user());
        return $this->success($grades, 'Grades saved', 201);
    }

    public function update(GradeUpdateRequest $request, Grade $grade)
    {
        $grade = $this->gradesService->updateGrade($grade, $request->validated());
        return $this->success($grade, 'Updated');
    }

    public function validateGrade(Grade $grade)
    {
        $grade = $this->gradesService->validateGrade($grade, request()->user());
        return $this->success($grade, 'Validated');
    }

    public function publishGrade(Grade $grade)
    {
        $grade = $this->gradesService->publishGrade($grade, request()->user());
        return $this->success($grade, 'Published');
    }
}
