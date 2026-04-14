#!/usr/bin/env bash
set -euo pipefail

PROJECT_NAME="."
ROOT_DIR="$(pwd)"
TMP_DIR=".cmc_tmp"

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || {
    echo "Missing required command: $1" >&2
    exit 1
  }
}

require_cmd docker
require_cmd python3
require_cmd curl

if docker compose version >/dev/null 2>&1; then
  DOCKER_COMPOSE="docker compose"
elif command -v docker-compose >/dev/null 2>&1; then
  DOCKER_COMPOSE="docker-compose"
else
  echo "Missing docker compose" >&2
  exit 1
fi

if [ ! -f "$ROOT_DIR/composer.json" ]; then
  rm -rf "$TMP_DIR"
  docker run --rm -v "$ROOT_DIR":/app -w /app composer:2 \
    composer create-project laravel/laravel "$TMP_DIR" "11.*"
  cp -a "$TMP_DIR"/. "$ROOT_DIR"/
  rm -rf "$TMP_DIR"
fi

cd "$ROOT_DIR"

mkdir -p docker/nginx docker/php
cat > Dockerfile <<'EOF'
FROM php:8.2-fpm-alpine

RUN apk add --no-cache \
    bash icu-dev libzip-dev oniguruma-dev postgresql-dev \
    zlib-dev libpng-dev libjpeg-turbo-dev freetype-dev \
    git curl

RUN docker-php-ext-configure gd --with-freetype --with-jpeg \
 && docker-php-ext-install pdo_pgsql intl zip bcmath gd

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY docker/php/php.ini /usr/local/etc/php/conf.d/php.ini
EOF

cat > docker-compose.yml <<'EOF'
name: mycmc

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    volumes:
      - ./:/var/www/html
    environment:
      APP_ENV: local
      APP_DEBUG: "true"
      APP_URL: http://localhost:8090
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD-SHELL", "php -v >/dev/null || exit 1"]
      interval: 30s
      timeout: 10s
      retries: 5
      start_period: 20s
    restart: unless-stopped

  nginx:
    image: nginx:1.25-alpine
    ports:
      - "8090:80"
    volumes:
      - ./:/var/www/html
      - ./docker/nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      app:
        condition: service_healthy
    healthcheck:
      test: ["CMD-SHELL", "wget -q -O - http://localhost/up >/dev/null || exit 1"]
      interval: 30s
      timeout: 10s
      retries: 5
      start_period: 20s
    restart: unless-stopped

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: cmc_hub
      POSTGRES_USER: cmc_user
      POSTGRES_PASSWORD: cmc_pass
    ports:
      - "5432:5432"
    volumes:
      - db_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U cmc_user -d cmc_hub || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 10s
    restart: unless-stopped

  queue:
    build: .
    command: php artisan queue:work --verbose --tries=3 --timeout=90
    volumes:
      - ./:/var/www/html
    depends_on:
      db:
        condition: service_healthy
      app:
        condition: service_healthy
    restart: unless-stopped

  scheduler:
    build: .
    command: php artisan schedule:work
    volumes:
      - ./:/var/www/html
    depends_on:
      db:
        condition: service_healthy
      app:
        condition: service_healthy
    restart: unless-stopped

volumes:
  db_data:
EOF

cat > docker/nginx/default.conf <<'EOF'
server {
    listen 80;
    server_name localhost;
    root /var/www/html/public;
    client_max_body_size 12m;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header X-XSS-Protection "1; mode=block" always;

    index index.php index.html;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        include fastcgi_params;
        fastcgi_pass app:9000;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        fastcgi_index index.php;
    }
}
EOF

cat > docker/php/php.ini <<'EOF'
memory_limit=512M
upload_max_filesize=50M
post_max_size=50M
max_execution_time=120
EOF

cp .env.example .env
sed -i "s/APP_NAME=.*/APP_NAME=MyCMC/" .env
sed -i "s/DB_CONNECTION=.*/DB_CONNECTION=pgsql/" .env
sed -i "s/DB_HOST=.*/DB_HOST=db/" .env
sed -i "s/DB_PORT=.*/DB_PORT=5432/" .env
sed -i "s/DB_DATABASE=.*/DB_DATABASE=cmc_hub/" .env
sed -i "s/DB_USERNAME=.*/DB_USERNAME=cmc_user/" .env
sed -i "s/DB_PASSWORD=.*/DB_PASSWORD=cmc_pass/" .env
sed -i "s/QUEUE_CONNECTION=.*/QUEUE_CONNECTION=database/" .env
sed -i "s/CACHE_DRIVER=.*/CACHE_DRIVER=file/" .env
sed -i "s/SESSION_DRIVER=.*/SESSION_DRIVER=file/" .env

# Dependencies

# Write application files (chunk 1)
python3 -W ignore::SyntaxWarning - <<'PY'
import os

files = {}

files["config/crud.php"] = """<?php

return [
    'rules' => [
        'poles.store' => [
            'code' => 'required|string|max:50|unique:poles,code',
            'name' => 'required|string|max:255|unique:poles,name',
            'description' => 'nullable|string',
        ],
        'poles.update' => [
            'code' => 'required|string|max:50|unique:poles,code,{id}',
            'name' => 'required|string|max:255|unique:poles,name,{id}',
            'description' => 'nullable|string',
        ],
        'filieres.store' => [
            'pole_id' => 'required|exists:poles,id',
            'code' => 'required|string|max:50',
            'name' => 'required|string|max:255',
            'level' => 'nullable|string|max:50',
            'description' => 'nullable|string',
        ],
        'filieres.update' => [
            'pole_id' => 'required|exists:poles,id',
            'code' => 'required|string|max:50',
            'name' => 'required|string|max:255',
            'level' => 'nullable|string|max:50',
            'description' => 'nullable|string',
        ],
        'academic-years.store' => [
            'label' => 'required|string|max:50|unique:academic_years,label',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'is_active' => 'boolean',
        ],
        'academic-years.update' => [
            'label' => 'required|string|max:50|unique:academic_years,label,{id}',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'is_active' => 'boolean',
        ],
        'semesters.store' => [
            'academic_year_id' => 'required|exists:academic_years,id',
            'number' => 'required|integer|in:1,2',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
        ],
        'semesters.update' => [
            'academic_year_id' => 'required|exists:academic_years,id',
            'number' => 'required|integer|in:1,2',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
        ],
        'groups.store' => [
            'filiere_id' => 'required|exists:filieres,id',
            'academic_year_id' => 'required|exists:academic_years,id',
            'code' => 'required|string|max:50',
            'name' => 'required|string|max:255',
            'capacity' => 'nullable|integer|min:1',
            'description' => 'nullable|string',
        ],
        'groups.update' => [
            'filiere_id' => 'required|exists:filieres,id',
            'academic_year_id' => 'required|exists:academic_years,id',
            'code' => 'required|string|max:50',
            'name' => 'required|string|max:255',
            'capacity' => 'nullable|integer|min:1',
            'description' => 'nullable|string',
        ],
        'modules.store' => [
            'code' => 'required|string|max:50|unique:modules,code',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'hours_theory' => 'nullable|integer|min:0',
            'hours_practice' => 'nullable|integer|min:0',
        ],
        'modules.update' => [
            'code' => 'required|string|max:50|unique:modules,code,{id}',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'hours_theory' => 'nullable|integer|min:0',
            'hours_practice' => 'nullable|integer|min:0',
        ],
        'module-offers.store' => [
            'module_id' => 'required|exists:modules,id',
            'filiere_id' => 'required|exists:filieres,id',
            'semester_id' => 'required|exists:semesters,id',
            'coefficient' => 'required|numeric|min:0',
            'is_active' => 'boolean',
        ],
        'module-offers.update' => [
            'module_id' => 'required|exists:modules,id',
            'filiere_id' => 'required|exists:filieres,id',
            'semester_id' => 'required|exists:semesters,id',
            'coefficient' => 'required|numeric|min:0',
            'is_active' => 'boolean',
        ],
        'teaching-assignments.store' => [
            'module_offer_id' => 'required|exists:module_offers,id',
            'trainer_id' => 'required|exists:trainers,id',
            'group_id' => 'required|exists:groups,id',
        ],
        'teaching-assignments.update' => [
            'module_offer_id' => 'required|exists:module_offers,id',
            'trainer_id' => 'required|exists:trainers,id',
            'group_id' => 'required|exists:groups,id',
        ],
        'rooms.store' => [
            'code' => 'required|string|max:50|unique:rooms,code',
            'name' => 'required|string|max:255',
            'capacity' => 'nullable|integer|min:1',
            'location' => 'nullable|string|max:255',
        ],
        'rooms.update' => [
            'code' => 'required|string|max:50|unique:rooms,code,{id}',
            'name' => 'required|string|max:255',
            'capacity' => 'nullable|integer|min:1',
            'location' => 'nullable|string|max:255',
        ],
        'sessions.store' => [
            'group_id' => 'required|exists:groups,id',
            'module_id' => 'required|exists:modules,id',
            'trainer_id' => 'required|exists:trainers,id',
            'room_id' => 'nullable|exists:rooms,id',
            'starts_at' => 'required|date',
            'ends_at' => 'required|date|after:starts_at',
            'session_type' => 'required|in:course,td,tp',
            'status' => 'required|in:planned,done,cancelled',
        ],
        'sessions.update' => [
            'group_id' => 'required|exists:groups,id',
            'module_id' => 'required|exists:modules,id',
            'trainer_id' => 'required|exists:trainers,id',
            'room_id' => 'nullable|exists:rooms,id',
            'starts_at' => 'required|date',
            'ends_at' => 'required|date|after:starts_at',
            'session_type' => 'required|in:course,td,tp',
            'status' => 'required|in:planned,done,cancelled',
        ],
        'exams.store' => [
            'group_id' => 'required|exists:groups,id',
            'module_id' => 'required|exists:modules,id',
            'trainer_id' => 'required|exists:trainers,id',
            'room_id' => 'nullable|exists:rooms,id',
            'exam_type' => 'required|in:mid,final,makeup',
            'starts_at' => 'required|date',
            'ends_at' => 'required|date|after:starts_at',
            'coefficient' => 'required|numeric|min:0',
        ],
        'exams.update' => [
            'group_id' => 'required|exists:groups,id',
            'module_id' => 'required|exists:modules,id',
            'trainer_id' => 'required|exists:trainers,id',
            'room_id' => 'nullable|exists:rooms,id',
            'exam_type' => 'required|in:mid,final,makeup',
            'starts_at' => 'required|date',
            'ends_at' => 'required|date|after:starts_at',
            'coefficient' => 'required|numeric|min:0',
        ],
    ],
];
"""

files["config/rbac.php"] = """<?php

return [
    'model_permissions' => [
        App\\Models\\Pole::class => 'poles',
        App\\Models\\Filiere::class => 'filieres',
        App\\Models\\Group::class => 'groups',
        App\\Models\\AcademicYear::class => 'academic-years',
        App\\Models\\Semester::class => 'semesters',
        App\\Models\\Module::class => 'modules',
        App\\Models\\ModuleOffer::class => 'module-offers',
        App\\Models\\TeachingAssignment::class => 'teaching-assignments',
        App\\Models\\Room::class => 'rooms',
        App\\Models\\ScheduleSession::class => 'sessions',
        App\\Models\\ExamSession::class => 'exams',
        App\\Models\\Assessment::class => 'assessments',
        App\\Models\\Document::class => 'documents',
        App\\Models\\Announcement::class => 'announcements',
        App\\Models\\Ticket::class => 'tickets',
        App\\Models\\AttendanceRecord::class => 'attendance',
        App\\Models\\Grade::class => 'grades',
        App\\Models\\AuditLog::class => 'audit',
        App\\Models\\Alert::class => 'alerts',
    ],
];
"""

files["app/Traits/ApiResponse.php"] = """<?php

namespace App\\Traits;

use Illuminate\\Http\\JsonResponse;

trait ApiResponse
{
    protected function success($data = null, string $message = 'OK', int $code = 200): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'message' => $message,
            'data' => $data,
        ], $code);
    }

    protected function error(string $message, int $code = 400, $errors = null): JsonResponse
    {
        return response()->json([
            'status' => 'error',
            'message' => $message,
            'errors' => $errors,
        ], $code);
    }
}
"""

files["app/Http/Controllers/CrudController.php"] = """<?php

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

    public function index(Request $request)
    {
        $modelClass = $this->modelClass($request);
        $this->authorize('viewAny', $modelClass);

        $query = $modelClass::query();
        if ($request->has('q')) {
            $query->where('name', 'ilike', '%' . $request->get('q') . '%');
        }

        return $this->success($query->paginate(15));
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
"""

for path, content in files.items():
    d = os.path.dirname(path)
    if d:
        os.makedirs(d, exist_ok=True)
    with open(path, 'w', newline='\n') as f:
        f.write(content)
PY
# Write application files (chunk 2)
python3 -W ignore::SyntaxWarning - <<'PY'
import os

files = {}

