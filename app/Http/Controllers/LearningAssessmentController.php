<?php

namespace App\Http\Controllers;

use App\Http\Requests\Learning\AssessmentStoreRequest;
use App\Http\Requests\Learning\AssessmentUpdateRequest;
use App\Http\Requests\Learning\AssessmentSubmitRequest;
use App\Http\Resources\SkillAssessmentResource;
use App\Http\Resources\SkillResultResource;
use App\Models\SkillAssessment;
use App\Services\LearningService;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LearningAssessmentController extends Controller
{
    use ApiResponse;

    public function __construct(private LearningService $learning)
    {
        $this->authorizeResource(SkillAssessment::class, 'assessment');
    }

    public function index(Request $request)
    {
        $query = SkillAssessment::query();

        if (! $request->user()?->hasRole('Admin')) {
            $query->where('is_active', true);
        }

        $includeQuestions = $request->boolean('include_questions');
        if ($includeQuestions) {
            $query->with('questions');
        }

        $perPage = min(max((int) $request->get('per_page', 10), 1), 100);
        $paginator = $query->paginate($perPage);

        return $this->success(SkillAssessmentResource::collection($paginator));
    }

    public function store(AssessmentStoreRequest $request)
    {
        $data = $request->validated();

        $assessment = DB::transaction(function () use ($data, $request) {
            $assessment = SkillAssessment::create([
                ...$data,
                'created_by' => $request->user()->id,
                'updated_by' => $request->user()->id,
            ]);

            if (! empty($data['questions'])) {
                foreach ($data['questions'] as $question) {
                    $assessment->questions()->create($question);
                }
            }

            return $assessment->load('questions');
        });

        return $this->success(new SkillAssessmentResource($assessment), 'Created', 201);
    }

    public function show(SkillAssessment $assessment)
    {
        return $this->success(new SkillAssessmentResource($assessment->load('questions')));
    }

    public function update(AssessmentUpdateRequest $request, SkillAssessment $assessment)
    {
        $data = $request->validated();

        $assessment = DB::transaction(function () use ($data, $request, $assessment) {
            $assessment->update([
                ...$data,
                'updated_by' => $request->user()->id,
            ]);

            if (array_key_exists('questions', $data)) {
                $assessment->questions()->delete();
                foreach ($data['questions'] as $question) {
                    $assessment->questions()->create($question);
                }
            }

            return $assessment->load('questions');
        });

        return $this->success(new SkillAssessmentResource($assessment), 'Updated');
    }

    public function destroy(SkillAssessment $assessment)
    {
        $assessment->delete();
        return $this->success(null, 'Deleted');
    }

    public function submit(AssessmentSubmitRequest $request, SkillAssessment $assessment)
    {
        abort_unless($request->user()->can('learning.assessments.submit'), 403);
        $result = $this->learning->storeAssessmentResult($assessment->load('questions'), $request->user(), $request->validated()['answers']);
        return $this->success(new SkillResultResource($result), 'Submitted');
    }
}
