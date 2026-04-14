<?php

namespace App\Http\Controllers;

use App\Http\Requests\AssessmentStoreRequest;
use App\Http\Requests\AssessmentUpdateRequest;
use App\Models\Assessment;
use App\Services\GradesService;
use App\Traits\ApiResponse;

class AssessmentController extends Controller
{
    use ApiResponse;

    public function __construct(private GradesService $gradesService)
    {
        $this->authorizeResource(Assessment::class, 'assessment');
    }

    public function index()
    {
        return $this->success(Assessment::paginate(15));
    }

    public function store(AssessmentStoreRequest $request)
    {
        $assessment = $this->gradesService->createAssessment($request->validated(), $request->user());
        return $this->success($assessment, 'Created', 201);
    }

    public function show(Assessment $assessment)
    {
        return $this->success($assessment);
    }

    public function update(AssessmentUpdateRequest $request, Assessment $assessment)
    {
        $assessment = $this->gradesService->updateAssessment($assessment, $request->validated());
        return $this->success($assessment, 'Updated');
    }

    public function validateAssessment(Assessment $assessment)
    {
        $assessment = $this->gradesService->validateAssessment($assessment, request()->user());
        return $this->success($assessment, 'Validated');
    }

    public function publishAssessment(Assessment $assessment)
    {
        $assessment = $this->gradesService->publishAssessment($assessment, request()->user());
        return $this->success($assessment, 'Published');
    }
}