files["app/Http/Controllers/AuthController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Http\\Requests\\Auth\\LoginRequest;
use App\\Services\\AuthService;
use App\\Traits\\ApiResponse;
use Illuminate\\Http\\Request;

class AuthController extends Controller
{
    use ApiResponse;

    public function __construct(private AuthService $authService)
    {
    }

    public function login(LoginRequest $request)
    {
        $token = $this->authService->login($request->validated());
        return $this->success(['token' => $token], 'Logged in');
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return $this->success(null, 'Logged out');
    }

    public function me(Request $request)
    {
        return $this->success($request->user()->load('roles'));
    }
}
"""

files["app/Http/Controllers/UserController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Http\\Requests\\UserStoreRequest;
use App\\Http\\Requests\\UserUpdateRequest;
use App\\Http\\Resources\\UserResource;
use App\\Models\\User;
use App\\Services\\UserService;
use App\\Traits\\ApiResponse;

class UserController extends Controller
{
    use ApiResponse;

    public function __construct(private UserService $userService)
    {
        $this->authorizeResource(User::class, 'user');
    }

    public function index()
    {
        return $this->success(UserResource::collection(User::with('roles')->paginate(15)));
    }

    public function store(UserStoreRequest $request)
    {
        $user = $this->userService->create($request->validated());
        return $this->success(new UserResource($user), 'Created', 201);
    }

    public function show(User $user)
    {
        return $this->success(new UserResource($user->load('roles')));
    }

    public function update(UserUpdateRequest $request, User $user)
    {
        $user = $this->userService->update($user, $request->validated());
        return $this->success(new UserResource($user), 'Updated');
    }

    public function destroy(User $user)
    {
        $user->delete();
        return $this->success(null, 'Deleted');
    }

    public function assignRoles(User $user)
    {
        $this->authorize('update', $user);
        $roles = request()->validate(['roles' => 'array'])['roles'] ?? [];
        $user->syncRoles($roles);
        return $this->success($user->load('roles'), 'Roles updated');
    }
}
"""

files["app/Http/Controllers/RoleController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Traits\\ApiResponse;
use Spatie\\Permission\\Models\\Role;
use Spatie\\Permission\\Models\\Permission;

class RoleController extends Controller
{
    use ApiResponse;

    public function index()
    {
        return $this->success(Role::with('permissions')->get());
    }

    public function permissions()
    {
        return $this->success(Permission::all());
    }
}
"""

files["app/Http/Controllers/AttendanceController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Http\\Requests\\Attendance\\BulkAttendanceRequest;
use App\\Http\\Requests\\Attendance\\AttendanceActionRequest;
use App\\Http\\Requests\\Attendance\\AttendanceJustifyRequest;
use App\\Http\\Resources\\AttendanceResource;
use App\\Models\\AttendanceRecord;
use App\\Services\\AttendanceService;
use App\\Traits\\ApiResponse;

class AttendanceController extends Controller
{
    use ApiResponse;

    public function __construct(private AttendanceService $attendanceService)
    {
    }

    public function index()
    {
        $records = AttendanceRecord::paginate(15);
        return $this->success(AttendanceResource::collection($records));
    }

    public function bulkStore(BulkAttendanceRequest $request, $sessionId)
    {
        $records = $this->attendanceService->bulkStore($sessionId, $request->validated(), $request->user());
        return $this->success($records, 'Attendance recorded', 201);
    }

    public function submit(AttendanceActionRequest $request, AttendanceRecord $attendance)
    {
        $record = $this->attendanceService->submit($attendance, $request->user());
        return $this->success($record, 'Submitted');
    }

    public function validateRecord(AttendanceActionRequest $request, AttendanceRecord $attendance)
    {
        $record = $this->attendanceService->validateRecord($attendance, $request->user());
        return $this->success($record, 'Validated');
    }

    public function rejectRecord(AttendanceActionRequest $request, AttendanceRecord $attendance)
    {
        $record = $this->attendanceService->rejectRecord($attendance, $request->user());
        return $this->success($record, 'Rejected');
    }

    public function justify(AttendanceJustifyRequest $request, AttendanceRecord $attendance)
    {
        $justification = $this->attendanceService->justify($attendance, $request->validated(), $request->user());
        return $this->success($justification, 'Justification submitted');
    }
}
"""

files["app/Http/Controllers/AttendanceJustificationController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Models\\AttendanceJustification;
use App\\Services\\AttendanceService;
use App\\Traits\\ApiResponse;

class AttendanceJustificationController extends Controller
{
    use ApiResponse;

    public function __construct(private AttendanceService $attendanceService)
    {
    }

    public function approve(AttendanceJustification $justification)
    {
        $record = $this->attendanceService->approveJustification($justification, request()->user());
        return $this->success($record, 'Approved');
    }

    public function reject(AttendanceJustification $justification)
    {
        $record = $this->attendanceService->rejectJustification($justification, request()->user());
        return $this->success($record, 'Rejected');
    }
}
"""

files["app/Http/Controllers/AssessmentController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Http\\Requests\\AssessmentStoreRequest;
use App\\Http\\Requests\\AssessmentUpdateRequest;
use App\\Models\\Assessment;
use App\\Services\\GradesService;
use App\\Traits\\ApiResponse;

class AssessmentController extends Controller
{
    use ApiResponse;

    public function __construct(private GradesService $gradesService)
    {
        $this->authorizeResource(Assessment::class, 'assessment');
    }

    public function index()
    {
        return $this->success(Assessment::paginate(15));
    }

    public function store(AssessmentStoreRequest $request)
    {
        $assessment = $this->gradesService->createAssessment($request->validated(), $request->user());
        return $this->success($assessment, 'Created', 201);
    }

    public function show(Assessment $assessment)
    {
        return $this->success($assessment);
    }

    public function update(AssessmentUpdateRequest $request, Assessment $assessment)
    {
        $assessment = $this->gradesService->updateAssessment($assessment, $request->validated());
        return $this->success($assessment, 'Updated');
    }

    public function validateAssessment(Assessment $assessment)
    {
        $assessment = $this->gradesService->validateAssessment($assessment, request()->user());
        return $this->success($assessment, 'Validated');
    }

    public function publishAssessment(Assessment $assessment)
    {
        $assessment = $this->gradesService->publishAssessment($assessment, request()->user());
        return $this->success($assessment, 'Published');
    }
}
"""

files["app/Http/Controllers/GradeController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Http\\Requests\\Grades\\BulkGradesRequest;
use App\\Http\\Requests\\Grades\\GradeUpdateRequest;
use App\\Models\\Grade;
use App\\Services\\GradesService;
use App\\Traits\\ApiResponse;

class GradeController extends Controller
{
    use ApiResponse;

    public function __construct(private GradesService $gradesService)
    {
    }

    public function bulkStore(BulkGradesRequest $request)
    {
        $grades = $this->gradesService->bulkStore($request->validated(), $request->user());
        return $this->success($grades, 'Grades saved', 201);
    }

    public function update(GradeUpdateRequest $request, Grade $grade)
    {
        $grade = $this->gradesService->updateGrade($grade, $request->validated());
        return $this->success($grade, 'Updated');
    }

    public function validateGrade(Grade $grade)
    {
        $grade = $this->gradesService->validateGrade($grade, request()->user());
        return $this->success($grade, 'Validated');
    }

    public function publishGrade(Grade $grade)
    {
        $grade = $this->gradesService->publishGrade($grade, request()->user());
        return $this->success($grade, 'Published');
    }
}
"""

files["app/Http/Controllers/PVController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Http\\Requests\\PVGenerateRequest;
use App\\Models\\GradePV;
use App\\Services\\GradesService;
use App\\Traits\\ApiResponse;

class PVController extends Controller
{
    use ApiResponse;

    public function __construct(private GradesService $gradesService)
    {
    }

    public function generate(PVGenerateRequest $request)
    {
        $pv = $this->gradesService->generatePV($request->validated(), $request->user());
        return $this->success($pv, 'PV generated');
    }

    public function download(GradePV $pv)
    {
        return response()->download(storage_path('app/' . $pv->file_path));
    }
}
"""

files["app/Http/Controllers/DocumentController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Http\\Requests\\DocumentStoreRequest;
use App\\Http\\Resources\\DocumentResource;
use App\\Models\\Document;
use App\\Services\\DocumentService;
use App\\Traits\\ApiResponse;

class DocumentController extends Controller
{
    use ApiResponse;

    public function __construct(private DocumentService $documentService)
    {
        $this->authorizeResource(Document::class, 'document');
    }

    public function index()
    {
        $docs = Document::with('targets')->paginate(15);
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

    public function download(Document $document)
    {
        $this->authorize('view', $document);
        return response()->download(storage_path('app/' . $document->storage_path));
    }
}
"""

files["app/Http/Controllers/AnnouncementController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Http\\Requests\\AnnouncementStoreRequest;
use App\\Http\\Resources\\AnnouncementResource;
use App\\Models\\Announcement;
use App\\Services\\AnnouncementService;
use App\\Traits\\ApiResponse;

class AnnouncementController extends Controller
{
    use ApiResponse;

    public function __construct(private AnnouncementService $announcementService)
    {
    }

    public function index()
    {
        $this->authorize('viewAny', Announcement::class);
        return $this->success(AnnouncementResource::collection(Announcement::paginate(15)));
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
        $announcements = $this->announcementService->targetedForUser(request()->user());
        return $this->success(AnnouncementResource::collection($announcements));
    }
}
"""

files["app/Http/Controllers/TicketController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Http\\Requests\\TicketStoreRequest;
use App\\Http\\Requests\\TicketMessageRequest;
use App\\Http\\Requests\\TicketStatusRequest;
use App\\Http\\Resources\\TicketResource;
use App\\Models\\Ticket;
use App\\Services\\TicketService;
use App\\Traits\\ApiResponse;

class TicketController extends Controller
{
    use ApiResponse;

    public function __construct(private TicketService $ticketService)
    {
        $this->authorizeResource(Ticket::class, 'ticket');
    }

    public function index()
    {
        return $this->success(TicketResource::collection(Ticket::with('messages')->paginate(15)));
    }

    public function store(TicketStoreRequest $request)
    {
        $ticket = $this->ticketService->store($request->validated(), $request->user());
        return $this->success(new TicketResource($ticket), 'Created', 201);
    }

    public function show(Ticket $ticket)
    {
        return $this->success(new TicketResource($ticket->load('messages')));
    }

    public function update(TicketStoreRequest $request, Ticket $ticket)
    {
        $ticket = $this->ticketService->update($ticket, $request->validated());
        return $this->success(new TicketResource($ticket), 'Updated');
    }

    public function destroy(Ticket $ticket)
    {
        $ticket->delete();
        return $this->success(null, 'Deleted');
    }

    public function assign(Ticket $ticket)
    {
        $ticket = $this->ticketService->assign($ticket, request()->validate(['assigned_to' => 'required|exists:users,id']));
        return $this->success(new TicketResource($ticket), 'Assigned');
    }

    public function message(TicketMessageRequest $request, Ticket $ticket)
    {
        $msg = $this->ticketService->message($ticket, $request->validated(), $request->user());
        return $this->success($msg, 'Message added');
    }

    public function status(TicketStatusRequest $request, Ticket $ticket)
    {
        $ticket = $this->ticketService->changeStatus($ticket, $request->validated(), $request->user());
        return $this->success(new TicketResource($ticket), 'Status updated');
    }
}
"""

files["app/Http/Controllers/DashboardController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Services\\DashboardService;
use App\\Traits\\ApiResponse;

class DashboardController extends Controller
{
    use ApiResponse;

    public function __construct(private DashboardService $dashboardService)
    {
    }

    public function admin()
    {
        return $this->success($this->dashboardService->admin());
    }

    public function direction()
    {
        return $this->success($this->dashboardService->direction());
    }

    public function chefPole()
    {
        return $this->success($this->dashboardService->chefPole());
    }

    public function formateur()
    {
        return $this->success($this->dashboardService->formateur(request()->user()));
    }

    public function stagiaire()
    {
        return $this->success($this->dashboardService->stagiaire(request()->user()));
    }
}
"""

files["app/Http/Controllers/AuditLogController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Models\\AuditLog;
use App\\Traits\\ApiResponse;

class AuditLogController extends Controller
{
    use ApiResponse;

    public function index()
    {
        $this->authorize('viewAny', AuditLog::class);
        return $this->success(AuditLog::orderByDesc('created_at')->paginate(20));
    }
}
"""

files["app/Http/Controllers/AlertController.php"] = """<?php

namespace App\\Http\\Controllers;

use App\\Models\\Alert;
use App\\Traits\\ApiResponse;

class AlertController extends Controller
{
    use ApiResponse;

    public function index()
    {
        $this->authorize('viewAny', Alert::class);
        return $this->success(Alert::orderByDesc('created_at')->paginate(20));
    }

    public function ack(Alert $alert)
    {
        $this->authorize('update', $alert);
        $alert->update(['status' => 'ack']);
        return $this->success($alert, 'Acknowledged');
    }

    public function resolve(Alert $alert)
    {
        $this->authorize('update', $alert);
        $alert->update(['status' => 'resolved']);
        return $this->success($alert, 'Resolved');
    }
}
"""

# Requests, resources, models, services, policies, providers, observers, routes, migrations, seeders, tests
# will be appended in next chunks.

for path, content in files.items():
    d = os.path.dirname(path)
    if d:
        os.makedirs(d, exist_ok=True)
    with open(path, 'w', newline='\n') as f:
        f.write(content)
PY

# Write application files (chunk 3)
python3 -W ignore::SyntaxWarning - <<'PY'
import os

files = {}

files["app/Http/Requests/Auth/LoginRequest.php"] = """<?php

namespace App\\Http\\Requests\\Auth;

use Illuminate\\Foundation\\Http\\FormRequest;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'email' => 'required|email',
            'password' => 'required|string',
        ];
    }
}
"""

files["app/Http/Requests/CrudRequest.php"] = """<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class CrudRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $name = $this->route()->getName();
        $rules = config('crud.rules');
        if (!$name || !isset($rules[$name])) {
            return [];
        }
        $result = $rules[$name];
        $id = null;
        foreach ($this->route()->parameters() as $param) {
            if (is_object($param) && property_exists($param, 'id')) {
                $id = $param->id;
                break;
            }
            if (is_numeric($param)) {
                $id = $param;
                break;
            }
        }
        if ($id) {
            $result = array_map(function ($rule) use ($id) {
                return str_replace('{id}', $id, $rule);
            }, $result);
        }
        return $result;
    }
}
"""

files["app/Http/Requests/UserStoreRequest.php"] = """<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class UserStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'phone' => 'nullable|string|max:30|unique:users,phone',
            'password' => 'required|string|min:6',
            'status' => 'required|in:active,inactive',
            'roles' => 'array',
        ];
    }
}
"""

files["app/Http/Requests/UserUpdateRequest.php"] = """<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class UserUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('user')->id;
        return [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $id,
            'phone' => 'nullable|string|max:30|unique:users,phone,' . $id,
            'password' => 'nullable|string|min:6',
            'status' => 'required|in:active,inactive',
            'roles' => 'array',
        ];
    }
}
"""

files["app/Http/Requests/Attendance/BulkAttendanceRequest.php"] = """<?php

namespace App\\Http\\Requests\\Attendance;

use Illuminate\\Foundation\\Http\\FormRequest;

class BulkAttendanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'records' => 'required|array|min:1',
            'records.*.student_id' => 'required|exists:students,id',
            'records.*.attendance_status' => 'required|in:present,absent,late',
            'records.*.minutes_late' => 'nullable|integer|min:0',
        ];
    }
}
"""

files["app/Http/Requests/Attendance/AttendanceActionRequest.php"] = """<?php

namespace App\\Http\\Requests\\Attendance;

use Illuminate\\Foundation\\Http\\FormRequest;

class AttendanceActionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [];
    }
}
"""

files["app/Http/Requests/Attendance/AttendanceJustifyRequest.php"] = """<?php

