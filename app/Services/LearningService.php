<?php

namespace App\Services;

use App\Models\Course;
use App\Models\CourseTag;
use App\Models\SkillAssessment;
use App\Models\SkillResult;
use App\Models\User;
use App\Models\UserProgress;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class LearningService
{
    public function syncTags(Course $course, array $tags): void
    {
        $tagIds = collect($tags)
            ->filter()
            ->map(fn ($tag) => trim((string) $tag))
            ->filter()
            ->map(function (string $name) {
                $slug = Str::slug($name);
                $tag = CourseTag::firstOrCreate(['slug' => $slug], ['name' => $name]);
                return $tag->id;
            })
            ->unique()
            ->values();

        $course->tags()->sync($tagIds);
    }

    public function storeAssessmentResult(SkillAssessment $assessment, User $user, array $answers): SkillResult
    {
        return DB::transaction(function () use ($assessment, $user, $answers) {
            $questions = $assessment->questions;
            $answerMap = collect($answers)->keyBy('question_id');

            $score = 0;
            $maxScore = 0;
            $domainScores = [];
            $domainMax = [];

            foreach ($questions as $question) {
                $weight = (int) $question->weight;
                $maxScore += $weight;
                $domain = $question->domain ?? 'general';
                $domainMax[$domain] = ($domainMax[$domain] ?? 0) + $weight;

                $provided = $answerMap->get($question->id)['answer'] ?? null;
                $correct = $question->correct_answer;

                $isCorrect = $this->compareAnswer($provided, $correct);
                if ($isCorrect) {
                    $score += $weight;
                    $domainScores[$domain] = ($domainScores[$domain] ?? 0) + $weight;
                }
            }

            $radar = collect($domainMax)->mapWithKeys(function ($max, $domain) use ($domainScores) {
                $value = (int) ($domainScores[$domain] ?? 0);
                $percent = $max > 0 ? round(($value / $max) * 100, 2) : 0;
                return [$domain => $percent];
            })->toArray();

            return SkillResult::create([
                'assessment_id' => $assessment->id,
                'user_id' => $user->id,
                'score' => $score,
                'max_score' => $maxScore,
                'result' => [
                    'answers' => $answers,
                    'radar' => $radar,
                    'percentage' => $maxScore > 0 ? round(($score / $maxScore) * 100, 2) : 0,
                ],
            ]);
        });
    }

    public function recommendationsFor(User $user, int $limit = 6): Collection
    {
        $latestResult = $user->skillResults()->latest()->first();
        $level = 'beginner';

        if ($latestResult && $latestResult->max_score > 0) {
            $percent = ($latestResult->score / $latestResult->max_score) * 100;
            if ($percent >= 80) {
                $level = 'advanced';
            } elseif ($percent >= 50) {
                $level = 'intermediate';
            }
        }

        return Course::query()
            ->where('is_active', true)
            ->where('is_published', true)
            ->where('level', $level)
            ->with(['tags', 'cover'])
            ->orderByDesc('rating_avg')
            ->orderByDesc('published_at')
            ->limit($limit)
            ->get();
    }

    public function updateProgress(User $user, array $payload): UserProgress
    {
        $progress = UserProgress::updateOrCreate(
            [
                'user_id' => $user->id,
                'course_id' => $payload['course_id'],
                'module_id' => $payload['module_id'] ?? null,
            ],
            [
                'progress_percent' => $payload['progress_percent'],
                'status' => $payload['status'],
                'last_accessed_at' => now(),
                'completed_at' => $payload['status'] === 'completed' ? now() : null,
            ]
        );

        return $progress;
    }

    private function compareAnswer($provided, $correct): bool
    {
        if ($correct === null) {
            return false;
        }

        if (is_array($correct)) {
            $providedArray = is_array($provided) ? $provided : [$provided];
            sort($providedArray);
            $correctArray = $correct;
            sort($correctArray);
            return $providedArray === $correctArray;
        }

        return $provided === $correct;
    }
}
