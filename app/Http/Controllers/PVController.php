<?php

namespace App\Http\Controllers;

use App\Http\Requests\PVGenerateRequest;
use App\Models\GradePV;
use App\Services\GradesService;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;

class PVController extends Controller
{
    use ApiResponse;

    public function __construct(private GradesService $gradesService)
    {
    }

    public function index()
    {
        $this->authorize('viewAny', GradePV::class);
        $query = GradePV::query()->orderByDesc('generated_at')->orderByDesc('id');
        if ($moduleId = request()->get('module_id')) {
            $query->where('module_id', $moduleId);
        }
        if ($groupId = request()->get('group_id')) {
            $query->where('group_id', $groupId);
        }
        if ($semesterId = request()->get('semester_id')) {
            $query->where('semester_id', $semesterId);
        }
        if ($start = request()->get('start_date')) {
            $query->whereDate('generated_at', '>=', $start);
        }
        if ($end = request()->get('end_date')) {
            $query->whereDate('generated_at', '<=', $end);
        }
        $perPage = min(max((int) request()->get('per_page', 15), 1), 100);
        $simple = request()->boolean('simple');
        $pvs = $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);

        return $this->success($pvs);
    }

    public function generate(PVGenerateRequest $request)
    {
        $this->authorize('create', GradePV::class);
        $pv = $this->gradesService->generatePV($request->validated(), $request->user());
        return $this->success($pv, 'PV generated');
    }

    public function signedUrl(GradePV $pv)
    {
        $this->authorize('view', $pv);

        $url = URL::temporarySignedRoute(
            'pvs.download',
            now()->addMinutes(10),
            ['pv' => $pv->id]
        );

        return $this->success(['url' => $url], 'Signed URL generated');
    }

    public function download(GradePV $pv)
    {
        $this->authorize('view', $pv);
        return Storage::disk('local')->download($pv->file_path, ($pv->pv_number ?: 'pv').'.pdf');
    }
}