namespace App\\Http\\Requests\\Attendance;

use Illuminate\\Foundation\\Http\\FormRequest;

class AttendanceJustifyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'reason' => 'required|string',
            'document' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
        ];
    }
}
"""

files["app/Http/Requests/AssessmentStoreRequest.php"] = """<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class AssessmentStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'module_id' => 'required|exists:modules,id',
            'group_id' => 'required|exists:groups,id',
            'semester_id' => 'required|exists:semesters,id',
            'title' => 'required|string|max:255',
            'type' => 'required|in:test,exam,practical',
            'coefficient' => 'required|numeric|min:0',
            'max_score' => 'required|numeric|min:0',
            'scheduled_at' => 'nullable|date',
        ];
    }
}
"""

files["app/Http/Requests/AssessmentUpdateRequest.php"] = """<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class AssessmentUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'type' => 'required|in:test,exam,practical',
            'coefficient' => 'required|numeric|min:0',
            'max_score' => 'required|numeric|min:0',
            'scheduled_at' => 'nullable|date',
        ];
    }
}
"""

files["app/Http/Requests/Grades/BulkGradesRequest.php"] = """<?php

namespace App\\Http\\Requests\\Grades;

use Illuminate\\Foundation\\Http\\FormRequest;

class BulkGradesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'assessment_id' => 'required|exists:assessments,id',
            'grades' => 'required|array|min:1',
            'grades.*.student_id' => 'required|exists:students,id',
            'grades.*.score' => 'required|numeric|min:0',
        ];
    }
}
"""

files["app/Http/Requests/Grades/GradeUpdateRequest.php"] = """<?php

namespace App\\Http\\Requests\\Grades;

use Illuminate\\Foundation\\Http\\FormRequest;

class GradeUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'score' => 'required|numeric|min:0',
        ];
    }
}
"""

files["app/Http/Requests/TicketStoreRequest.php"] = """<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class TicketStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'subject' => 'required|string|max:255',
            'description' => 'required|string',
            'priority' => 'required|in:low,medium,high',
            'category' => 'nullable|string|max:100',
        ];
    }
}
"""

files["app/Http/Requests/TicketMessageRequest.php"] = """<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class TicketMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'message' => 'required|string',
            'is_internal' => 'boolean',
        ];
    }
}
"""

files["app/Http/Requests/TicketStatusRequest.php"] = """<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class TicketStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status' => 'required|in:open,in_progress,waiting_user,resolved,closed',
        ];
    }
}
"""

files["app/Http/Requests/DocumentStoreRequest.php"] = """<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class DocumentStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'module_id' => 'nullable|exists:modules,id',
            'group_id' => 'nullable|exists:groups,id',
            'visibility' => 'required|in:all,pole,filiere,group,role',
            'file' => 'required|file|max:10240',
            'targets' => 'array',
        ];
    }
}
"""

files["app/Http/Requests/AnnouncementStoreRequest.php"] = """<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class AnnouncementStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'body' => 'required|string',
            'publish_at' => 'nullable|date',
            'expires_at' => 'nullable|date|after:publish_at',
            'targets' => 'array',
        ];
    }
}
"""

files["app/Http/Requests/PVGenerateRequest.php"] = """<?php

namespace App\\Http\\Requests;

use Illuminate\\Foundation\\Http\\FormRequest;

class PVGenerateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'module_id' => 'required|exists:modules,id',
            'group_id' => 'required|exists:groups,id',
            'semester_id' => 'required|exists:semesters,id',
        ];
    }
}
"""

files["app/Http/Resources/UserResource.php"] = """<?php

namespace App\\Http\\Resources;

use Illuminate\\Http\\Resources\\Json\\JsonResource;

class UserResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'status' => $this->status,
            'roles' => $this->roles->pluck('name'),
        ];
    }
}
"""

files["app/Http/Resources/AttendanceResource.php"] = """<?php

namespace App\\Http\\Resources;

use Illuminate\\Http\\Resources\\Json\\JsonResource;

class AttendanceResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'status' => $this->attendance_status,
            'minutes_late' => $this->minutes_late,
            'workflow_status' => $this->workflow_status,
            'student' => $this->student_id,
            'session' => $this->session_id,
        ];
    }
}
"""

files["app/Http/Resources/DocumentResource.php"] = """<?php

namespace App\\Http\\Resources;

use Illuminate\\Http\\Resources\\Json\\JsonResource;

class DocumentResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'visibility' => $this->visibility,
            'module_id' => $this->module_id,
            'group_id' => $this->group_id,
        ];
    }
}
"""

files["app/Http/Resources/TicketResource.php"] = """<?php

namespace App\\Http\\Resources;

use Illuminate\\Http\\Resources\\Json\\JsonResource;

class TicketResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'subject' => $this->subject,
            'description' => $this->description,
            'status' => $this->status,
            'priority' => $this->priority,
            'sla_due_at' => $this->sla_due_at,
        ];
    }
}
"""

files["app/Http/Resources/AnnouncementResource.php"] = """<?php

namespace App\\Http\\Resources;

use Illuminate\\Http\\Resources\\Json\\JsonResource;

class AnnouncementResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'body' => $this->body,
            'status' => $this->status,
        ];
    }
}
"""

for path, content in files.items():
    d = os.path.dirname(path)
    if d:
        os.makedirs(d, exist_ok=True)
    with open(path, 'w', newline='\n') as f:
        f.write(content)
PY

# Write application files (chunk 4)
python3 -W ignore::SyntaxWarning - <<'PY'
import os

files = {}

# Models
files["app/Models/User.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\SoftDeletes;
use Illuminate\\Foundation\\Auth\\User as Authenticatable;
use Laravel\\Sanctum\\HasApiTokens;
use Spatie\\Permission\\Traits\\HasRoles;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, HasRoles, SoftDeletes;

    protected $fillable = [
        'name', 'email', 'phone', 'password', 'status', 'last_login_at',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'last_login_at' => 'datetime',
    ];
}
"""

files["app/Models/Student.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class Student extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'matricule', 'birthdate', 'gender', 'address',
        'guardian_name', 'guardian_phone'
    ];
}
"""

files["app/Models/Trainer.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class Trainer extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'employee_code', 'hire_date', 'bio', 'specialty'
    ];
}
"""

