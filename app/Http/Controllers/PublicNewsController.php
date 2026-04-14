<?php

namespace App\Http\Controllers;

use App\Http\Resources\PublicNewsResource;
use App\Models\PublicNews;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class PublicNewsController extends Controller
{
    use ApiResponse;
    public function index(Request $request)
    {
        $this->authorize('viewAny', PublicNews::class);
        $perPage = (int) $request->input('per_page', 15);
        $news = PublicNews::query()->with('cover')->orderByDesc('published_at')->paginate($perPage);
        return $this->success(PublicNewsResource::collection($news));
    }

    public function store(Request $request)
    {
        $this->authorize('create', PublicNews::class);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'summary' => ['nullable', 'string', 'max:255'],
            'body' => ['required', 'string'],
            'cover_media_id' => ['nullable', 'integer', 'exists:media,id'],
            'is_published' => ['boolean'],
            'published_at' => ['nullable', 'date'],
        ]);

        $news = PublicNews::create([
            ...$validated,
            'created_by' => $request->user()->id,
        ]);

        return $this->success(new PublicNewsResource($news->load('cover')), 'Created', 201);
    }

    public function show(PublicNews $news)
    {
        $this->authorize('view', $news);
        return $this->success(new PublicNewsResource($news->load('cover')));
    }

    public function update(Request $request, PublicNews $news)
    {
        $this->authorize('update', $news);
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'summary' => ['nullable', 'string', 'max:255'],
            'body' => ['sometimes', 'string'],
            'cover_media_id' => ['nullable', 'integer', 'exists:media,id'],
            'is_published' => ['boolean'],
            'published_at' => ['nullable', 'date'],
        ]);
        $news->update($validated);

        return $this->success(new PublicNewsResource($news->load('cover')));
    }

    public function destroy(PublicNews $news)
    {
        $this->authorize('delete', $news);
        $news->delete();
        return $this->success(null, 'Deleted');
    }

    public function publicIndex(Request $request)
    {
        $perPage = (int) $request->input('per_page', 6);
        $news = PublicNews::query()
            ->where('is_published', true)
            ->where(function ($q) {
                $q->whereNull('published_at')->orWhere('published_at', '<=', now());
            })
            ->with('cover')
            ->orderByDesc('published_at')
            ->paginate($perPage);

        return $this->success(PublicNewsResource::collection($news));
    }

    public function publicShow(PublicNews $news)
    {
        abort_unless($news->is_published, 404);
        return $this->success(new PublicNewsResource($news->load('cover')));
    }
}
