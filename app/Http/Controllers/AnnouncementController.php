<?php

namespace App\Http\Controllers;

use App\Http\Requests\AnnouncementStoreRequest;
use App\Http\Resources\AnnouncementResource;
use App\Models\Announcement;
use App\Services\AnnouncementService;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Cache;

class AnnouncementController extends Controller
{
    use ApiResponse;

    public function __construct(private AnnouncementService $announcementService)
    {
    }

    public function index()
    {
        $this->authorize('viewAny', Announcement::class);

        $query = Announcement::query()->orderByDesc('created_at');

        if ($status = request()->get('status')) {
            $query->where('status', $status);
        }

        $perPage = min(max((int) request()->get('per_page', 15), 1), 100);
        $simple = request()->boolean('simple');
        $announcements = $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);

        return $this->success(AnnouncementResource::collection($announcements));
    }

    public function store(AnnouncementStoreRequest $request)
    {
        $this->authorize('create', Announcement::class);
        $announcement = $this->announcementService->store($request->validated(), $request->user());
        return $this->success(new AnnouncementResource($announcement), 'Created', 201);
    }

    public function show(Announcement $announcement)
    {
        $this->authorize('view', $announcement);
        return $this->success(new AnnouncementResource($announcement));
    }

    public function update(AnnouncementStoreRequest $request, Announcement $announcement)
    {
        $this->authorize('update', $announcement);
        $announcement = $this->announcementService->update($announcement, $request->validated());
        return $this->success(new AnnouncementResource($announcement), 'Updated');
    }

    public function destroy(Announcement $announcement)
    {
        $this->authorize('delete', $announcement);
        $announcement->delete();
        return $this->success(null, 'Deleted');
    }

    public function publish(Announcement $announcement)
    {
        $announcement = $this->announcementService->publish($announcement, request()->user());
        return $this->success(new AnnouncementResource($announcement), 'Published');
    }

    public function targeted()
    {
        $perPage = min(max((int) request()->get('per_page', 15), 1), 100);
        $simple = request()->boolean('simple');
        $user = request()->user();
        $queryKey = md5(http_build_query([
            'per_page' => $perPage,
            'simple' => $simple ? 1 : 0,
        ]));
        $cacheKey = "announcements:targeted:{$user->id}:{$queryKey}";

        $announcements = Cache::tags(['announcements'])->remember($cacheKey, 30, function () use ($user, $perPage, $simple) {
            return $this->announcementService->targetedForUser($user, $perPage, $simple);
        });

        return $this->success(AnnouncementResource::collection($announcements));
    }

    public function read(Announcement $announcement)
    {
        $this->authorize('view', $announcement);
        $this->announcementService->markRead($announcement, request()->user());

        return $this->success(null, 'Read receipt recorded');
    }

    public function stats(Announcement $announcement)
    {
        if (!request()->user()->hasAnyRole(['Admin', 'Direction', 'Chef de pole'])) {
            return $this->error('Forbidden.', 403);
        }

        $this->authorize('view', $announcement);
        return $this->success($this->announcementService->stats($announcement));
    }
}