files["app/Models/Pole.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Pole extends Model
{
    protected $fillable = ['code', 'name', 'description'];
}
"""

files["app/Models/Filiere.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Filiere extends Model
{
    protected $fillable = ['pole_id', 'code', 'name', 'level', 'description'];
}
"""

files["app/Models/Group.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Group extends Model
{
    protected $fillable = ['filiere_id', 'academic_year_id', 'code', 'name', 'capacity', 'description'];
}
"""

files["app/Models/AcademicYear.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class AcademicYear extends Model
{
    protected $fillable = ['label', 'start_date', 'end_date', 'is_active'];
}
"""

files["app/Models/Semester.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Semester extends Model
{
    protected $fillable = ['academic_year_id', 'number', 'start_date', 'end_date'];
}
"""

files["app/Models/Module.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Module extends Model
{
    protected $fillable = ['code', 'name', 'description', 'hours_theory', 'hours_practice'];
}
"""

files["app/Models/ModuleOffer.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class ModuleOffer extends Model
{
    protected $fillable = ['module_id', 'filiere_id', 'semester_id', 'coefficient', 'is_active'];
}
"""

files["app/Models/TeachingAssignment.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class TeachingAssignment extends Model
{
    protected $fillable = ['module_offer_id', 'trainer_id', 'group_id'];
}
"""

files["app/Models/Room.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Room extends Model
{
    protected $fillable = ['code', 'name', 'capacity', 'location'];
}
"""

files["app/Models/ScheduleSession.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class ScheduleSession extends Model
{
    protected $fillable = ['group_id', 'module_id', 'trainer_id', 'room_id', 'starts_at', 'ends_at', 'session_type', 'status', 'created_by'];
}
"""

files["app/Models/ExamSession.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class ExamSession extends Model
{
    protected $fillable = ['group_id', 'module_id', 'trainer_id', 'room_id', 'exam_type', 'starts_at', 'ends_at', 'coefficient', 'created_by', 'validated_by', 'validated_at'];
}
"""

files["app/Models/AttendanceRecord.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class AttendanceRecord extends Model
{
    protected $fillable = ['session_id', 'student_id', 'attendance_status', 'minutes_late', 'workflow_status', 'recorded_by', 'recorded_at', 'validated_by', 'validated_at'];
}
"""

files["app/Models/AttendanceJustification.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class AttendanceJustification extends Model
{
    protected $fillable = ['attendance_record_id', 'reason', 'document_path', 'status', 'reviewed_by', 'reviewed_at'];
}
"""

files["app/Models/Assessment.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Assessment extends Model
{
    protected $fillable = ['module_id', 'group_id', 'semester_id', 'title', 'type', 'coefficient', 'max_score', 'scheduled_at', 'status', 'created_by', 'validated_by', 'validated_at', 'locked_at'];
}
"""

files["app/Models/Grade.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\Relations\\BelongsTo;

class Grade extends Model
{
    protected $fillable = ['assessment_id', 'student_id', 'score', 'status', 'validated_by', 'validated_at', 'locked_at'];

    public function assessment(): BelongsTo
    {
        return $this->belongsTo(Assessment::class);
    }
}
"""

files["app/Models/GradePV.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class GradePV extends Model
{
    protected $table = 'grade_pvs';

    protected $fillable = ['module_id', 'group_id', 'semester_id', 'file_path', 'generated_by', 'generated_at'];
}
"""

files["app/Models/Document.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\Relations\\HasMany;
use Illuminate\\Database\\Eloquent\\SoftDeletes;

class Document extends Model
{
    use SoftDeletes;

    protected $fillable = ['title', 'description', 'module_id', 'group_id', 'uploaded_by', 'storage_path', 'mime_type', 'size', 'visibility', 'is_active'];

    public function targets(): HasMany
    {
        return $this->hasMany(DocumentTarget::class);
    }
}
"""

files["app/Models/DocumentTarget.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class DocumentTarget extends Model
{
    protected $fillable = ['document_id', 'target_type', 'target_id'];
}
"""

files["app/Models/Announcement.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Announcement extends Model
{
    protected $fillable = ['title', 'body', 'created_by', 'publish_at', 'expires_at', 'status'];
}
"""

files["app/Models/AnnouncementTarget.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class AnnouncementTarget extends Model
{
    protected $fillable = ['announcement_id', 'target_type', 'target_id'];
}
"""

files["app/Models/Ticket.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Ticket extends Model
{
    protected $fillable = ['code', 'subject', 'description', 'created_by', 'assigned_to', 'status', 'priority', 'category', 'sla_due_at', 'closed_at'];
}
"""

files["app/Models/TicketMessage.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class TicketMessage extends Model
{
    protected $fillable = ['ticket_id', 'user_id', 'message', 'is_internal'];
}
"""

files["app/Models/TicketStatusHistory.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class TicketStatusHistory extends Model
{
    protected $fillable = ['ticket_id', 'old_status', 'new_status', 'changed_by', 'changed_at'];
}
"""

files["app/Models/AuditLog.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class AuditLog extends Model
{
    protected $fillable = ['user_id', 'action', 'auditable_type', 'auditable_id', 'before_data', 'after_data', 'ip_address', 'user_agent'];

    protected $casts = [
        'before_data' => 'array',
        'after_data' => 'array',
    ];
}
"""

files["app/Models/Alert.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Alert extends Model
{
    protected $fillable = ['alert_type', 'student_id', 'context', 'status'];

    protected $casts = [
        'context' => 'array',
    ];
}
"""

files["app/Models/Setting.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Setting extends Model
{
    protected $fillable = ['key', 'value', 'type'];
}
"""

# Services
files["app/Services/AuthService.php"] = """<?php

namespace App\\Services;

use App\\Models\\User;
use Illuminate\\Support\\Facades\\Hash;
use Illuminate\\Validation\\ValidationException;

class AuthService
{
    public function login(array $data): string
    {
        $user = User::where('email', $data['email'])->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => ['Invalid credentials']]);
        }
        if ($user->status != 'active') {
            throw ValidationException::withMessages(['email' => ['Account inactive']]);
        }
        $user->update(['last_login_at' => now()]);
        return $user->createToken('api')->plainTextToken;
    }
}
"""

files["app/Services/UserService.php"] = """<?php

namespace App\\Services;

use App\\Models\\User;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Support\\Facades\\Hash;

class UserService
{
    public function create(array $data): User
    {
        return DB::transaction(function () use ($data) {
            $roles = $data['roles'] ?? [];
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'] ?? null,
                'password' => Hash::make($data['password']),
                'status' => $data['status'],
            ]);
            if ($roles) {
                $user->syncRoles($roles);
            }
            return $user;
        });
    }

    public function update(User $user, array $data): User
    {
        return DB::transaction(function () use ($user, $data) {
            if (!empty($data['password'])) {
                $data['password'] = Hash::make($data['password']);
            } else {
                unset($data['password']);
            }
            $roles = $data['roles'] ?? null;
            unset($data['roles']);
            $user->update($data);
            if ($roles !== null) {
                $user->syncRoles($roles);
            }
            return $user;
        });
    }
}
"""

for path, content in files.items():
    d = os.path.dirname(path)
    if d:
        os.makedirs(d, exist_ok=True)
    with open(path, 'w', newline='\n') as f:
        f.write(content)
PY

# Write application files (chunk 5)
python3 -W ignore::SyntaxWarning - <<'PY'
import os

files = {}

files["app/Services/UserService.php"] = """<?php

namespace App\\Services;

use App\\Models\\User;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Support\\Facades\\Hash;

class UserService
{
    public function create(array $data): User
    {
        return DB::transaction(function () use ($data) {
            $roles = $data['roles'] ?? [];
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'] ?? null,
                'password' => Hash::make($data['password']),
                'status' => $data['status'],
            ]);
            if ($roles) {
                $user->syncRoles($roles);
            }
            return $user;
        });
    }

    public function update(User $user, array $data): User
    {
        return DB::transaction(function () use ($user, $data) {
            if (!empty($data['password'])) {
                $data['password'] = Hash::make($data['password']);
            } else {
                unset($data['password']);
            }
            $roles = $data['roles'] ?? null;
            unset($data['roles']);
            $user->update($data);
            if ($roles !== null) {
                $user->syncRoles($roles);
            }
            return $user;
        });
    }
}
"""

files["app/Services/AttendanceService.php"] = """<?php

namespace App\\Services;

use App\\Models\\AttendanceRecord;
use App\\Models\\AttendanceJustification;
use Illuminate\\Support\\Facades\\DB;

class AttendanceService
{
    public function bulkStore(int $sessionId, array $data, $user)
    {
        return DB::transaction(function () use ($sessionId, $data, $user) {
            $records = [];
            foreach ($data['records'] as $rec) {
                $records[] = AttendanceRecord::create([
                    'session_id' => $sessionId,
                    'student_id' => $rec['student_id'],
                    'attendance_status' => $rec['attendance_status'],
                    'minutes_late' => $rec['minutes_late'] ?? 0,
                    'workflow_status' => 'draft',
                    'recorded_by' => $user->id,
                    'recorded_at' => now(),
                ]);
            }
            return $records;
        });
    }

    public function submit(AttendanceRecord $attendance, $user)
    {
        $attendance->update(['workflow_status' => 'submitted']);
        return $attendance;
    }

    public function validateRecord(AttendanceRecord $attendance, $user)
    {
        $attendance->update([
            'workflow_status' => 'validated',
            'validated_by' => $user->id,
            'validated_at' => now(),
        ]);
        return $attendance;
    }

    public function rejectRecord(AttendanceRecord $attendance, $user)
    {
        $attendance->update([
            'workflow_status' => 'rejected',
            'validated_by' => $user->id,
            'validated_at' => now(),
        ]);
        return $attendance;
    }

    public function justify(AttendanceRecord $attendance, array $data, $user)
    {
        $path = null;
        if (request()->hasFile('document')) {
            $path = request()->file('document')->store('justifications');
        }
        return AttendanceJustification::create([
            'attendance_record_id' => $attendance->id,
            'reason' => $data['reason'],
            'document_path' => $path,
            'status' => 'pending',
        ]);
    }

    public function approveJustification(AttendanceJustification $justification, $user)
    {
        $justification->update(['status' => 'approved', 'reviewed_by' => $user->id, 'reviewed_at' => now()]);
        return $justification;
    }

    public function rejectJustification(AttendanceJustification $justification, $user)
    {
        $justification->update(['status' => 'rejected', 'reviewed_by' => $user->id, 'reviewed_at' => now()]);
        return $justification;
    }
}
"""

files["app/Services/GradesService.php"] = """<?php

namespace App\\Services;

use App\\Models\\Assessment;
use App\\Models\\Grade;
use App\\Models\\GradePV;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Support\\Facades\\Storage;
use Barryvdh\\DomPDF\\Facade\\Pdf;

class GradesService
{
    public function createAssessment(array $data, $user): Assessment
    {
        $data['status'] = 'draft';
        $data['created_by'] = $user->id;
        return Assessment::create($data);
    }

    public function updateAssessment(Assessment $assessment, array $data): Assessment
    {
        if ($assessment->locked_at) {
            throw new \RuntimeException('Assessment locked');
        }
        $assessment->update($data);
        return $assessment;
    }

    public function validateAssessment(Assessment $assessment, $user): Assessment
    {
        $assessment->update(['status' => 'validated', 'validated_by' => $user->id, 'validated_at' => now()]);
        return $assessment;
    }

    public function publishAssessment(Assessment $assessment, $user): Assessment
    {
        $assessment->update(['status' => 'published']);
        return $assessment;
    }

    public function bulkStore(array $data, $user)
    {
        return DB::transaction(function () use ($data) {
            $grades = [];
            foreach ($data['grades'] as $g) {
                $grades[] = Grade::updateOrCreate(
                    ['assessment_id' => $data['assessment_id'], 'student_id' => $g['student_id']],
                    ['score' => $g['score'], 'status' => 'draft']
                );
            }
            return $grades;
        });
    }

    public function updateGrade(Grade $grade, array $data): Grade
    {
        if ($grade->locked_at) {
            throw new \RuntimeException('Grade locked');
        }
        $grade->update($data);
        return $grade;
    }

    public function validateGrade(Grade $grade, $user): Grade
    {
        $grade->update(['status' => 'validated', 'validated_by' => $user->id, 'validated_at' => now()]);
        return $grade;
    }

    public function publishGrade(Grade $grade, $user): Grade
    {
        $grade->update(['status' => 'published']);
        return $grade;
    }

    public function generatePV(array $data, $user): GradePV
    {
        $grades = Grade::whereHas('assessment', function ($q) use ($data) {
            $q->where('module_id', $data['module_id'])
              ->where('group_id', $data['group_id'])
              ->where('semester_id', $data['semester_id']);
        })->get();

        $pdf = Pdf::loadView('pvs.grade_pv', ['grades' => $grades]);
        $path = 'pvs/pv_' . time() . '.pdf';
        Storage::put($path, $pdf->output());

        return GradePV::create([
            'module_id' => $data['module_id'],
            'group_id' => $data['group_id'],
            'semester_id' => $data['semester_id'],
            'file_path' => $path,
            'generated_by' => $user->id,
            'generated_at' => now(),
        ]);
    }
}
"""

files["app/Services/DocumentService.php"] = """<?php

namespace App\\Services;

use App\\Models\\Document;
use App\\Models\\DocumentTarget;

class DocumentService
{
    public function store(array $data, $user): Document
    {
        $file = request()->file('file');
        $path = $file->store('documents');

        $doc = Document::create([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'module_id' => $data['module_id'] ?? null,
            'group_id' => $data['group_id'] ?? null,
            'uploaded_by' => $user->id,
            'storage_path' => $path,
            'mime_type' => $file->getClientMimeType(),
            'size' => $file->getSize(),
            'visibility' => $data['visibility'],
            'is_active' => true,
        ]);

        foreach ($data['targets'] ?? [] as $target) {
            DocumentTarget::create([
                'document_id' => $doc->id,
                'target_type' => $target['type'],
                'target_id' => $target['id'],
            ]);
        }

        return $doc;
    }
}
"""

files["app/Services/AnnouncementService.php"] = """<?php

namespace App\\Services;

use App\\Models\\Announcement;
use App\\Models\\AnnouncementTarget;

class AnnouncementService
{
    public function store(array $data, $user): Announcement
    {
        $announcement = Announcement::create([
            'title' => $data['title'],
            'body' => $data['body'],
            'created_by' => $user->id,
            'publish_at' => $data['publish_at'] ?? null,
            'expires_at' => $data['expires_at'] ?? null,
            'status' => 'draft',
        ]);

        foreach ($data['targets'] ?? [] as $target) {
            AnnouncementTarget::create([
                'announcement_id' => $announcement->id,
                'target_type' => $target['type'],
                'target_id' => $target['id'],
            ]);
        }

        return $announcement;
    }

    public function update(Announcement $announcement, array $data): Announcement
    {
        $announcement->update($data);
        return $announcement;
    }

    public function publish(Announcement $announcement, $user): Announcement
    {
        $announcement->update(['status' => 'published', 'publish_at' => now()]);
        return $announcement;
    }

    public function targetedForUser($user)
    {
        return Announcement::where('status', 'published')->paginate(15);
    }
}
"""

files["app/Services/TicketService.php"] = """<?php

namespace App\\Services;

use App\\Models\\Ticket;
use App\\Models\\TicketMessage;
use App\\Models\\TicketStatusHistory;
use Illuminate\\Support\\Str;

class TicketService
{
    public function store(array $data, $user): Ticket
    {
        $ticket = Ticket::create([
            'code' => 'TCK-' . Str::upper(Str::random(8)),
            'subject' => $data['subject'],
            'description' => $data['description'],
            'created_by' => $user->id,
            'status' => 'open',
            'priority' => $data['priority'],
            'category' => $data['category'] ?? null,
            'sla_due_at' => $this->calculateSla($data['priority']),
        ]);

        return $ticket;
    }

    public function update(Ticket $ticket, array $data): Ticket
    {
        $ticket->update($data);
        return $ticket;
    }

    public function assign(Ticket $ticket, array $data): Ticket
    {
        $ticket->update(['assigned_to' => $data['assigned_to']]);
        return $ticket;
    }

    public function message(Ticket $ticket, array $data, $user): TicketMessage
    {
        return TicketMessage::create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'message' => $data['message'],
            'is_internal' => $data['is_internal'] ?? false,
        ]);
    }

    public function changeStatus(Ticket $ticket, array $data, $user): Ticket
    {
        TicketStatusHistory::create([
            'ticket_id' => $ticket->id,
            'old_status' => $ticket->status,
            'new_status' => $data['status'],
            'changed_by' => $user->id,
            'changed_at' => now(),
        ]);
        $ticket->update(['status' => $data['status']]);
        return $ticket;
    }

    protected function calculateSla(string $priority)
    {
        return match ($priority) {
            'high' => now()->addHours(24),
            'medium' => now()->addHours(72),
            default => now()->addDays(5),
        };
    }
}
"""

files["app/Services/DashboardService.php"] = """<?php

namespace App\\Services;

use App\\Models\\User;
use App\\Models\\Ticket;
use App\\Models\\AttendanceRecord;
use App\\Models\\Grade;

class DashboardService
{
    public function admin(): array
    {
        return [
            'users' => User::count(),
            'tickets_open' => Ticket::where('status', 'open')->count(),
        ];
    }

    public function direction(): array
    {
        return [
            'tickets_open' => Ticket::where('status', 'open')->count(),
            'attendance_absent' => AttendanceRecord::where('attendance_status', 'absent')->count(),
        ];
    }

    public function chefPole(): array
    {
        return [
            'grades_pending' => Grade::where('status', 'draft')->count(),
        ];
    }

    public function formateur($user): array
    {
        return [
            'tickets' => Ticket::where('created_by', $user->id)->count(),
        ];
    }

    public function stagiaire($user): array
    {
        return [
            'tickets' => Ticket::where('created_by', $user->id)->count(),
        ];
    }
}
"""

files["app/Policies/CrudPolicy.php"] = """<?php

namespace App\\Policies;

use App\\Models\\User;

class CrudPolicy
{
    protected function isAdmin(User $user): bool
    {
        return $user->hasRole('Admin');
    }

    protected function prefix($model): string
    {
        $map = config('rbac.model_permissions');
        if ($model !== null) {
            $class = is_string($model) ? $model : get_class($model);
            if (isset($map[$class])) {
                return $map[$class];
            }
        }

        $routeName = request()->route()?->getName();
        if (is_string($routeName) && str_contains($routeName, '.')) {
            return explode('.', $routeName)[0];
        }

        return 'unknown';
    }

    public function viewAny(User $user, $model): bool
    {
        if ($this->isAdmin($user)) {
            return true;
        }
        return $user->can($this->prefix($model) . '.view');
    }

    public function view(User $user, $model): bool
    {
        if ($this->isAdmin($user)) {
            return true;
        }
        return $user->can($this->prefix($model) . '.view');
    }

    public function create(User $user, $model = null): bool
    {
        if ($this->isAdmin($user)) {
            return true;
        }
        return $user->can($this->prefix($model) . '.create');
    }

    public function update(User $user, $model): bool
    {
        if ($this->isAdmin($user)) {
            return true;
        }
        return $user->can($this->prefix($model) . '.update');
    }

    public function delete(User $user, $model): bool
    {
        if ($this->isAdmin($user)) {
            return true;
        }
        return $user->can($this->prefix($model) . '.delete');
    }
}
"""

files["app/Policies/UserPolicy.php"] = """<?php

namespace App\\Policies;

use App\\Models\\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('users.view');
    }

    public function view(User $user, User $model): bool
    {
        return $user->can('users.view');
    }

    public function create(User $user): bool
    {
        return $user->can('users.create');
    }

    public function update(User $user, User $model): bool
    {
        return $user->can('users.update');
    }

    public function delete(User $user, User $model): bool
    {
        return $user->can('users.delete');
    }
}
"""

files["app/Observers/AuditableObserver.php"] = """<?php

namespace App\\Observers;

use App\\Models\\AuditLog;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Support\\Facades\\Auth;

class AuditableObserver
{
    public function created(Model $model): void
    {
        $this->log('created', $model, null, $model->toArray());
    }

    public function updated(Model $model): void
    {
        $this->log('updated', $model, $model->getOriginal(), $model->getChanges());
    }

    public function deleted(Model $model): void
    {
        $this->log('deleted', $model, $model->getOriginal(), null);
    }

    protected function log(string $action, Model $model, $before, $after): void
    {
        AuditLog::create([
            'user_id' => Auth::id(),
            'action' => $action,
            'auditable_type' => get_class($model),
            'auditable_id' => $model->getKey(),
            'before_data' => $before,
            'after_data' => $after,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);
    }
}
"""

files["app/Providers/AuthServiceProvider.php"] = """<?php

namespace App\\Providers;

use App\\Models\\User;
use App\\Models\\Pole;
use App\\Models\\Filiere;
use App\\Models\\Group;
use App\\Models\\AcademicYear;
use App\\Models\\Semester;
use App\\Models\\Module;
use App\\Models\\ModuleOffer;
use App\\Models\\TeachingAssignment;
use App\\Models\\Room;
use App\\Models\\ScheduleSession;
use App\\Models\\ExamSession;
use App\\Models\\Assessment;
use App\\Models\\Document;
use App\\Models\\Announcement;
use App\\Models\\Ticket;
use App\\Models\\AttendanceRecord;
use App\\Models\\Grade;
use App\\Models\\AuditLog;
use App\\Models\\Alert;
use App\\Policies\\CrudPolicy;
use App\\Policies\\UserPolicy;
use Illuminate\\Foundation\\Support\\Providers\\AuthServiceProvider as ServiceProvider;
use Illuminate\\Support\\Facades\\Gate;

class AuthServiceProvider extends ServiceProvider
{
    protected $policies = [
        User::class => UserPolicy::class,
        Pole::class => CrudPolicy::class,
        Filiere::class => CrudPolicy::class,
        Group::class => CrudPolicy::class,
        AcademicYear::class => CrudPolicy::class,
        Semester::class => CrudPolicy::class,
        Module::class => CrudPolicy::class,
        ModuleOffer::class => CrudPolicy::class,
        TeachingAssignment::class => CrudPolicy::class,
        Room::class => CrudPolicy::class,
        ScheduleSession::class => CrudPolicy::class,
        ExamSession::class => CrudPolicy::class,
        Assessment::class => CrudPolicy::class,
        Document::class => CrudPolicy::class,
        Announcement::class => CrudPolicy::class,
        Ticket::class => CrudPolicy::class,
        AttendanceRecord::class => CrudPolicy::class,
        Grade::class => CrudPolicy::class,
        AuditLog::class => CrudPolicy::class,
        Alert::class => CrudPolicy::class,
    ];

    public function boot(): void
    {
        $this->registerPolicies();

        Gate::before(function ($user, $ability) {
            if ($user->hasRole('Admin')) {
                return true;
            }
            return null;
        });
    }
}
"""

files["app/Providers/AppServiceProvider.php"] = """<?php

namespace App\\Providers;

use App\\Models\\AttendanceRecord;
use App\\Models\\Assessment;
use App\\Models\\Document;
use App\\Models\\Grade;
use App\\Models\\Ticket;
use App\\Observers\\AuditableObserver;
use Illuminate\\Cache\\RateLimiting\\Limit;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\RateLimiter;
use Illuminate\\Support\\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
    }

    public function boot(): void
    {
        RateLimiter::for('auth-login', function (Request $request) {
            $email = (string) $request->input('email');
            return Limit::perMinute(10)->by($request->ip().'|'.$email);
        });

        RateLimiter::for('api-sensitive', function (Request $request) {
            $id = optional($request->user())->id ?? $request->ip();
            return Limit::perMinute(120)->by((string) $id);
        });

        AttendanceRecord::observe(AuditableObserver::class);
        Assessment::observe(AuditableObserver::class);
        Grade::observe(AuditableObserver::class);
        Document::observe(AuditableObserver::class);
        Ticket::observe(AuditableObserver::class);
    }
}
"""

for path, content in files.items():
    d = os.path.dirname(path)
    if d:
        os.makedirs(d, exist_ok=True)
    with open(path, 'w', newline='\n') as f:
        f.write(content)
PY

# Write application files (chunk 6a)
python3 -W ignore::SyntaxWarning - <<'PY'
import os

files = {}

files["routes/api.php"] = """<?php

use Illuminate\\Support\\Facades\\Route;
use App\\Http\\Controllers\\AuthController;
use App\\Http\\Controllers\\UserController;
use App\\Http\\Controllers\\RoleController;
use App\\Http\\Controllers\\CrudController;
use App\\Http\\Controllers\\AttendanceController;
use App\\Http\\Controllers\\AttendanceJustificationController;
use App\\Http\\Controllers\\AssessmentController;
use App\\Http\\Controllers\\GradeController;
use App\\Http\\Controllers\\PVController;
use App\\Http\\Controllers\\DocumentController;
use App\\Http\\Controllers\\AnnouncementController;
use App\\Http\\Controllers\\TicketController;
use App\\Http\\Controllers\\DashboardController;
use App\\Http\\Controllers\\AuditLogController;
use App\\Http\\Controllers\\AlertController;

use App\\Models\\Pole;
use App\\Models\\Filiere;
use App\\Models\\Group;
use App\\Models\\Module;
use App\\Models\\AcademicYear;
use App\\Models\\Semester;
use App\\Models\\ModuleOffer;
use App\\Models\\TeachingAssignment;
use App\\Models\\Room;
use App\\Models\\ScheduleSession;
use App\\Models\\ExamSession;

Route::prefix('v1')->group(function () {
    Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:auth-login');

    Route::middleware(['auth:sanctum', 'throttle:api-sensitive'])->group(function () {
        Route::post('auth/logout', [AuthController::class, 'logout']);
        Route::get('auth/me', [AuthController::class, 'me']);

        Route::apiResource('users', UserController::class);
        Route::post('users/{user}/roles', [UserController::class, 'assignRoles']);
        Route::get('roles', [RoleController::class, 'index']);
        Route::get('permissions', [RoleController::class, 'permissions']);

        Route::apiResource('poles', CrudController::class)->names('poles');
        Route::apiResource('filieres', CrudController::class)->names('filieres');
        Route::apiResource('groups', CrudController::class)->names('groups');
        Route::apiResource('modules', CrudController::class)->names('modules');
        Route::apiResource('academic-years', CrudController::class)->names('academic-years');
        Route::apiResource('semesters', CrudController::class)->names('semesters');
        Route::apiResource('module-offers', CrudController::class)->names('module-offers');
        Route::apiResource('teaching-assignments', CrudController::class)->names('teaching-assignments');
        Route::apiResource('rooms', CrudController::class)->names('rooms');
        Route::apiResource('sessions', CrudController::class)->names('sessions');
        Route::apiResource('exams', CrudController::class)->names('exams');

        Route::post('attendance/sessions/{session}/records', [AttendanceController::class, 'bulkStore']);
        Route::get('attendance', [AttendanceController::class, 'index']);
        Route::post('attendance/{attendance}/submit', [AttendanceController::class, 'submit']);
        Route::post('attendance/{attendance}/validate', [AttendanceController::class, 'validateRecord']);
        Route::post('attendance/{attendance}/reject', [AttendanceController::class, 'rejectRecord']);
        Route::post('attendance/{attendance}/justify', [AttendanceController::class, 'justify']);
        Route::post('attendance/justifications/{justification}/approve', [AttendanceJustificationController::class, 'approve']);
        Route::post('attendance/justifications/{justification}/reject', [AttendanceJustificationController::class, 'reject']);

        Route::apiResource('assessments', AssessmentController::class)->except(['destroy']);
        Route::post('assessments/{assessment}/validate', [AssessmentController::class, 'validateAssessment']);
        Route::post('assessments/{assessment}/publish', [AssessmentController::class, 'publishAssessment']);
        Route::post('grades/bulk', [GradeController::class, 'bulkStore']);
        Route::patch('grades/{grade}', [GradeController::class, 'update']);
        Route::post('grades/{grade}/validate', [GradeController::class, 'validateGrade']);
        Route::post('grades/{grade}/publish', [GradeController::class, 'publishGrade']);
        Route::post('pvs/generate', [PVController::class, 'generate']);
        Route::get('pvs/{pv}/download', [PVController::class, 'download']);

        Route::apiResource('documents', DocumentController::class);
        Route::get('documents/{document}/download', [DocumentController::class, 'download']);

        Route::get('announcements/targeted', [AnnouncementController::class, 'targeted']);
        Route::apiResource('announcements', AnnouncementController::class);
        Route::post('announcements/{announcement}/publish', [AnnouncementController::class, 'publish']);

        Route::apiResource('tickets', TicketController::class);
        Route::post('tickets/{ticket}/assign', [TicketController::class, 'assign']);
        Route::post('tickets/{ticket}/messages', [TicketController::class, 'message']);
        Route::post('tickets/{ticket}/status', [TicketController::class, 'status']);

        Route::get('dashboards/admin', [DashboardController::class, 'admin']);
        Route::get('dashboards/direction', [DashboardController::class, 'direction']);
        Route::get('dashboards/chef-pole', [DashboardController::class, 'chefPole']);
        Route::get('dashboards/formateur', [DashboardController::class, 'formateur']);
        Route::get('dashboards/stagiaire', [DashboardController::class, 'stagiaire']);

        Route::get('audit-logs', [AuditLogController::class, 'index']);
        Route::get('alerts', [AlertController::class, 'index']);
        Route::post('alerts/{alert}/ack', [AlertController::class, 'ack']);
        Route::post('alerts/{alert}/resolve', [AlertController::class, 'resolve']);
    });
});
"""

files["routes/console.php"] = """<?php

use Illuminate\\Support\\Facades\\Schedule;

Schedule::command('alerts:scan')->hourly();
"""

files["resources/views/pvs/grade_pv.blade.php"] = """<!doctype html>
<html>
<head>
    <meta charset="utf-8">
    <title>PV Notes</title>
</head>
<body>
    <h1>PV Notes</h1>
    <table border="1" cellpadding="5" cellspacing="0">
        <thead>
            <tr>
                <th>Student</th>
                <th>Score</th>
            </tr>
        </thead>
        <tbody>
        @foreach($grades as $grade)
            <tr>
                <td>{{ $grade->student_id }}</td>
                <td>{{ $grade->score }}</td>
            </tr>
        @endforeach
        </tbody>
    </table>
</body>
</html>
"""

files["app/Console/Commands/ScanAlerts.php"] = """<?php

namespace App\\Console\\Commands;

use Illuminate\\Console\\Command;
use App\\Models\\Alert;
use App\\Models\\AttendanceRecord;
use App\\Models\\Grade;

class ScanAlerts extends Command
{
    protected $signature = 'alerts:scan';
    protected $description = 'Scan and generate alerts for absences and low grades';

    public function handle(): int
    {
        $absentQuery = AttendanceRecord::where('attendance_status', 'absent');
        $absentCount = $absentQuery->count();
        if ($absentCount > 0) {
            Alert::create([
                'alert_type' => 'absence_high',
                'student_id' => $absentQuery->value('student_id'),
                'context' => ['count' => $absentCount],
                'status' => 'open',
            ]);
        }

        $lowGradesQuery = Grade::where('score', '<', 10);
        $lowGrades = $lowGradesQuery->count();
        if ($lowGrades > 0) {
            Alert::create([
                'alert_type' => 'low_grade',
                'student_id' => $lowGradesQuery->value('student_id'),
                'context' => ['count' => $lowGrades],
                'status' => 'open',
            ]);
        }

        $this->info('Alerts scanned');
        return Command::SUCCESS;
    }
}
"""

for path, content in files.items():
    d = os.path.dirname(path)
    if d:
        os.makedirs(d, exist_ok=True)
    with open(path, 'w', newline='\n') as f:
        f.write(content)
PY

# Migrations
cat > database/migrations/2024_01_01_000000_create_cmc_tables.php <<'EOF'
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->unique();
            $table->string('matricule')->unique();
            $table->date('birthdate')->nullable();
            $table->string('gender')->nullable();
            $table->string('address')->nullable();
            $table->string('guardian_name')->nullable();
            $table->string('guardian_phone')->nullable();
            $table->timestamps();
        });

        Schema::create('trainers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->unique();
            $table->string('employee_code')->unique();
            $table->date('hire_date')->nullable();
            $table->text('bio')->nullable();
            $table->string('specialty')->nullable();
            $table->timestamps();
        });

        Schema::create('poles', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('name')->unique();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('filieres', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pole_id')->constrained()->cascadeOnDelete();
            $table->string('code');
            $table->string('name');
            $table->string('level')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
            $table->unique(['pole_id', 'code']);
        });

        Schema::create('academic_years', function (Blueprint $table) {
            $table->id();
            $table->string('label')->unique();
            $table->date('start_date');
            $table->date('end_date');
            $table->boolean('is_active')->default(false);
            $table->timestamps();
        });

        Schema::create('semesters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->constrained()->cascadeOnDelete();
            $table->integer('number');
            $table->date('start_date');
            $table->date('end_date');
            $table->timestamps();
            $table->unique(['academic_year_id', 'number']);
        });

        Schema::create('groups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('filiere_id')->constrained()->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained()->cascadeOnDelete();
            $table->string('code');
            $table->string('name');
            $table->integer('capacity')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
            $table->unique(['filiere_id', 'academic_year_id', 'code']);
        });

        Schema::create('student_group_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->foreignId('group_id')->constrained()->cascadeOnDelete();
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->string('status')->default('active');
            $table->timestamps();
        });

        Schema::create('modules', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('name');
            $table->text('description')->nullable();
            $table->integer('hours_theory')->nullable();
            $table->integer('hours_practice')->nullable();
            $table->timestamps();
        });

        Schema::create('module_offers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('module_id')->constrained()->cascadeOnDelete();
            $table->foreignId('filiere_id')->constrained()->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained()->cascadeOnDelete();
            $table->decimal('coefficient', 6, 2)->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['module_id', 'filiere_id', 'semester_id']);
        });

        Schema::create('teaching_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('module_offer_id')->constrained()->cascadeOnDelete();
            $table->foreignId('trainer_id')->constrained()->cascadeOnDelete();
            $table->foreignId('group_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['module_offer_id', 'trainer_id', 'group_id']);
        });

        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('name');
            $table->integer('capacity')->nullable();
            $table->string('location')->nullable();
            $table->timestamps();
        });

        Schema::create('schedule_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('group_id')->constrained()->cascadeOnDelete();
            $table->foreignId('module_id')->constrained()->cascadeOnDelete();
            $table->foreignId('trainer_id')->constrained('trainers')->cascadeOnDelete();
            $table->foreignId('room_id')->nullable()->constrained('rooms')->nullOnDelete();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->string('session_type');
            $table->string('status');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index(['group_id', 'starts_at']);
            $table->index(['trainer_id', 'starts_at']);
        });

        Schema::create('exam_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('group_id')->constrained()->cascadeOnDelete();
            $table->foreignId('module_id')->constrained()->cascadeOnDelete();
            $table->foreignId('trainer_id')->constrained('trainers')->cascadeOnDelete();
            $table->foreignId('room_id')->nullable()->constrained('rooms')->nullOnDelete();
            $table->string('exam_type');
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->decimal('coefficient', 6, 2)->default(1);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('validated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('validated_at')->nullable();
            $table->timestamps();
        });

        Schema::create('attendance_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('session_id')->constrained('schedule_sessions')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('attendance_status');
            $table->integer('minutes_late')->nullable();
            $table->string('workflow_status')->default('draft');
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('recorded_at')->nullable();
            $table->foreignId('validated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('validated_at')->nullable();
            $table->timestamps();
            $table->unique(['session_id', 'student_id']);
        });

        Schema::create('attendance_justifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('attendance_record_id')->constrained('attendance_records')->cascadeOnDelete();
            $table->text('reason');
            $table->string('document_path')->nullable();
            $table->string('status')->default('pending');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('assessments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('module_id')->constrained()->cascadeOnDelete();
            $table->foreignId('group_id')->constrained()->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('type');
            $table->decimal('coefficient', 6, 2)->default(1);
            $table->decimal('max_score', 6, 2)->default(20);
            $table->dateTime('scheduled_at')->nullable();
            $table->string('status')->default('draft');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('validated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('validated_at')->nullable();
            $table->timestamp('locked_at')->nullable();
            $table->timestamps();
        });

        Schema::create('grades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->decimal('score', 6, 2);
            $table->string('status')->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('validated_at')->nullable();
            $table->timestamp('locked_at')->nullable();
            $table->timestamps();
            $table->unique(['assessment_id', 'student_id']);
        });
EOF

cat >> database/migrations/2024_01_01_000000_create_cmc_tables.php <<'EOF'
        Schema::create('grade_pvs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('module_id')->constrained()->cascadeOnDelete();
            $table->foreignId('group_id')->constrained()->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained()->cascadeOnDelete();
            $table->string('file_path');
            $table->foreignId('generated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('generated_at')->nullable();
            $table->timestamps();
        });

        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->foreignId('module_id')->nullable()->constrained('modules')->nullOnDelete();
            $table->foreignId('group_id')->nullable()->constrained('groups')->nullOnDelete();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('storage_path');
            $table->string('mime_type');
            $table->integer('size');
            $table->string('visibility');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('document_targets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('document_id')->constrained('documents')->cascadeOnDelete();
            $table->string('target_type');
            $table->integer('target_id');
            $table->timestamps();
            $table->unique(['document_id', 'target_type', 'target_id']);
        });

        Schema::create('announcements', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('body');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('publish_at')->nullable();
            $table->dateTime('expires_at')->nullable();
            $table->string('status')->default('draft');
            $table->timestamps();
        });

        Schema::create('announcement_targets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('announcement_id')->constrained('announcements')->cascadeOnDelete();
            $table->string('target_type');
            $table->integer('target_id');
            $table->timestamps();
            $table->unique(['announcement_id', 'target_type', 'target_id']);
        });

        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('subject');
            $table->text('description');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->string('status')->default('open');
            $table->string('priority')->default('low');
            $table->string('category')->nullable();
            $table->dateTime('sla_due_at')->nullable();
            $table->dateTime('closed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('ticket_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->constrained('tickets')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('message');
            $table->boolean('is_internal')->default(false);
            $table->timestamps();
        });

        Schema::create('ticket_status_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->constrained('tickets')->cascadeOnDelete();
            $table->string('old_status');
            $table->string('new_status');
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('changed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action');
            $table->string('auditable_type');
            $table->unsignedBigInteger('auditable_id');
            $table->jsonb('before_data')->nullable();
            $table->jsonb('after_data')->nullable();
            $table->string('ip_address')->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamps();
            $table->index(['auditable_type', 'auditable_id']);
            $table->index(['user_id', 'created_at']);
        });

        Schema::create('alerts', function (Blueprint $table) {
            $table->id();
            $table->string('alert_type');
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->jsonb('context')->nullable();
            $table->string('status')->default('open');
            $table->timestamps();
        });

        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->string('value');
            $table->string('type')->default('string');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
        Schema::dropIfExists('alerts');
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('ticket_status_histories');
        Schema::dropIfExists('ticket_messages');
        Schema::dropIfExists('tickets');
        Schema::dropIfExists('announcement_targets');
        Schema::dropIfExists('announcements');
        Schema::dropIfExists('document_targets');
        Schema::dropIfExists('documents');
        Schema::dropIfExists('grade_pvs');
        Schema::dropIfExists('grades');
        Schema::dropIfExists('assessments');
        Schema::dropIfExists('attendance_justifications');
        Schema::dropIfExists('attendance_records');
        Schema::dropIfExists('exam_sessions');
        Schema::dropIfExists('schedule_sessions');
        Schema::dropIfExists('rooms');
        Schema::dropIfExists('teaching_assignments');
        Schema::dropIfExists('module_offers');
        Schema::dropIfExists('modules');
        Schema::dropIfExists('student_group_assignments');
        Schema::dropIfExists('groups');
        Schema::dropIfExists('semesters');
        Schema::dropIfExists('academic_years');
        Schema::dropIfExists('filieres');
        Schema::dropIfExists('poles');
        Schema::dropIfExists('trainers');
        Schema::dropIfExists('students');
    }
};
EOF

