<?php

namespace App\Http\Controllers;

use App\Http\Requests\Learning\CourseStoreRequest;
use App\Http\Requests\Learning\CourseUpdateRequest;
use App\Http\Resources\CourseResource;
use App\Models\Course;
use App\Services\LearningService;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LearningCourseController extends Controller
{
    use ApiResponse;

    public function __construct(private LearningService $learning)
    {
        $this->authorizeResource(Course::class, 'course');
    }

    public function index(Request $request)
    {
        $query = Course::query()->with(['tags', 'cover']);

        if (! $request->user()?->hasRole('Admin')) {
            $query->where('is_published', true)->where('is_active', true);
        }

        if ($type = $request->get('type')) {
            $query->where('type', $type);
        }
        if ($level = $request->get('level')) {
            $query->where('level', $level);
        }
        if ($language = $request->get('language')) {
            $query->where('language', $language);
        }
        if ($minRating = $request->get('min_rating')) {
            $query->where('rating_avg', '>=', (float) $minRating);
        }
        if ($minDuration = $request->get('min_duration')) {
            $query->where('duration_minutes', '>=', (int) $minDuration);
        }
        if ($maxDuration = $request->get('max_duration')) {
            $query->where('duration_minutes', '<=', (int) $maxDuration);
        }
        if ($tag = $request->get('tag')) {
            $query->whereHas('tags', fn ($q) => $q->where('slug', $tag)->orWhere('name', $tag));
        }

        $sortBy = $request->get('sort_by', 'published_at');
        $sortDir = strtolower((string) $request->get('sort_dir', 'desc')) === 'asc' ? 'asc' : 'desc';
        if (in_array($sortBy, ['title', 'rating_avg', 'duration_minutes', 'created_at', 'published_at'], true)) {
            $query->orderBy($sortBy, $sortDir);
        }

        $perPage = min(max((int) $request->get('per_page', 12), 1), 100);
        $simple = $request->boolean('simple');
        $paginator = $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);

        return $this->success(CourseResource::collection($paginator));
    }

    public function store(CourseStoreRequest $request)
    {
        $data = $request->validated();

        $course = DB::transaction(function () use ($request, $data) {
            $course = Course::create([
                ...$data,
                'created_by' => $request->user()->id,
                'updated_by' => $request->user()->id,
            ]);

            if (! empty($data['tags'])) {
                $this->learning->syncTags($course, $data['tags']);
            }

            if (! empty($data['modules'])) {
                foreach ($data['modules'] as $module) {
                    $course->modules()->create($module);
                }
            }

            return $course->load(['tags', 'modules', 'cover']);
        });

        return $this->success(new CourseResource($course), 'Created', 201);
    }

    public function show(Course $course)
    {
        if (! request()->user()?->hasRole('Admin') && ! $course->is_published) {
            abort(404);
        }

        return $this->success(new CourseResource($course->load(['tags', 'modules', 'cover'])));
    }

    public function update(CourseUpdateRequest $request, Course $course)
    {
        $data = $request->validated();

        $course = DB::transaction(function () use ($request, $course, $data) {
            $course->update([
                ...$data,
                'updated_by' => $request->user()->id,
            ]);

            if (array_key_exists('tags', $data)) {
                $this->learning->syncTags($course, $data['tags'] ?? []);
            }

            if (array_key_exists('modules', $data)) {
                $course->modules()->delete();
                foreach ($data['modules'] as $module) {
                    $course->modules()->create($module);
                }
            }

            return $course->load(['tags', 'modules', 'cover']);
        });

        return $this->success(new CourseResource($course), 'Updated');
    }

    public function destroy(Course $course)
    {
        $course->delete();
        return $this->success(null, 'Deleted');
    }

    public function search(Request $request)
    {
        $query = Course::query()->with(['tags', 'cover']);
        $term = trim((string) $request->get('q', ''));

        if (! $request->user()?->hasRole('Admin')) {
            $query->where('is_published', true)->where('is_active', true);
        }

        if ($term !== '') {
            $query->whereRaw("search_vector @@ plainto_tsquery('simple', ?)", [$term])
                ->orderByRaw("ts_rank(search_vector, plainto_tsquery('simple', ?)) DESC", [$term]);
        }

        $perPage = min(max((int) $request->get('per_page', 12), 1), 100);
        $paginator = $query->paginate($perPage);

        return $this->success(CourseResource::collection($paginator));
    }
}
