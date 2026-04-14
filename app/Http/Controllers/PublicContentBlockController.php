<?php

namespace App\Http\Controllers;

use App\Http\Resources\PublicContentBlockResource;
use App\Models\PublicContentBlock;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class PublicContentBlockController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $this->authorize('viewAny', PublicContentBlock::class);
        $query = PublicContentBlock::query();
        if ($request->filled('key')) {
            $query->where('key', $request->string('key')->toString());
        }
        $blocks = $query->orderBy('key')->get();

        return $this->success(PublicContentBlockResource::collection($blocks));
    }

    public function store(Request $request)
    {
        $this->authorize('create', PublicContentBlock::class);
        $validated = $request->validate([
            'key' => ['required', 'string', 'max:64', 'unique:public_content_blocks,key'],
            'title' => ['nullable', 'string', 'max:255'],
            'body' => ['nullable', 'string'],
            'data' => ['nullable', 'array'],
            'is_public' => ['boolean'],
        ]);

        $block = PublicContentBlock::create([
            ...$validated,
            'updated_by' => $request->user()->id,
        ]);

        return $this->success(new PublicContentBlockResource($block), 'Created', 201);
    }

    public function show(PublicContentBlock $content)
    {
        $this->authorize('view', $content);
        return $this->success(new PublicContentBlockResource($content));
    }

    public function update(Request $request, PublicContentBlock $content)
    {
        $this->authorize('update', $content);
        $validated = $request->validate([
            'title' => ['nullable', 'string', 'max:255'],
            'body' => ['nullable', 'string'],
            'data' => ['nullable', 'array'],
            'is_public' => ['boolean'],
        ]);

        $content->update([
            ...$validated,
            'updated_by' => $request->user()->id,
        ]);

        return $this->success(new PublicContentBlockResource($content));
    }

    public function destroy(PublicContentBlock $content)
    {
        $this->authorize('delete', $content);
        $content->delete();
        return $this->success(null, 'Deleted');
    }

    public function publicIndex(Request $request)
    {
        $query = PublicContentBlock::query()->where('is_public', true);
        if ($request->filled('key')) {
            $query->where('key', $request->string('key')->toString());
        }
        $blocks = $query->orderBy('key')->get();

        return $this->success(PublicContentBlockResource::collection($blocks));
    }
}