cat > database/migrations/2024_01_01_000001_add_fields_to_users_table.php <<'EOF'
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone')->nullable()->unique();
            $table->string('status')->default('active');
            $table->timestamp('last_login_at')->nullable();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['phone', 'status', 'last_login_at', 'deleted_at']);
        });
    }
};
EOF

# Seeders, factories, tests, docs
python3 -W ignore::SyntaxWarning - <<'PY'
import os

files = {}

files["database/seeders/DatabaseSeeder.php"] = """<?php

namespace Database\\Seeders;

use Illuminate\\Database\\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RolesPermissionsSeeder::class,
            AdminUserSeeder::class,
        ]);
    }
}
"""

files["database/seeders/RolesPermissionsSeeder.php"] = """<?php

namespace Database\\Seeders;

use Illuminate\\Database\\Seeder;
use Spatie\\Permission\\Models\\Role;
use Spatie\\Permission\\Models\\Permission;

class RolesPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            'users.view','users.create','users.update','users.delete',
            'poles.view','poles.create','poles.update','poles.delete',
            'filieres.view','filieres.create','filieres.update','filieres.delete',
            'groups.view','groups.create','groups.update','groups.delete',
            'modules.view','modules.create','modules.update','modules.delete',
            'academic-years.view','academic-years.create','academic-years.update','academic-years.delete',
            'semesters.view','semesters.create','semesters.update','semesters.delete',
            'module-offers.view','module-offers.create','module-offers.update','module-offers.delete',
            'teaching-assignments.view','teaching-assignments.create','teaching-assignments.update','teaching-assignments.delete',
            'rooms.view','rooms.create','rooms.update','rooms.delete',
            'sessions.view','sessions.create','sessions.update','sessions.delete',
            'exams.view','exams.create','exams.update','exams.delete',
            'attendance.view','attendance.create','attendance.update','attendance.delete',
            'grades.view','grades.create','grades.update','grades.delete',
            'documents.view','documents.create','documents.update','documents.delete',
            'announcements.view','announcements.create','announcements.update','announcements.delete',
            'tickets.view','tickets.create','tickets.update','tickets.delete',
            'audit.view','alerts.view','alerts.update',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm]);
        }

        $roles = ['Admin','Direction','Chef de pole','Formateur','Stagiaire'];
        foreach ($roles as $role) {
            Role::firstOrCreate(['name' => $role]);
        }

        Role::findByName('Admin')->givePermissionTo(Permission::all());
    }
}
"""

