<?php

namespace App\Http\Controllers;

use App\Services\LearningService;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use App\Http\Resources\CourseResource;

class LearningAssistantController extends Controller
{
    use ApiResponse;

    public function __construct(private LearningService $learning)
    {
    }

    public function ask(Request $request)
    {
        $payload = $request->validate([
            'question' => ['required', 'string', 'max:500'],
        ]);

        $user = $request->user();
        abort_unless($user->can('learning.assistant.use'), 403);
        $recommendations = $this->learning->recommendationsFor($user, 4);

        $message = 'Voici des ressources adaptees pour vous aider.';
        if ($user->hasRole('Formateur')) {
            $message = 'Voici des ressources et parcours a recommander a vos groupes.';
        } elseif ($user->hasRole('Direction')) {
            $message = 'Voici des ressources prioritaires pour la strategie competences.';
        }

        return $this->success([
            'question' => $payload['question'],
            'message' => $message,
            'suggestions' => CourseResource::collection($recommendations),
        ]);
    }
}
