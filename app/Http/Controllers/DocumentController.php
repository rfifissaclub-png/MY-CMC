<?php

namespace App\Http\Controllers;

use App\Http\Requests\DocumentStoreRequest;
use App\Http\Resources\DocumentResource;
use App\Models\Document;
use App\Services\DocumentService;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;

class DocumentController extends Controller
{
    use ApiResponse;

    public function __construct(private DocumentService $documentService)
    {
        $this->authorizeResource(Document::class, 'document');
    }

    public function index()
    {
        $query = Document::query()
            ->select(['id', 'title', 'description', 'visibility', 'module_id', 'group_id', 'created_at'])
            ->with('targets')
            ->where('is_active', true);

        if ($visibility = request()->get('visibility')) {
            $query->where('visibility', $visibility);
        }

        if ($moduleId = request()->integer('module_id')) {
            $query->where('module_id', $moduleId);
        }

        if ($groupId = request()->integer('group_id')) {
            $query->where('group_id', $groupId);
        }

        $query->orderByDesc('created_at');

        $perPage = min(max((int) request()->get('per_page', 15), 1), 100);
        $simple = request()->boolean('simple');
        $user = request()->user();
        $rolesHash = md5(implode('|', $user->roles->pluck('name')->all()));
        $queryKey = md5(http_build_query([
            'visibility' => $visibility,
            'module_id' => $moduleId,
            'group_id' => $groupId,
            'per_page' => $perPage,
            'simple' => $simple ? 1 : 0,
        ]));
        $cacheKey = "documents:index:{$user->id}:{$rolesHash}:{$queryKey}";

        $docs = Cache::tags(['documents'])->remember($cacheKey, 30, function () use ($query, $simple, $perPage) {
            return $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);
        });

        return $this->success(DocumentResource::collection($docs));
    }

    public function store(DocumentStoreRequest $request)
    {
        $doc = $this->documentService->store($request->validated(), $request->user());
        return $this->success(new DocumentResource($doc), 'Uploaded', 201);
    }

    public function show(Document $document)
    {
        return $this->success(new DocumentResource($document->load('targets')));
    }

    public function destroy(Document $document)
    {
        $document->delete();
        return $this->success(null, 'Deleted');
    }

    public function signedUrl(Document $document)
    {
        $this->authorize('view', $document);

        $url = URL::temporarySignedRoute(
            'documents.download',
            now()->addMinutes(10),
            ['document' => $document->id]
        );

        return $this->success(['url' => $url], 'Signed URL generated');
    }

    public function download(Document $document)
    {
        $this->authorize('view', $document);
        return Storage::disk('local')->download($document->storage_path, basename($document->storage_path));
    }
}
