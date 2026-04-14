<?php

namespace App\Http\Controllers;

use App\Http\Requests\CrudRequest;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use App\Models\Pole;
use App\Models\Filiere;
use App\Models\Group;
use App\Models\Module;
use App\Models\AcademicYear;
use App\Models\Semester;
use App\Models\ModuleOffer;
use App\Models\TeachingAssignment;
use App\Models\Room;
use App\Models\ScheduleSession;
use App\Models\ExamSession;
use Illuminate\Support\Facades\Cache;

class CrudController extends Controller
{
    use ApiResponse;

    protected function modelClass(Request $request): string
    {
        $name = $request->route()->getName();
        $resource = $name ? explode('.', $name)[0] : null;
        $map = [
            'poles' => Pole::class,
            'filieres' => Filiere::class,
            'groups' => Group::class,
            'modules' => Module::class,
            'academic-years' => AcademicYear::class,
            'semesters' => Semester::class,
            'module-offers' => ModuleOffer::class,
            'teaching-assignments' => TeachingAssignment::class,
            'rooms' => Room::class,
            'sessions' => ScheduleSession::class,
            'exams' => ExamSession::class,
        ];
        if (!$resource || !isset($map[$resource])) {
            abort(400, 'Invalid resource');
        }
        return $map[$resource];
    }

    private function resourceName(Request $request): ?string
    {
        $name = $request->route()?->getName();
        return $name ? explode('.', $name)[0] : null;
    }

    private function searchableColumns(string $resource): array
    {
        return [
            'poles' => ['name', 'code'],
            'filieres' => ['name', 'code'],
            'groups' => ['name', 'code'],
            'modules' => ['name', 'code'],
            'academic-years' => ['label'],
            'semesters' => ['number'],
            'rooms' => ['name', 'code'],
            'sessions' => [],
            'exams' => [],
            'module-offers' => [],
            'teaching-assignments' => [],
        ][$resource] ?? [];
    }

    private function selectColumns(string $resource): ?array
    {
        return [
            'poles' => ['id', 'code', 'name', 'description'],
            'filieres' => ['id', 'pole_id', 'code', 'name', 'level', 'description'],
            'groups' => ['id', 'filiere_id', 'academic_year_id', 'code', 'name', 'capacity', 'description'],
            'modules' => ['id', 'code', 'name', 'description', 'hours_theory', 'hours_practice'],
            'academic-years' => ['id', 'label', 'start_date', 'end_date', 'is_active'],
            'semesters' => ['id', 'academic_year_id', 'number', 'start_date', 'end_date'],
            'rooms' => ['id', 'code', 'name', 'capacity', 'location'],
        ][$resource] ?? null;
    }

    public function index(Request $request)
    {
        $modelClass = $this->modelClass($request);
        $this->authorize('viewAny', $modelClass);

        $resourceName = $this->resourceName($request);
        $query = $modelClass::query();

        if ($resourceName && ($select = $this->selectColumns($resourceName))) {
            $query->select($select);
        }

        if ($request->has('q')) {
            $search = (string) $request->get('q');
            $columns = $resourceName ? $this->searchableColumns($resourceName) : [];

            if (!empty($columns)) {
                $query->where(function ($q) use ($search, $columns) {
                    foreach ($columns as $column) {
                        $q->orWhere($column, 'ilike', "%{$search}%");
                    }
                });
            }
        }

        if ($resourceName === 'filieres' && $request->filled('pole_id')) {
            $query->where('pole_id', (int) $request->get('pole_id'));
        }
        if ($resourceName === 'groups' && $request->filled('filiere_id')) {
            $query->where('filiere_id', (int) $request->get('filiere_id'));
        }

        $perPage = min(max((int) $request->get('per_page', 15), 1), 100);
        $simple = $request->boolean('simple');

        $cacheable = in_array($resourceName, [
            'poles',
            'filieres',
            'groups',
            'modules',
            'academic-years',
            'semesters',
            'rooms',
        ], true);

        if ($cacheable) {
            $queryKey = http_build_query($request->query());
            $cacheKey = 'reference:list:'.$resourceName.':'.md5($queryKey.":{$perPage}:{$simple}");
            $paginator = Cache::tags(['reference'])->remember($cacheKey, 60, function () use ($query, $simple, $perPage) {
                return $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);
            });
        } else {
            $paginator = $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);
        }

        return $this->success($paginator);
    }

    public function store(CrudRequest $request)
    {
        $modelClass = $this->modelClass($request);
        $this->authorize('create', $modelClass);

        $item = $modelClass::create($request->validated());
        return $this->success($item, 'Created', 201);
    }

    public function show(Request $request, $id)
    {
        $modelClass = $this->modelClass($request);
        $item = $modelClass::findOrFail($id);
        $this->authorize('view', $item);
        return $this->success($item);
    }

    public function update(CrudRequest $request, $id)
    {
        $modelClass = $this->modelClass($request);
        $item = $modelClass::findOrFail($id);
        $this->authorize('update', $item);

        $item->update($request->validated());
        return $this->success($item, 'Updated');
    }

    public function destroy(Request $request, $id)
    {
        $modelClass = $this->modelClass($request);
        $item = $modelClass::findOrFail($id);
        $this->authorize('delete', $item);

        $item->delete();
        return $this->success(null, 'Deleted');
    }
}
