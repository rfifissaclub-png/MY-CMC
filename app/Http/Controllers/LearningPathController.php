<?php

namespace App\Http\Controllers;

use App\Http\Resources\LearningPathResource;
use App\Models\LearningPath;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LearningPathController extends Controller
{
    use ApiResponse;

    public function __construct()
    {
        $this->authorizeResource(LearningPath::class, 'path');
    }

    public function index(Request $request)
    {
        $query = LearningPath::query()->with('courses');

        if (! $request->user()?->hasRole('Admin')) {
            $query->where('is_published', true)->where('is_active', true);
        }

        if ($level = $request->get('level')) {
            $query->where('level', $level);
        }

        $perPage = min(max((int) $request->get('per_page', 12), 1), 100);
        $paginator = $query->paginate($perPage);

        return $this->success(LearningPathResource::collection($paginator));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'summary' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'level' => ['required', 'string', 'max:50'],
            'duration_minutes' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['boolean'],
            'is_published' => ['boolean'],
            'published_at' => ['nullable', 'date'],
            'courses' => ['nullable', 'array'],
            'courses.*.course_id' => ['required', 'integer', 'exists:courses,id'],
            'courses.*.position' => ['nullable', 'integer', 'min:1'],
        ]);

        $path = DB::transaction(function () use ($validated, $request) {
            $path = LearningPath::create([
                ...$validated,
                'created_by' => $request->user()->id,
                'updated_by' => $request->user()->id,
            ]);

            if (! empty($validated['courses'])) {
                $sync = [];
                foreach ($validated['courses'] as $course) {
                    $sync[$course['course_id']] = ['position' => $course['position'] ?? 1];
                }
                $path->courses()->sync($sync);
            }

            return $path->load('courses');
        });

        return $this->success(new LearningPathResource($path), 'Created', 201);
    }

    public function show(LearningPath $path)
    {
        if (! request()->user()?->hasRole('Admin') && ! $path->is_published) {
            abort(404);
        }

        return $this->success(new LearningPathResource($path->load('courses')));
    }

    public function update(Request $request, LearningPath $path)
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'summary' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'level' => ['sometimes', 'string', 'max:50'],
            'duration_minutes' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['boolean'],
            'is_published' => ['boolean'],
            'published_at' => ['nullable', 'date'],
            'courses' => ['nullable', 'array'],
            'courses.*.course_id' => ['required', 'integer', 'exists:courses,id'],
            'courses.*.position' => ['nullable', 'integer', 'min:1'],
        ]);

        $path = DB::transaction(function () use ($validated, $request, $path) {
            $path->update([
                ...$validated,
                'updated_by' => $request->user()->id,
            ]);

            if (array_key_exists('courses', $validated)) {
                $sync = [];
                foreach ($validated['courses'] as $course) {
                    $sync[$course['course_id']] = ['position' => $course['position'] ?? 1];
                }
                $path->courses()->sync($sync);
            }

            return $path->load('courses');
        });

        return $this->success(new LearningPathResource($path), 'Updated');
    }

    public function destroy(LearningPath $path)
    {
        $path->delete();
        return $this->success(null, 'Deleted');
    }
}
