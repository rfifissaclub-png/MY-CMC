<?php

namespace App\Http\Controllers;

use App\Http\Requests\Campus\CampusIncidentStoreRequest;
use App\Http\Requests\Campus\CampusIncidentStatusRequest;
use App\Http\Requests\Campus\CampusIncidentAssignRequest;
use App\Http\Requests\Campus\CampusIncidentAttachmentRequest;
use App\Http\Resources\CampusIncidentResource;
use App\Http\Resources\CampusIncidentAttachmentResource;
use App\Models\CampusIncident;
use App\Models\CampusIncidentAttachment;
use App\Services\CampusIncidentService;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\URL;

class CampusIncidentController extends Controller
{
    use ApiResponse;

    public function __construct(private CampusIncidentService $service)
    {
        $this->authorizeResource(CampusIncident::class, 'incident');
    }

    public function index()
    {
        $query = CampusIncident::query()->with('resource:id,name,type');

        if ($status = request()->get('status')) {
            $query->where('status', $status);
        }
        if ($priority = request()->get('priority')) {
            $query->where('priority', $priority);
        }
        if ($resourceId = request()->get('resource_id')) {
            $query->where('resource_id', $resourceId);
        }
        if ($search = trim((string) request()->get('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('subject', 'ilike', "%{$search}%")
                    ->orWhere('description', 'ilike', "%{$search}%");
            });
        }

        $sortBy = request()->get('sort_by', 'created_at');
        $sortDir = strtolower((string) request()->get('sort_dir', 'desc')) === 'asc' ? 'asc' : 'desc';
        if (in_array($sortBy, ['created_at', 'priority', 'status', 'sla_due_at'], true)) {
            $query->orderBy($sortBy, $sortDir);
        }

        $perPage = min(max((int) request()->get('per_page', 15), 1), 100);
        $simple = request()->boolean('simple');
        $paginator = $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);

        return $this->success(CampusIncidentResource::collection($paginator));
    }

    public function store(CampusIncidentStoreRequest $request)
    {
        $incident = $this->service->store($request->validated(), $request->user());
        return $this->success(new CampusIncidentResource($incident), 'Created', 201);
    }

    public function show(CampusIncident $incident)
    {
        return $this->success(new CampusIncidentResource($incident->load('resource:id,name,type', 'attachments')));
    }

    public function update(CampusIncidentStoreRequest $request, CampusIncident $incident)
    {
        $incident->update($request->validated());
        return $this->success(new CampusIncidentResource($incident), 'Updated');
    }

    public function destroy(CampusIncident $incident)
    {
        $incident->delete();
        return $this->success(null, 'Deleted');
    }

    public function status(CampusIncidentStatusRequest $request, CampusIncident $incident)
    {
        $this->authorize('status', $incident);
        $incident = $this->service->changeStatus($incident, $request->validated()['status']);
        return $this->success(new CampusIncidentResource($incident), 'Status updated');
    }

    public function assign(CampusIncidentAssignRequest $request, CampusIncident $incident)
    {
        $this->authorize('assign', $incident);
        $incident = $this->service->assign($incident, $request->validated()['assigned_to']);
        return $this->success(new CampusIncidentResource($incident), 'Assigned');
    }

    public function upload(CampusIncidentAttachmentRequest $request, CampusIncident $incident)
    {
        $this->authorize('uploadAttachment', $incident);
        $result = $this->service->uploadAttachment($incident, $request->file('file'), $request->user());
        return $this->success(new CampusIncidentAttachmentResource($result['attachment']), 'Uploaded');
    }

    public function signedUrl(CampusIncidentAttachment $attachment)
    {
        $this->authorize('view', $attachment);
        $url = URL::temporarySignedRoute('campus.incidents.attachments.download', now()->addMinutes(10), [
            'attachment' => $attachment->id,
        ]);
        return $this->success(['url' => $url]);
    }

    public function download(CampusIncidentAttachment $attachment)
    {
        $this->authorize('view', $attachment);
        return response()->download(storage_path('app/'.$attachment->storage_path));
    }
}
