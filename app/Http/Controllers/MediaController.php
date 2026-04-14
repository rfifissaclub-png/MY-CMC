<?php

namespace App\Http\Controllers;

use App\Http\Requests\Media\MediaStoreRequest;
use App\Http\Requests\Media\MediaUpdateRequest;
use App\Http\Resources\MediaAlbumResource;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use App\Models\MediaAlbum;
use App\Models\MediaTag;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    use ApiResponse;
    public function index(Request $request)
    {
        $this->authorize('viewAny', Media::class);

        $query = Media::query()->with(['tags', 'albums']);

        if ($request->filled('is_public')) {
            $query->where('is_public', $request->boolean('is_public'));
        }
        if ($request->filled('tag')) {
            $tag = $request->string('tag')->toString();
            $query->whereHas('tags', fn ($q) => $q->where('name', $tag));
        }
        if ($request->filled('album')) {
            $album = $request->string('album')->toString();
            $query->whereHas('albums', fn ($q) => $q->where('slug', $album));
        }

        $perPage = (int) $request->input('per_page', 15);
        $media = $query->orderByDesc('id')->paginate($perPage);

        return $this->success(MediaResource::collection($media));
    }

    public function store(MediaStoreRequest $request)
    {
        $this->authorize('create', Media::class);

        $file = $request->file('file');
        $path = $file->store('media/original', 'local');

        [$width, $height] = @getimagesize($file->getRealPath()) ?: [null, null];

        $media = Media::create([
            'title' => $request->string('title')->toString(),
            'description' => $request->string('description')->toString() ?: null,
            'original_path' => $path,
            'width' => $width,
            'height' => $height,
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'source' => $request->string('source')->toString() ?: null,
            'author' => $request->string('author')->toString() ?: null,
            'license' => $request->string('license')->toString() ?: null,
            'attribution' => $request->string('attribution')->toString() ?: null,
            'is_public' => $request->boolean('is_public', true),
            'published_at' => $request->date('published_at'),
            'created_by' => $request->user()->id,
        ]);

        $this->syncTags($media, $request->input('tags', []));
        $this->syncAlbums($media, $request->input('albums', []));

        return $this->success(new MediaResource($media->fresh(['tags', 'albums'])), 'Created', 201);
    }

    public function show(Media $media)
    {
        $this->authorize('view', $media);
        return $this->success(new MediaResource($media->load(['tags', 'albums'])));
    }

    public function update(MediaUpdateRequest $request, Media $media)
    {
        $this->authorize('update', $media);

        $media->fill($request->only([
            'title',
            'description',
            'is_public',
            'published_at',
            'source',
            'author',
            'license',
            'attribution',
        ]));
        $media->save();

        if ($request->has('tags')) {
            $this->syncTags($media, $request->input('tags', []));
        }
        if ($request->has('albums')) {
            $this->syncAlbums($media, $request->input('albums', []));
        }

        return $this->success(new MediaResource($media->fresh(['tags', 'albums'])));
    }

    public function destroy(Media $media)
    {
        $this->authorize('delete', $media);
        Storage::disk('local')->delete([$media->original_path, $media->optimized_path]);
        $media->delete();

        return $this->success(null, 'Deleted');
    }

    public function publicIndex(Request $request)
    {
        $query = Media::query()
            ->where('is_public', true)
            ->where(function ($q) {
                $q->whereNull('published_at')->orWhere('published_at', '<=', now());
            })
            ->with(['tags', 'albums']);

        if ($request->filled('tag')) {
            $tag = $request->string('tag')->toString();
            $query->whereHas('tags', fn ($q) => $q->where('name', $tag));
        }
        if ($request->filled('album')) {
            $album = $request->string('album')->toString();
            $query->whereHas('albums', fn ($q) => $q->where('slug', $album));
        }

        $perPage = (int) $request->input('per_page', 24);
        $media = $query->orderByDesc('id')->paginate($perPage);

        return $this->success(MediaResource::collection($media));
    }

    public function publicShow(Media $media)
    {
        abort_unless($media->is_public, 404);
        return Storage::disk('local')->response($media->original_path);
    }

    public function publicOptimized(Media $media)
    {
        abort_unless($media->is_public && $media->optimized_path, 404);
        return Storage::disk('local')->response($media->optimized_path);
    }

    public function albums(Request $request)
    {
        $this->authorize('viewAny', MediaAlbum::class);
        $albums = MediaAlbum::query()->withCount('media')->orderBy('name')->get();
        return $this->success(MediaAlbumResource::collection($albums));
    }

    public function publicAlbums()
    {
        $albums = MediaAlbum::query()->where('is_public', true)->withCount('media')->orderBy('name')->get();
        return $this->success(MediaAlbumResource::collection($albums));
    }

    private function syncTags(Media $media, array $tags): void
    {
        $tagIds = collect($tags)
            ->filter()
            ->map(fn ($name) => MediaTag::firstOrCreate(['name' => $name])->id)
            ->all();
        $media->tags()->sync($tagIds);
    }

    private function syncAlbums(Media $media, array $albums): void
    {
        $albumIds = collect($albums)
            ->filter()
            ->map(function ($nameOrSlug) {
                $slug = str($nameOrSlug)->slug()->toString();
                return MediaAlbum::firstOrCreate(['slug' => $slug], ['name' => $nameOrSlug])->id;
            })
            ->all();
        $media->albums()->sync($albumIds);
    }
}
