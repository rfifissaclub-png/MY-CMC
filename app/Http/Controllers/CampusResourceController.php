<?php

namespace App\Http\Controllers;

use App\Http\Requests\Campus\CampusResourceRequest;
use App\Http\Resources\CampusResourceResource;
use App\Models\CampusResource;
use App\Traits\ApiResponse;

class CampusResourceController extends Controller
{
    use ApiResponse;

    public function __construct()
    {
        $this->authorizeResource(CampusResource::class, 'resource');
    }

    public function index()
    {
        $query = CampusResource::query();

        if ($type = request()->get('type')) {
            $query->where('type', $type);
        }
        if (request()->has('is_active')) {
            $query->where('is_active', filter_var(request()->get('is_active'), FILTER_VALIDATE_BOOLEAN));
        }

        $sortBy = request()->get('sort_by', 'name');
        $sortDir = strtolower((string) request()->get('sort_dir', 'asc')) === 'desc' ? 'desc' : 'asc';
        if (in_array($sortBy, ['name', 'type', 'created_at'], true)) {
            $query->orderBy($sortBy, $sortDir);
        }

        $perPage = min(max((int) request()->get('per_page', 15), 1), 100);
        $simple = request()->boolean('simple');
        $paginator = $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);

        return $this->success(CampusResourceResource::collection($paginator));
    }

    public function store(CampusResourceRequest $request)
    {
        $data = $request->validated();
        $data['created_by'] = $request->user()->id;
        $resource = CampusResource::create($data);
        return $this->success(new CampusResourceResource($resource), 'Created', 201);
    }

    public function show(CampusResource $resource)
    {
        return $this->success(new CampusResourceResource($resource));
    }

    public function update(CampusResourceRequest $request, CampusResource $resource)
    {
        $resource->update($request->validated());
        return $this->success(new CampusResourceResource($resource), 'Updated');
    }

    public function destroy(CampusResource $resource)
    {
        $resource->delete();
        return $this->success(null, 'Deleted');
    }
}
