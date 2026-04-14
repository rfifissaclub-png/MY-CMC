<?php

namespace App\Http\Controllers;

use App\Http\Requests\Campus\CampusReservationRequest;
use App\Http\Requests\Campus\CampusReservationActionRequest;
use App\Http\Resources\CampusReservationResource;
use App\Models\CampusReservation;
use App\Services\CampusReservationService;
use App\Traits\ApiResponse;

class CampusReservationController extends Controller
{
    use ApiResponse;

    public function __construct(private CampusReservationService $service)
    {
        $this->authorizeResource(CampusReservation::class, 'reservation');
    }

    public function index()
    {
        $query = CampusReservation::query()->with('resource:id,name,type');

        if ($resourceId = request()->get('resource_id')) {
            $query->where('resource_id', $resourceId);
        }
        if ($status = request()->get('status')) {
            $query->where('status', $status);
        }

        $sortBy = request()->get('sort_by', 'starts_at');
        $sortDir = strtolower((string) request()->get('sort_dir', 'asc')) === 'desc' ? 'desc' : 'asc';
        if (in_array($sortBy, ['starts_at', 'created_at', 'status'], true)) {
            $query->orderBy($sortBy, $sortDir);
        }

        $perPage = min(max((int) request()->get('per_page', 15), 1), 100);
        $simple = request()->boolean('simple');
        $paginator = $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);

        return $this->success(CampusReservationResource::collection($paginator));
    }

    public function store(CampusReservationRequest $request)
    {
        $reservation = $this->service->store($request->validated(), $request->user());
        return $this->success(new CampusReservationResource($reservation), 'Created', 201);
    }

    public function show(CampusReservation $reservation)
    {
        return $this->success(new CampusReservationResource($reservation->load('resource:id,name,type')));
    }

    public function update(CampusReservationRequest $request, CampusReservation $reservation)
    {
        $reservation->update($request->validated());
        return $this->success(new CampusReservationResource($reservation), 'Updated');
    }

    public function destroy(CampusReservation $reservation)
    {
        $reservation->delete();
        return $this->success(null, 'Deleted');
    }

    public function approve(CampusReservationActionRequest $request, CampusReservation $reservation)
    {
        $this->authorize('approve', $reservation);
        $reservation = $this->service->approve($reservation, $request->user());
        return $this->success(new CampusReservationResource($reservation), 'Approved');
    }

    public function reject(CampusReservationActionRequest $request, CampusReservation $reservation)
    {
        $this->authorize('approve', $reservation);
        $reservation = $this->service->reject($reservation, $request->user());
        return $this->success(new CampusReservationResource($reservation), 'Rejected');
    }

    public function cancel(CampusReservationActionRequest $request, CampusReservation $reservation)
    {
        $this->authorize('cancel', $reservation);
        $reservation = $this->service->cancel($reservation);
        return $this->success(new CampusReservationResource($reservation), 'Cancelled');
    }
}
