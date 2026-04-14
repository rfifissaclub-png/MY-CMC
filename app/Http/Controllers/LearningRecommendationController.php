<?php

namespace App\Http\Controllers;

use App\Http\Resources\CourseResource;
use App\Services\LearningService;
use App\Traits\ApiResponse;

class LearningRecommendationController extends Controller
{
    use ApiResponse;

    public function __construct(private LearningService $learning)
    {
    }

    public function index()
    {
        $user = request()->user();
        abort_unless($user->can('learning.recommendations.view'), 403);
        $courses = $this->learning->recommendationsFor($user);
        return $this->success(CourseResource::collection($courses));
    }
}