files["database/seeders/AdminUserSeeder.php"] = """<?php

namespace Database\\Seeders;

use Illuminate\\Database\\Seeder;
use App\\Models\\User;
use Illuminate\\Support\\Facades\\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::firstOrCreate(
            ['email' => 'admin@cmc.local'],
            [
                'name' => 'Admin',
                'password' => Hash::make('password'),
                'status' => 'active'
            ]
        );
        $user->assignRole('Admin');
    }
}
"""

files["database/factories/UserFactory.php"] = """<?php

namespace Database\\Factories;

use App\\Models\\User;
use Illuminate\\Database\\Eloquent\\Factories\\Factory;
use Illuminate\\Support\\Facades\\Hash;

class UserFactory extends Factory
{
    protected $model = User::class;

    public function definition(): array
    {
        return [
            'name' => $this->faker->name(),
            'email' => $this->faker->unique()->safeEmail(),
            'password' => Hash::make('password'),
            'status' => 'active',
        ];
    }
}
"""

files["tests/Feature/AuthTest.php"] = """<?php

namespace Tests\\Feature;

use App\\Models\\User;
use Illuminate\\Support\\Facades\\Hash;
use Tests\\TestCase;

class AuthTest extends TestCase
{
    public function test_can_login_and_get_token(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('secret'),
            'status' => 'active',
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'secret',
        ]);

        $response->assertStatus(200)->assertJsonStructure(['data' => ['token']]);
    }
}
"""

files["README.md"] = """# MyCMC

API backend for a training center management system.

## Quick start

```bash
bash setup_mycmc.sh
```

API will be available at http://localhost:8090

## Auth

POST /api/v1/auth/login
```
{ \"email\": \"admin@cmc.local\", \"password\": \"password\" }
```

Use the token as Bearer.

## Smoke test

```bash
bash scripts/smoke_api.sh
```

Optional environment variables:

```bash
BASE_URL=http://localhost:8090 CMC_EMAIL=admin@cmc.local CMC_PASSWORD=password bash scripts/smoke_api.sh
```

## Day-to-day commands

```bash
make up
make ps
make test
make smoke
make down
```

## Ops helpers

```bash
make health
make backup-db
make restore-db FILE=backups/cmc_hub_YYYYMMDD_HHMMSS.sql.gz
```
"""

files["docs/openapi.yaml"] = """openapi: 3.0.3
info:
  title: MyCMC API
  version: 1.0.0
servers:
  - url: http://localhost:8090/api/v1
paths:
  /auth/login:
    post:
      summary: Login
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                password:
                  type: string
      responses:
        '200':
          description: OK
"""

files["bootstrap/app.php"] = """<?php

use Illuminate\\Foundation\\Application;
use Illuminate\\Foundation\\Configuration\\Middleware;
use Illuminate\\Foundation\\Configuration\\Exceptions;
use Illuminate\\Auth\\AuthenticationException;
use Illuminate\\Auth\\Access\\AuthorizationException;
use Illuminate\\Database\\Eloquent\\ModelNotFoundException;
use Illuminate\\Validation\\ValidationException;
use Symfony\\Component\\HttpKernel\\Exception\\HttpExceptionInterface;
use Symfony\\Component\\HttpKernel\\Exception\\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->alias([
            'role' => Spatie\\Permission\\Middleware\\RoleMiddleware::class,
            'permission' => Spatie\\Permission\\Middleware\\PermissionMiddleware::class,
            'role_or_permission' => Spatie\\Permission\\Middleware\\RoleOrPermissionMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->render(function (Throwable $e, $request) {
            if ($request->expectsJson()) {
                $status = 500;
                $message = 'Server error';
                $errors = null;

                if ($e instanceof ValidationException) {
                    $status = 422;
                    $message = 'Validation failed';
                    $errors = $e->errors();
                } elseif ($e instanceof AuthenticationException) {
                    $status = 401;
                    $message = 'Unauthenticated.';
                } elseif ($e instanceof AuthorizationException) {
                    $status = 403;
                    $message = 'Forbidden.';
                } elseif ($e instanceof ModelNotFoundException || $e instanceof NotFoundHttpException) {
                    $status = 404;
                    $message = 'Resource not found.';
                } elseif ($e instanceof HttpExceptionInterface) {
                    $status = $e->getStatusCode();
                    $message = $e->getMessage() ?: 'HTTP error';
                }
                return response()->json([
                    'status' => 'error',
                    'message' => $message,
                    'errors' => $errors,
                ], $status);
            }
        });
    })
    ->create();
"""

for path, content in files.items():
    d = os.path.dirname(path)
    if d:
        os.makedirs(d, exist_ok=True)
    with open(path, 'w', newline='\n') as f:
        f.write(content)
PY

# Ensure base controller supports authorization helpers.
cat > app/Http/Controllers/Controller.php <<'EOF'
<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Routing\Controller as BaseController;

abstract class Controller extends BaseController
{
    use AuthorizesRequests, ValidatesRequests;
}
EOF

mkdir -p scripts
cat > scripts/smoke_api.sh <<'EOF'
#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:8090}"
EMAIL="${CMC_EMAIL:-admin@cmc.local}"
PASSWORD="${CMC_PASSWORD:-password}"

tmp_login="$(mktemp)"
tmp_me="$(mktemp)"
tmp_users="$(mktemp)"
tmp_roles="$(mktemp)"
tmp_announcements="$(mktemp)"
tmp_dash="$(mktemp)"
tmp_logout="$(mktemp)"
trap 'rm -f "$tmp_login" "$tmp_me" "$tmp_users" "$tmp_roles" "$tmp_announcements" "$tmp_dash" "$tmp_logout"' EXIT

echo "[1/7] Login..."
login_code="$(curl -sS -o "$tmp_login" -w "%{http_code}" \
  -X POST "$BASE_URL/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")"

if [[ "$login_code" != "200" ]]; then
  echo "Login failed (HTTP $login_code):"
  cat "$tmp_login"
  exit 1
fi

