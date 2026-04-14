<?php

namespace App\Http\Controllers;

use App\Http\Requests\Learning\GoalUpdateRequest;
use App\Http\Requests\Learning\ProgressUpdateRequest;
use App\Http\Resources\CourseResource;
use App\Http\Resources\SkillResultResource;
use App\Models\LearningGoal;
use App\Services\LearningService;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class LearningProfileController extends Controller
{
    use ApiResponse;

    public function __construct(private LearningService $learning)
    {
    }

    public function show(Request $request)
    {
        $user = $request->user();
        abort_unless($user->can('learning.profile.view'), 403);
        $progress = $user->learningProgress()->with('course')->get();
        $completed = $progress->where('status', 'completed')->count();
        $inProgress = $progress->where('status', 'in_progress')->count();
        $resume = $progress->sortByDesc('last_accessed_at')->first();
        $goal = $user->learningGoal;
        $latestResult = $user->skillResults()->latest()->first();

        return $this->success([
            'summary' => [
                'completed_courses' => $completed,
                'in_progress_courses' => $inProgress,
                'total_courses' => $progress->count(),
            ],
            'resume' => $resume ? [
                'course' => new CourseResource($resume->course),
                'progress_percent' => $resume->progress_percent,
                'status' => $resume->status,
                'last_accessed_at' => optional($resume->last_accessed_at)->toIso8601String(),
            ] : null,
            'goal' => $goal ? [
                'weekly_minutes' => $goal->weekly_minutes,
                'weekly_courses' => $goal->weekly_courses,
            ] : [
                'weekly_minutes' => 120,
                'weekly_courses' => 1,
            ],
            'badges' => $user->badges()->get(['id', 'name', 'description', 'icon_path']),
            'certifications' => $user->certifications()->get(['id', 'name', 'description', 'issuer']),
            'latest_assessment' => $latestResult ? new SkillResultResource($latestResult) : null,
        ]);
    }

    public function updateGoal(GoalUpdateRequest $request)
    {
        abort_unless($request->user()->can('learning.profile.update'), 403);
        $goal = LearningGoal::updateOrCreate(
            ['user_id' => $request->user()->id],
            $request->validated()
        );

        return $this->success([
            'weekly_minutes' => $goal->weekly_minutes,
            'weekly_courses' => $goal->weekly_courses,
        ], 'Updated');
    }

    public function updateProgress(ProgressUpdateRequest $request)
    {
        abort_unless($request->user()->can('learning.profile.update'), 403);
        $progress = $this->learning->updateProgress($request->user(), $request->validated());
        return $this->success($progress, 'Updated');
    }
}
