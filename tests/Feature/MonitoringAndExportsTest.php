<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Assessment;
use App\Models\AttendanceRecord;
use App\Models\Filiere;
use App\Models\Grade;
use App\Models\Group;
use App\Models\GradePV;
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
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class MonitoringAndExportsTest extends TestCase
{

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
        $this->assertStringStartsWith('CMC-PV-', $pv->pv_number);
        Storage::assertExists($pv->file_path);
    }

    public function test_pv_download_requires_signed_url(): void
    {
        [$admin, $module, $group, $semester, $student] = $this->buildAcademicContext();
        Sanctum::actingAs($admin);

        $pv = GradePV::create([
            'module_id' => $module->id,
            'group_id' => $group->id,
            'semester_id' => $semester->id,
            'pv_number' => 'CMC-PV-2026-999999',
            'file_path' => 'pvs/private/fake.pdf',
            'status' => 'generated',
            'signature_label' => 'Test',
            'generated_by' => $admin->id,
            'generated_at' => now(),
        ]);

        Storage::disk('local')->put($pv->file_path, 'fake-pdf-content');

        $this->getJson("/api/v1/pvs/{$pv->id}/download")->assertForbidden();

        $signedUrl = URL::temporarySignedRoute(
            'pvs.download',
            now()->addMinutes(10),
            ['pv' => $pv->id]
        );

        $this->get($signedUrl)->assertOk();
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

    public function test_ticket_sla_scan_creates_alert_for_overdue_ticket(): void
    {
        $admin = $this->adminUser();
        $ticket = Ticket::create([
            'code' => 'TCK-SLA-ALERT',
            'subject' => 'SLA expired ticket',
            'description' => 'Needs intervention',
            'created_by' => $admin->id,
            'status' => 'open',
            'priority' => 'high',
            'category' => 'incident',
            'sla_due_at' => now()->subHour(),
        ]);

        $exitCode = Artisan::call('tickets:sla-scan');
        $this->assertSame(0, $exitCode);

        $this->assertDatabaseHas('alerts', [
            'alert_type' => 'ticket_sla_breach',
            'status' => 'open',
        ]);
    }

    public function test_scheduler_registers_alert_and_sla_scan_commands(): void
    {
        $exitCode = Artisan::call('schedule:list');
        $this->assertSame(0, $exitCode);

        $output = Artisan::output();
        $this->assertStringContainsString('alerts:scan', $output);
        $this->assertStringContainsString('tickets:sla-scan', $output);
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