TOKEN="$(sed -n 's/.*"token":"\([^"]*\)".*/\1/p' "$tmp_login")"
if [[ -z "$TOKEN" ]]; then
  echo "Could not parse token from login response:"
  cat "$tmp_login"
  exit 1
fi
echo "OK"

auth_header=("Authorization: Bearer $TOKEN")

echo "[2/7] Auth me..."
me_code="$(curl -sS -o "$tmp_me" -w "%{http_code}" \
  "$BASE_URL/api/v1/auth/me" -H "Accept: application/json" -H "${auth_header[0]}")"
[[ "$me_code" == "200" ]] || { echo "auth/me failed (HTTP $me_code)"; cat "$tmp_me"; exit 1; }
echo "OK"

echo "[3/7] Users list..."
users_code="$(curl -sS -o "$tmp_users" -w "%{http_code}" \
  "$BASE_URL/api/v1/users" -H "Accept: application/json" -H "${auth_header[0]}")"
[[ "$users_code" == "200" ]] || { echo "users failed (HTTP $users_code)"; cat "$tmp_users"; exit 1; }
echo "OK"

echo "[4/7] Roles list..."
roles_code="$(curl -sS -o "$tmp_roles" -w "%{http_code}" \
  "$BASE_URL/api/v1/roles" -H "Accept: application/json" -H "${auth_header[0]}")"
[[ "$roles_code" == "200" ]] || { echo "roles failed (HTTP $roles_code)"; cat "$tmp_roles"; exit 1; }
echo "OK"

echo "[5/7] Announcements targeted..."
announcements_code="$(curl -sS -o "$tmp_announcements" -w "%{http_code}" \
  "$BASE_URL/api/v1/announcements/targeted" -H "Accept: application/json" -H "${auth_header[0]}")"
[[ "$announcements_code" == "200" ]] || { echo "announcements failed (HTTP $announcements_code)"; cat "$tmp_announcements"; exit 1; }
echo "OK"

echo "[6/7] Dashboard admin..."
dash_code="$(curl -sS -o "$tmp_dash" -w "%{http_code}" \
  "$BASE_URL/api/v1/dashboards/admin" -H "Accept: application/json" -H "${auth_header[0]}")"
[[ "$dash_code" == "200" ]] || { echo "dashboard failed (HTTP $dash_code)"; cat "$tmp_dash"; exit 1; }
echo "OK"

echo "[7/7] Logout..."
logout_code="$(curl -sS -o "$tmp_logout" -w "%{http_code}" \
  -X POST "$BASE_URL/api/v1/auth/logout" \
  -H "Accept: application/json" \
  -H "${auth_header[0]}")"
[[ "$logout_code" == "200" ]] || { echo "logout failed (HTTP $logout_code)"; cat "$tmp_logout"; exit 1; }
echo "OK"

echo "Smoke test passed."
EOF
chmod +x scripts/smoke_api.sh

cat > scripts/backup_postgres.sh <<'EOF'
#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-$(pwd)/backups}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"
DB_SERVICE="${DB_SERVICE:-db}"
PROJECT_NAME="${COMPOSE_PROJECT_NAME:-mycmc}"

if docker compose version >/dev/null 2>&1; then
  DC=(docker compose --project-name "$PROJECT_NAME" --project-directory "$PROJECT_ROOT" -f "$PROJECT_ROOT/docker-compose.yml")
elif command -v docker-compose >/dev/null 2>&1; then
  DC=(docker-compose -p "$PROJECT_NAME" -f "$PROJECT_ROOT/docker-compose.yml")
else
  echo "Missing docker compose command." >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"
timestamp="$(date +%Y%m%d_%H%M%S)"
backup_file="$BACKUP_DIR/cmc_hub_${timestamp}.sql.gz"

echo "Creating backup: $backup_file"
"${DC[@]}" exec -T "$DB_SERVICE" pg_dump -U cmc_user -d cmc_hub | gzip > "$backup_file"

echo "Pruning backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -type f -name "cmc_hub_*.sql.gz" -mtime +"$RETENTION_DAYS" -delete

echo "Backup completed."
EOF

cat > scripts/restore_postgres.sh <<'EOF'
#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: bash scripts/restore_postgres.sh <backup_file.sql.gz>" >&2
  exit 1
fi

BACKUP_FILE="$1"
if [ ! -f "$BACKUP_FILE" ]; then
  echo "Backup file not found: $BACKUP_FILE" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
PROJECT_NAME="${COMPOSE_PROJECT_NAME:-mycmc}"

if docker compose version >/dev/null 2>&1; then
  DC=(docker compose --project-name "$PROJECT_NAME" --project-directory "$PROJECT_ROOT" -f "$PROJECT_ROOT/docker-compose.yml")
elif command -v docker-compose >/dev/null 2>&1; then
  DC=(docker-compose -p "$PROJECT_NAME" -f "$PROJECT_ROOT/docker-compose.yml")
else
  echo "Missing docker compose command." >&2
  exit 1
fi

echo "Restoring database from $BACKUP_FILE..."
gunzip -c "$BACKUP_FILE" | "${DC[@]}" exec -T db psql -U cmc_user -d cmc_hub
echo "Restore completed."
EOF

chmod +x scripts/backup_postgres.sh scripts/restore_postgres.sh

# Build and run
$DOCKER_COMPOSE up -d --build

# Install app dependencies
$DOCKER_COMPOSE run --rm app composer config "platform.php" 8.2.30
$DOCKER_COMPOSE run --rm app composer require laravel/sanctum:^4 spatie/laravel-permission:^6 barryvdh/laravel-dompdf:^2.0 maatwebsite/excel:^3.1 --no-interaction

# App key
echo "Running Laravel post-install commands..."
$DOCKER_COMPOSE run --rm app php artisan key:generate

# Publish vendor migrations
$DOCKER_COMPOSE run --rm app php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
$DOCKER_COMPOSE run --rm app php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"

# Migrate and seed
$DOCKER_COMPOSE run --rm app php artisan migrate --seed

# Storage link
$DOCKER_COMPOSE run --rm app php artisan storage:link

echo "Setup complete. API available at http://localhost:8090"

# Additional migrations and tests
cat > database/migrations/2024_01_01_000002_create_notifications_table.php <<'EOF'
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('type');
            $table->morphs('notifiable');
            $table->text('data');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
EOF

python3 -W ignore::SyntaxWarning - <<'PY'
import os

content = """<?php

namespace Tests\\Feature;

use App\\Models\\User;
use Illuminate\\Support\\Facades\\Hash;
use Tests\\TestCase;

class AuthTest extends TestCase
{
    public function test_can_login_and_get_token(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('secret'),
            'status' => 'active'
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'secret'
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure(['data' => ['token']]);
    }
}
"""

os.makedirs('tests/Feature', exist_ok=True)
with open('tests/Feature/AuthTest.php', 'w', newline='\n') as f:
    f.write(content)
PY

cat > tests/Feature/RbacUsersTest.php <<'EOF'
<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RbacUsersTest extends TestCase
{
    use DatabaseTransactions;

    public function test_admin_can_list_users(): void
    {
        $permission = Permission::findOrCreate('users.view', 'web');
        $role = Role::findOrCreate('Admin', 'web');
        $role->givePermissionTo($permission);

        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($role);

        Sanctum::actingAs($admin);

        $this->getJson('/api/v1/users')
            ->assertOk()
            ->assertJsonPath('status', 'success');
    }

    public function test_user_without_permission_gets_403_on_users_list(): void
    {
        $role = Role::findOrCreate('Stagiaire', 'web');

        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);

        Sanctum::actingAs($user);

        $this->getJson('/api/v1/users')
            ->assertForbidden();
    }
}
EOF

cat > tests/Feature/RateLimitAuthTest.php <<'EOF'
<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class RateLimitAuthTest extends TestCase
{
    use DatabaseTransactions;

    public function test_login_is_rate_limited_after_too_many_attempts(): void
    {
        $user = User::factory()->create([
            'email' => 'ratelimit@cmc.local',
            'password' => Hash::make('secret-ok'),
            'status' => 'active',
        ]);

        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/v1/auth/login', [
                'email' => $user->email,
                'password' => 'wrong-password',
            ])->assertStatus(422);
        }

        $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])->assertStatus(429);
    }
}
EOF

cat > tests/Feature/TicketsWorkflowTest.php <<'EOF'
<?php

namespace Tests\Feature;

use App\Models\Ticket;
use App\Models\TicketStatusHistory;
use App\Models\User;
use App\Services\TicketService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class TicketsWorkflowTest extends TestCase
{
    use DatabaseTransactions;

    public function test_ticket_service_sets_sla_for_high_priority(): void
    {
        Carbon::setTestNow('2026-02-04 10:00:00');

        $admin = User::factory()->create(['status' => 'active']);
        $service = app(TicketService::class);
        $ticket = $service->store([
            'subject' => 'Connexion LMS indisponible',
            'description' => 'Le portail est inaccessible depuis 8h.',
            'priority' => 'high',
            'category' => 'incident',
        ], $admin);

        $this->assertSame('high', $ticket->priority);
        $this->assertSame('open', $ticket->status);
        $this->assertTrue(
            Carbon::parse($ticket->sla_due_at)->equalTo(Carbon::now()->addHours(24))
        );

        Carbon::setTestNow();
    }

    public function test_status_transition_creates_history_row(): void
    {
        $adminRole = Role::findOrCreate('Admin', 'web');
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($adminRole);

        $ticket = Ticket::create([
            'code' => 'TCK-STATUS01',
            'subject' => 'Demande attestation',
            'description' => 'Besoin d une attestation de scolarite.',
            'created_by' => $admin->id,
            'status' => 'open',
            'priority' => 'medium',
            'category' => 'administratif',
            'sla_due_at' => now()->addHours(72),
        ]);

        Sanctum::actingAs($admin);

        $this->postJson("/api/v1/tickets/{$ticket->id}/status", [
            'status' => 'in_progress',
        ])->assertOk()->assertJsonPath('data.status', 'in_progress');

        $this->assertDatabaseHas('ticket_status_histories', [
            'ticket_id' => $ticket->id,
            'old_status' => 'open',
            'new_status' => 'in_progress',
            'changed_by' => $admin->id,
        ]);

        $history = TicketStatusHistory::where('ticket_id', $ticket->id)->first();
        $this->assertNotNull($history?->changed_at);
    }
}
EOF

cat > tests/Feature/AttendanceWorkflowTest.php <<'EOF'
<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\AttendanceRecord;
use App\Models\Filiere;
use App\Models\Group;
use App\Models\Module;
use App\Models\Pole;
use App\Models\Room;
use App\Models\ScheduleSession;
use App\Models\Student;
use App\Models\Trainer;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AttendanceWorkflowTest extends TestCase
{
    use DatabaseTransactions;

    public function test_bulk_submit_and_validate_attendance_workflow(): void
    {
        [$admin, $session, $student] = $this->buildAttendanceContext();
        Sanctum::actingAs($admin);

        $create = $this->postJson("/api/v1/attendance/sessions/{$session->id}/records", [
            'records' => [
                [
                    'student_id' => $student->id,
                    'attendance_status' => 'absent',
                ],
            ],
        ]);

        $create->assertCreated();
        $attendanceId = $create->json('data.0.id');

        $this->assertDatabaseHas('attendance_records', [
            'id' => $attendanceId,
            'workflow_status' => 'draft',
            'attendance_status' => 'absent',
        ]);

        $this->postJson("/api/v1/attendance/{$attendanceId}/submit")
            ->assertOk()
            ->assertJsonPath('data.workflow_status', 'submitted');

        $this->postJson("/api/v1/attendance/{$attendanceId}/validate")
            ->assertOk()
            ->assertJsonPath('data.workflow_status', 'validated');

        $this->assertDatabaseHas('attendance_records', [
            'id' => $attendanceId,
            'workflow_status' => 'validated',
            'validated_by' => $admin->id,
        ]);
    }

    public function test_justification_can_be_submitted_and_approved(): void
    {
        [$admin, $session, $student] = $this->buildAttendanceContext();
        Sanctum::actingAs($admin);

        $attendance = AttendanceRecord::create([
            'session_id' => $session->id,
            'student_id' => $student->id,
            'attendance_status' => 'absent',
            'minutes_late' => 0,
            'workflow_status' => 'submitted',
            'recorded_by' => $admin->id,
            'recorded_at' => now(),
        ]);

        $justify = $this->post(
            "/api/v1/attendance/{$attendance->id}/justify",
            ['reason' => 'Certificat medical fourni.'],
            ['Accept' => 'application/json']
        );

        $justify->assertOk()->assertJsonPath('data.status', 'pending');
        $justificationId = $justify->json('data.id');

        $this->postJson("/api/v1/attendance/justifications/{$justificationId}/approve")
            ->assertOk()
            ->assertJsonPath('data.status', 'approved');

        $this->assertDatabaseHas('attendance_justifications', [
            'id' => $justificationId,
            'status' => 'approved',
            'reviewed_by' => $admin->id,
        ]);
    }

    private function buildAttendanceContext(): array
    {
        $adminRole = Role::findOrCreate('Admin', 'web');
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($adminRole);

        $pole = Pole::create([
            'code' => 'POL-ATD-' . uniqid(),
            'name' => 'Pole Test Attendance ' . uniqid(),
        ]);

        $filiere = Filiere::create([
            'pole_id' => $pole->id,
            'code' => 'FIL-ATD-' . uniqid(),
            'name' => 'Filiere Test Attendance',
        ]);

        $year = AcademicYear::create([
            'label' => '2025/2026-' . uniqid(),
            'start_date' => '2025-09-01',
            'end_date' => '2026-06-30',
            'is_active' => true,
        ]);

        $group = Group::create([
            'filiere_id' => $filiere->id,
            'academic_year_id' => $year->id,
            'code' => 'G-ATD-' . uniqid(),
            'name' => 'Groupe Attendance',
        ]);

        $module = Module::create([
            'code' => 'M-ATD-' . uniqid(),
            'name' => 'Module Attendance',
        ]);

        $room = Room::create([
            'code' => 'R-ATD-' . uniqid(),
            'name' => 'Salle Attendance',
        ]);

        $trainerUser = User::factory()->create(['status' => 'active']);
        $trainer = Trainer::create([
            'user_id' => $trainerUser->id,
            'employee_code' => 'EMP-ATD-' . uniqid(),
        ]);

        $session = ScheduleSession::create([
            'group_id' => $group->id,
            'module_id' => $module->id,
            'trainer_id' => $trainer->id,
            'room_id' => $room->id,
            'starts_at' => now()->addDay(),
            'ends_at' => now()->addDay()->addHours(2),
            'session_type' => 'course',
            'status' => 'planned',
            'created_by' => $admin->id,
        ]);

        $studentUser = User::factory()->create(['status' => 'active']);
        $student = Student::create([
            'user_id' => $studentUser->id,
            'matricule' => 'STD-ATD-' . uniqid(),
        ]);

        return [$admin, $session, $student];
    }
}
EOF

cat > tests/Feature/GradesWorkflowTest.php <<'EOF'
<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Assessment;
use App\Models\Filiere;
use App\Models\Grade;
use App\Models\Group;
use App\Models\Module;
use App\Models\Pole;
use App\Models\Semester;
use App\Models\Student;
use App\Models\User;
use App\Services\GradesService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class GradesWorkflowTest extends TestCase
{
    use DatabaseTransactions;

    public function test_bulk_validate_and_publish_grades_workflow(): void
    {
        [$admin, $assessment, $student] = $this->buildGradesContext();
        Sanctum::actingAs($admin);

        $bulk = $this->postJson('/api/v1/grades/bulk', [
            'assessment_id' => $assessment->id,
            'grades' => [
                [
                    'student_id' => $student->id,
                    'score' => 14.5,
                ],
            ],
        ]);

        $bulk->assertCreated();
        $gradeId = $bulk->json('data.0.id');

        $this->assertDatabaseHas('grades', [
            'id' => $gradeId,
            'assessment_id' => $assessment->id,
            'student_id' => $student->id,
            'status' => 'draft',
        ]);

        $this->postJson("/api/v1/grades/{$gradeId}/validate")
            ->assertOk()
            ->assertJsonPath('data.status', 'validated');

        $this->postJson("/api/v1/grades/{$gradeId}/publish")
            ->assertOk()
            ->assertJsonPath('data.status', 'published');

        $this->assertDatabaseHas('grades', [
            'id' => $gradeId,
            'status' => 'published',
            'validated_by' => $admin->id,
        ]);
    }

    public function test_locked_grade_cannot_be_updated_in_service(): void
    {
        [$admin, $assessment, $student] = $this->buildGradesContext();

        $grade = Grade::create([
            'assessment_id' => $assessment->id,
            'student_id' => $student->id,
            'score' => 10,
            'status' => 'locked',
            'locked_at' => now(),
        ]);

        $service = app(GradesService::class);

        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Grade locked');

        $service->updateGrade($grade, ['score' => 12]);
    }

    private function buildGradesContext(): array
    {
        $adminRole = Role::findOrCreate('Admin', 'web');
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($adminRole);

        $pole = Pole::create([
            'code' => 'POL-GRD-' . uniqid(),
            'name' => 'Pole Grades ' . uniqid(),
        ]);

        $filiere = Filiere::create([
            'pole_id' => $pole->id,
            'code' => 'FIL-GRD-' . uniqid(),
            'name' => 'Filiere Grades',
        ]);

        $year = AcademicYear::create([
            'label' => '2025/2026-GRD-' . uniqid(),
            'start_date' => '2025-09-01',
            'end_date' => '2026-06-30',
            'is_active' => true,
        ]);

        $semester = Semester::create([
            'academic_year_id' => $year->id,
            'number' => 1,
            'start_date' => '2025-09-01',
            'end_date' => '2026-01-31',
        ]);

        $group = Group::create([
            'filiere_id' => $filiere->id,
            'academic_year_id' => $year->id,
            'code' => 'G-GRD-' . uniqid(),
            'name' => 'Groupe Grades',
        ]);

        $module = Module::create([
            'code' => 'M-GRD-' . uniqid(),
            'name' => 'Module Grades',
        ]);

        $assessment = Assessment::create([
            'module_id' => $module->id,
            'group_id' => $group->id,
            'semester_id' => $semester->id,
            'title' => 'Evaluation continue',
            'type' => 'test',
            'coefficient' => 1,
            'max_score' => 20,
            'status' => 'draft',
            'created_by' => $admin->id,
        ]);

        $studentUser = User::factory()->create(['status' => 'active']);
        $student = Student::create([
            'user_id' => $studentUser->id,
            'matricule' => 'STD-GRD-' . uniqid(),
        ]);

        return [$admin, $assessment, $student];
    }
}
EOF

