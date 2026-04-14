<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\CrudController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\AttendanceJustificationController;
use App\Http\Controllers\AssessmentController;
use App\Http\Controllers\GradeController;
use App\Http\Controllers\PVController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\AnnouncementController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\AttestationController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\AlertController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\TestContactController;
use App\Http\Controllers\AdminContactController;
use App\Http\Controllers\ReportsController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\AdminImportController;
use App\Http\Controllers\CampusResourceController;
use App\Http\Controllers\CampusReservationController;
use App\Http\Controllers\CampusIncidentController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\PublicNewsController;
use App\Http\Controllers\PublicContentController;
use App\Http\Controllers\PublicContentBlockController;
use App\Http\Controllers\LearningCourseController;
use App\Http\Controllers\LearningAssessmentController;
use App\Http\Controllers\LearningRecommendationController;
use App\Http\Controllers\LearningProfileController;
use App\Http\Controllers\LearningAssistantController;
use App\Http\Controllers\LearningPathController;
use App\Http\Controllers\SecurityController;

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
use App\Models\CampusResource;

Route::prefix('v1')->group(function () {
    Route::get('health', [HealthController::class, 'health']);
    Route::get('ready', [HealthController::class, 'ready']);

    // Public media (no auth)
    Route::get('public/media', [MediaController::class, 'publicIndex']);
    Route::get('public/media/albums', [MediaController::class, 'publicAlbums']);
    Route::get('public/media/{media}', [MediaController::class, 'publicShow'])->name('media.public.show');
    Route::get('public/media/{media}/optimized', [MediaController::class, 'publicOptimized'])->name('media.public.optimized');
    Route::get('public/news', [PublicNewsController::class, 'publicIndex']);
    Route::get('public/news/{news}', [PublicNewsController::class, 'publicShow']);
    Route::get('public/poles', [PublicContentController::class, 'poles']);
    Route::get('public/poles/{identifier}', [PublicContentController::class, 'poleShow']);
    Route::get('public/content', [PublicContentBlockController::class, 'publicIndex']);
    Route::post('public/contact', [TestContactController::class, 'store']);
    Route::get('public/test', function() { return 'test route works'; });
    Route::post('public/contact-test', function() { return 'contact test works'; });

    Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:auth-login');
    Route::post('auth/register', [AuthController::class, 'register'])->middleware('throttle:auth-register');
    Route::post('auth/mobile/login', [AuthController::class, 'mobileLogin'])->middleware('throttle:auth-login');
    Route::post('auth/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:auth-forgot-password');
    Route::post('auth/reset-password', [AuthController::class, 'resetPasswordWithToken'])->middleware('throttle:auth-login');

    Route::middleware(['auth:sanctum'])->group(function () {
        Route::post('auth/logout', [AuthController::class, 'logout']);
        Route::post('auth/mobile/logout', [AuthController::class, 'mobileLogout']);
        Route::post('auth/logout-all', [AuthController::class, 'logoutAll']);
        Route::post('auth/rotate-token', [AuthController::class, 'rotateToken']);
        Route::post('auth/change-password', [AuthController::class, 'changePassword']);
        Route::get('auth/me', [AuthController::class, 'me']);
        Route::get('me', [AuthController::class, 'me']);

        Route::apiResource('users', UserController::class);
        Route::post('users/{user}/roles', [UserController::class, 'assignRoles']);
        Route::post('users/{user}/deactivate', [UserController::class, 'deactivate']);
        Route::post('users/{user}/reactivate', [UserController::class, 'reactivate']);
        Route::post('users/{user}/reset-password', [UserController::class, 'resetPassword']);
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
        Route::get('grades', [GradeController::class, 'index']);
        Route::patch('grades/{grade}', [GradeController::class, 'update']);
        Route::post('grades/{grade}/validate', [GradeController::class, 'validateGrade']);
        Route::post('grades/{grade}/publish', [GradeController::class, 'publishGrade']);
        Route::get('pvs', [PVController::class, 'index']);
        Route::post('pvs/generate', [PVController::class, 'generate']);
        Route::get('pvs/{pv}/signed-url', [PVController::class, 'signedUrl']);
        Route::get('pvs/{pv}/download', [PVController::class, 'download'])
            ->middleware('signed')
            ->name('pvs.download');

        Route::apiResource('documents', DocumentController::class);
        Route::get('documents/{document}/signed-url', [DocumentController::class, 'signedUrl']);
        Route::get('documents/{document}/download', [DocumentController::class, 'download'])
            ->middleware('signed')
            ->name('documents.download');

        Route::get('announcements/targeted', [AnnouncementController::class, 'targeted']);
        Route::post('announcements/{announcement}/read', [AnnouncementController::class, 'read']);
        Route::get('announcements/{announcement}/stats', [AnnouncementController::class, 'stats']);
        Route::apiResource('announcements', AnnouncementController::class);
        Route::post('announcements/{announcement}/publish', [AnnouncementController::class, 'publish']);

        Route::middleware('feature:tickets')->group(function () {
            Route::apiResource('tickets', TicketController::class);
            Route::post('tickets/{ticket}/assign', [TicketController::class, 'assign']);
            Route::post('tickets/{ticket}/messages', [TicketController::class, 'message']);
            Route::post('tickets/{ticket}/status', [TicketController::class, 'status']);
        });

        Route::middleware('feature:attestations')->group(function () {
            Route::get('tickets/{ticket}/attestation', [AttestationController::class, 'showByTicket']);
            Route::post('tickets/{ticket}/attestation/generate', [AttestationController::class, 'generate']);
            Route::post('tickets/{ticket}/attestation/upload', [AttestationController::class, 'upload']);
            Route::post('tickets/{ticket}/attestation/issue', [AttestationController::class, 'issue']);
            Route::get('attestations/{attestation}/signed-url', [AttestationController::class, 'signedUrl']);
            Route::get('attestations/{attestation}/download', [AttestationController::class, 'download'])
                ->middleware('signed')
                ->name('attestations.download');
        });

        Route::get('dashboards/admin', [DashboardController::class, 'admin']);
        Route::get('dashboards/direction', [DashboardController::class, 'direction']);
        Route::get('dashboards/chef-pole', [DashboardController::class, 'chefPole']);
        Route::get('dashboards/formateur', [DashboardController::class, 'formateur']);
        Route::get('dashboards/stagiaire', [DashboardController::class, 'stagiaire']);

        Route::get('audit-logs', [AuditLogController::class, 'index']);
        Route::get('alerts', [AlertController::class, 'index']);
        Route::post('alerts/{alert}/ack', [AlertController::class, 'ack']);
        Route::post('alerts/{alert}/resolve', [AlertController::class, 'resolve']);

        Route::get('settings/permissions-matrix', [SettingsController::class, 'permissionsMatrix']);
        Route::middleware('feature:analytics')->group(function () {
            Route::get('reports/dashboard/{type}', [ReportsController::class, 'dashboard']);
            Route::post('reports/export', [ReportsController::class, 'export']);
            Route::post('reports/export-filiere', [ReportsController::class, 'exportFiliere']);
            Route::get('reports/download/{filename}', [ReportsController::class, 'download'])
                ->middleware('signed')
                ->name('reports.download');
        });

        Route::middleware('feature:learning')->prefix('learning')->group(function () {
            Route::get('courses', [LearningCourseController::class, 'index']);
            Route::post('courses', [LearningCourseController::class, 'store']);
            Route::get('courses/{course}', [LearningCourseController::class, 'show']);
            Route::patch('courses/{course}', [LearningCourseController::class, 'update']);
            Route::delete('courses/{course}', [LearningCourseController::class, 'destroy']);
            Route::get('search', [LearningCourseController::class, 'search']);

            Route::get('paths', [LearningPathController::class, 'index']);
            Route::post('paths', [LearningPathController::class, 'store']);
            Route::get('paths/{path}', [LearningPathController::class, 'show']);
            Route::patch('paths/{path}', [LearningPathController::class, 'update']);
            Route::delete('paths/{path}', [LearningPathController::class, 'destroy']);

            Route::get('assessments', [LearningAssessmentController::class, 'index']);
            Route::post('assessments', [LearningAssessmentController::class, 'store']);
            Route::get('assessments/{assessment}', [LearningAssessmentController::class, 'show']);
            Route::patch('assessments/{assessment}', [LearningAssessmentController::class, 'update']);
            Route::delete('assessments/{assessment}', [LearningAssessmentController::class, 'destroy']);
            Route::post('assessments/{assessment}/submit', [LearningAssessmentController::class, 'submit']);

            Route::get('recommendations', [LearningRecommendationController::class, 'index']);
            Route::get('profile', [LearningProfileController::class, 'show']);
            Route::patch('profile/goal', [LearningProfileController::class, 'updateGoal']);
            Route::post('progress', [LearningProfileController::class, 'updateProgress']);
            Route::post('assistant', [LearningAssistantController::class, 'ask']);
        });

        Route::get('admin/contact-messages', [AdminContactController::class, 'index']);

        // Security monitoring (admin only)
        Route::get('security/report', [SecurityController::class, 'report']);
        Route::post('security/check-injection', [SecurityController::class, 'checkInjection']);
        Route::post('security/validate-file', [SecurityController::class, 'validateFile']);

        // Media library (admin)
        Route::get('media/albums', [MediaController::class, 'albums']);
        Route::apiResource('media', MediaController::class);
        Route::apiResource('news', PublicNewsController::class)->parameters(['news' => 'news']);
        Route::apiResource('content-blocks', PublicContentBlockController::class)->parameters(['content-blocks' => 'content']);

        // Campus services
        Route::apiResource('campus/resources', CampusResourceController::class)->parameters(['resources' => 'resource']);
        Route::apiResource('campus/reservations', CampusReservationController::class)->parameters(['reservations' => 'reservation']);
        Route::post('campus/reservations/{reservation}/approve', [CampusReservationController::class, 'approve']);
        Route::post('campus/reservations/{reservation}/reject', [CampusReservationController::class, 'reject']);
        Route::post('campus/reservations/{reservation}/cancel', [CampusReservationController::class, 'cancel']);

        Route::apiResource('campus/incidents', CampusIncidentController::class)->parameters(['incidents' => 'incident']);
        Route::post('campus/incidents/{incident}/status', [CampusIncidentController::class, 'status']);
        Route::post('campus/incidents/{incident}/assign', [CampusIncidentController::class, 'assign']);
        Route::post('campus/incidents/{incident}/attachments', [CampusIncidentController::class, 'upload']);
        Route::get('campus/incidents/attachments/{attachment}/signed-url', [CampusIncidentController::class, 'signedUrl']);
        Route::get('campus/incidents/attachments/{attachment}/download', [CampusIncidentController::class, 'download'])
            ->middleware('signed')
            ->name('campus.incidents.attachments.download');
    });
});

// Public routes outside auth
Route::get('contact-messages', function (Request $request) {
    // For now, return empty data since this is for admin listing
    return response()->json([
        'status' => 'success',
        'message' => 'OK',
        'data' => [
            'data' => [],
            'current_page' => 1,
            'total' => 0
        ]
    ]);
});