cat > tests/Feature/DocumentsAccessTest.php <<'EOF'
<?php

namespace Tests\Feature;

use App\Models\Document;
use App\Models\User;
use App\Services\DocumentService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DocumentsAccessTest extends TestCase
{
    use DatabaseTransactions;

    public function test_document_service_uploads_file_and_creates_document(): void
    {
        Storage::fake();

        $user = User::factory()->create(['status' => 'active']);
        $file = UploadedFile::fake()->create('plan.pdf', 32, 'application/pdf');

        $request = Request::create('/api/v1/documents', 'POST', [
            'title' => 'Plan de cours',
            'description' => 'Semaine 1',
            'visibility' => 'all',
        ]);
        $request->files->set('file', $file);
        $this->app->instance('request', $request);

        $document = app(DocumentService::class)->store([
            'title' => 'Plan de cours',
            'description' => 'Semaine 1',
            'visibility' => 'all',
        ], $user);

        $this->assertSame('Plan de cours', $document->title);

        $this->assertDatabaseHas('documents', [
            'title' => 'Plan de cours',
            'uploaded_by' => $user->id,
        ]);

        $path = Document::where('title', 'Plan de cours')->value('storage_path');
        Storage::assertExists($path);
    }

    public function test_user_without_permission_cannot_list_documents(): void
    {
        $role = Role::findOrCreate('Stagiaire', 'web');
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/documents')->assertForbidden();
    }
}
EOF

cat > tests/Feature/AnnouncementsDashboardsTest.php <<'EOF'
<?php

namespace Tests\Feature;

use App\Models\Announcement;
use App\Models\Ticket;
use App\Models\User;
use App\Services\AnnouncementService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AnnouncementsDashboardsTest extends TestCase
{
    use DatabaseTransactions;

    public function test_admin_can_create_publish_and_list_targeted_announcements(): void
    {
        $admin = $this->adminUser();
        Sanctum::actingAs($admin);

        $service = app(AnnouncementService::class);
        $announcement = $service->store([
            'title' => 'Reunion pedagogique',
            'body' => 'Reunion lundi 9h.',
        ], $admin);
        $service->publish($announcement, $admin);

        $id = $announcement->id;

        $this->getJson('/api/v1/announcements/targeted')
            ->assertOk()
            ->assertJsonPath('data.0.id', $id);
    }

    public function test_user_without_permission_cannot_list_announcements(): void
    {
        $role = Role::findOrCreate('Stagiaire', 'web');
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);

        Sanctum::actingAs($user);

        $this->getJson('/api/v1/announcements')->assertForbidden();
    }

    public function test_admin_dashboard_returns_expected_counts(): void
    {
        $admin = $this->adminUser();
        Sanctum::actingAs($admin);

        Ticket::create([
            'code' => 'TCK-DASH01',
            'subject' => 'Test dashboard',
            'description' => 'Ticket ouvert pour test.',
            'created_by' => $admin->id,
            'status' => 'open',
            'priority' => 'low',
            'sla_due_at' => now()->addDays(5),
        ]);

        $this->getJson('/api/v1/dashboards/admin')
            ->assertOk()
            ->assertJsonPath('data.tickets_open', 1)
            ->assertJsonPath('data.users', User::count());

        $this->getJson('/api/v1/dashboards/direction')
            ->assertOk()
            ->assertJsonPath('data.tickets_open', 1);
    }

    private function adminUser(): User
    {
        $user = User::factory()->create(['status' => 'active']);
        $role = Role::findOrCreate('Admin', 'web');
        $user->assignRole($role);
        $user->givePermissionTo(Permission::findOrCreate('announcements.create', 'web'));
        return $user;
    }
}
EOF

cat > tests/Feature/MonitoringAndExportsTest.php <<'EOF'
<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Assessment;
use App\Models\AttendanceRecord;
use App\Models\Filiere;
use App\Models\Grade;
use App\Models\Group;
use App\Models\Module;
use App\Models\Pole;
use App\Models\Room;
use App\Models\ScheduleSession;
use App\Models\Student;
use App\Models\Ticket;
use App\Models\Trainer;
use App\Models\User;
use App\Services\GradesService;
use App\Services\TicketService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class MonitoringAndExportsTest extends TestCase
{
    use DatabaseTransactions;

    public function test_grades_service_generates_pv_file_and_record(): void
    {
        [$admin, $module, $group, $semester, $student] = $this->buildAcademicContext();

        $assessment = Assessment::create([
            'module_id' => $module->id,
            'group_id' => $group->id,
            'semester_id' => $semester->id,
            'title' => 'Controle final',
            'type' => 'exam',
            'coefficient' => 1,
            'max_score' => 20,
            'status' => 'published',
            'created_by' => $admin->id,
        ]);

        Grade::create([
            'assessment_id' => $assessment->id,
            'student_id' => $student->id,
            'score' => 15.25,
            'status' => 'published',
        ]);

        $pv = app(GradesService::class)->generatePV([
            'module_id' => $module->id,
            'group_id' => $group->id,
            'semester_id' => $semester->id,
        ], $admin);

        $this->assertNotNull($pv->id);
        $this->assertNotEmpty($pv->file_path);
        Storage::assertExists($pv->file_path);
    }

    public function test_alerts_scan_creates_absence_and_low_grade_alerts(): void
    {
        [$admin, $module, $group, $semester, $student, $session] = $this->buildAcademicContext(true);

        AttendanceRecord::create([
            'session_id' => $session->id,
            'student_id' => $student->id,
            'attendance_status' => 'absent',
            'minutes_late' => 0,
            'workflow_status' => 'submitted',
            'recorded_by' => $admin->id,
            'recorded_at' => now(),
        ]);

        $assessment = Assessment::create([
            'module_id' => $module->id,
            'group_id' => $group->id,
            'semester_id' => $semester->id,
            'title' => 'Quiz',
            'type' => 'test',
            'coefficient' => 1,
            'max_score' => 20,
            'status' => 'published',
            'created_by' => $admin->id,
        ]);

        Grade::create([
            'assessment_id' => $assessment->id,
            'student_id' => $student->id,
            'score' => 8.5,
            'status' => 'published',
        ]);

        $exitCode = Artisan::call('alerts:scan');
        $this->assertSame(0, $exitCode);
        $this->assertDatabaseHas('alerts', ['alert_type' => 'absence_high', 'student_id' => $student->id]);
        $this->assertDatabaseHas('alerts', ['alert_type' => 'low_grade', 'student_id' => $student->id]);
    }

    public function test_ticket_service_writes_audit_log(): void
    {
        $admin = $this->adminUser();
        app(TicketService::class)->store([
            'subject' => 'Audit trace test',
            'description' => 'Verifier la creation du log d audit.',
            'priority' => 'medium',
            'category' => 'support',
        ], $admin);

        $this->assertDatabaseHas('audit_logs', [
            'action' => 'created',
            'auditable_type' => Ticket::class,
        ]);
    }

    private function adminUser(): User
    {
        $role = Role::findOrCreate('Admin', 'web');
        $role->syncPermissions([
            Permission::findOrCreate('tickets.create', 'web'),
            Permission::findOrCreate('audit.view', 'web'),
            Permission::findOrCreate('alerts.view', 'web'),
            Permission::findOrCreate('alerts.update', 'web'),
        ]);
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);
        return $user;
    }

    private function buildAcademicContext(bool $includeSession = false): array
    {
        $admin = $this->adminUser();

        $pole = Pole::create([
            'code' => 'POL-MON-' . uniqid(),
            'name' => 'Pole Monitoring ' . uniqid(),
        ]);

        $filiere = Filiere::create([
            'pole_id' => $pole->id,
            'code' => 'FIL-MON-' . uniqid(),
            'name' => 'Filiere Monitoring',
        ]);

        $year = AcademicYear::create([
            'label' => '2025/2026-MON-' . uniqid(),
            'start_date' => '2025-09-01',
            'end_date' => '2026-06-30',
            'is_active' => true,
        ]);

        $semester = \App\Models\Semester::create([
            'academic_year_id' => $year->id,
            'number' => 1,
            'start_date' => '2025-09-01',
            'end_date' => '2026-01-31',
        ]);

        $group = Group::create([
            'filiere_id' => $filiere->id,
            'academic_year_id' => $year->id,
            'code' => 'G-MON-' . uniqid(),
            'name' => 'Groupe Monitoring',
        ]);

        $module = Module::create([
            'code' => 'M-MON-' . uniqid(),
            'name' => 'Module Monitoring',
        ]);

        $studentUser = User::factory()->create(['status' => 'active']);
        $student = Student::create([
            'user_id' => $studentUser->id,
            'matricule' => 'STD-MON-' . uniqid(),
        ]);

        if (!$includeSession) {
            return [$admin, $module, $group, $semester, $student];
        }

        $room = Room::create([
            'code' => 'R-MON-' . uniqid(),
            'name' => 'Salle Monitoring',
        ]);

        $trainerUser = User::factory()->create(['status' => 'active']);
        $trainer = Trainer::create([
            'user_id' => $trainerUser->id,
            'employee_code' => 'EMP-MON-' . uniqid(),
        ]);

        $session = ScheduleSession::create([
            'group_id' => $group->id,
            'module_id' => $module->id,
            'trainer_id' => $trainer->id,
            'room_id' => $room->id,
            'starts_at' => now()->addDay(),
            'ends_at' => now()->addDay()->addHours(2),
            'session_type' => 'course',
            'status' => 'planned',
            'created_by' => $admin->id,
        ]);

        return [$admin, $module, $group, $semester, $student, $session];
    }
}
EOF

# Finalize after all files
$DOCKER_COMPOSE run --rm app php artisan migrate --seed

# Storage link (idempotent)
$DOCKER_COMPOSE run --rm app php artisan storage:link


# Write application files (chunk 7 - extra models)
python3 -W ignore::SyntaxWarning - <<'PY'
import os

files = {}

files["app/Models/StudentGroupAssignment.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class StudentGroupAssignment extends Model
{
    protected $fillable = ['student_id', 'group_id', 'start_date', 'end_date', 'status'];
}
"""

files["app/Models/User.php"] = """<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\SoftDeletes;
use Illuminate\\Foundation\\Auth\\User as Authenticatable;
use Laravel\\Sanctum\\HasApiTokens;
use Spatie\\Permission\\Traits\\HasRoles;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, HasRoles, SoftDeletes;

    protected $fillable = [
        'name', 'email', 'phone', 'password', 'status', 'last_login_at',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'last_login_at' => 'datetime',
    ];

    public function student()
    {
        return $this->hasOne(Student::class);
    }

    public function trainer()
    {
        return $this->hasOne(Trainer::class);
    }
}
"""

for path, content in files.items():
    d = os.path.dirname(path)
    if d:
        os.makedirs(d, exist_ok=True)
    with open(path, 'w', newline='\n') as f:
        f.write(content)
PY

# Ensure timezone
if grep -q '^APP_TIMEZONE=' .env; then
  sed -i "s/APP_TIMEZONE=.*/APP_TIMEZONE=Africa\/Casablanca/" .env
else
  echo "APP_TIMEZONE=Africa/Casablanca" >> .env
fi

# Write Makefile helpers
cat > Makefile <<'EOF'
SHELL := /bin/bash

DC ?= docker compose

.PHONY: up down build logs ps health test smoke backup-db restore-db migrate seed key reset

up:
	$(DC) up -d --build

down:
	$(DC) down

build:
	$(DC) build

logs:
	$(DC) logs -f --tail=120

ps:
	$(DC) ps

health:
	$(DC) ps
	$(DC) logs --tail=20 app
	$(DC) logs --tail=20 nginx

test:
	$(DC) exec -T app php artisan test

smoke:
	bash scripts/smoke_api.sh

backup-db:
	bash scripts/backup_postgres.sh

restore-db:
	@if [ -z "$(FILE)" ]; then echo "Usage: make restore-db FILE=backups/cmc_hub_YYYYMMDD_HHMMSS.sql.gz"; exit 1; fi
	bash scripts/restore_postgres.sh "$(FILE)"

migrate:
	$(DC) exec -T app php artisan migrate --force

seed:
	$(DC) exec -T app php artisan db:seed --force

key:
	$(DC) exec -T app php artisan key:generate --force

reset:
	$(DC) down -v
	$(DC) up -d --build
	$(DC) exec -T app php artisan key:generate --force
	$(DC) exec -T app php artisan migrate --force
	$(DC) exec -T app php artisan db:seed --force
EOF

# Start stack and run smoke checks
$DOCKER_COMPOSE up -d --build
$DOCKER_COMPOSE exec -T app php artisan test
bash scripts/smoke_api.sh || true

echo "MyCMC setup complete."
echo "API URL: http://localhost:8090"
echo "Use: make ps | make test | make smoke | make backup-db"
