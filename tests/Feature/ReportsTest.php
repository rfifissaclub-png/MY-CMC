<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Pole;
use App\Models\Filiere;
use App\Models\AcademicYear;
use App\Models\Semester;
use App\Models\Group;
use App\Models\Module;
use App\Models\Trainer;
use App\Models\Student;
use App\Models\ScheduleSession;
use App\Models\AttendanceRecord;
use App\Models\Assessment;
use App\Models\Grade;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ReportsTest extends TestCase
{

    public function test_reports_dashboard_returns_metrics(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/v1/reports/dashboard/global')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.type', 'global');
    }

    public function test_reports_export_returns_signed_url(): void
    {
        Storage::fake('local');
        Sanctum::actingAs(User::factory()->create());

        $response = $this->postJson('/api/v1/reports/export', [
            'format' => 'pdf',
            'report_type' => 'global',
        ])->assertOk();

        $url = $response->json('data.url');
        $this->assertNotEmpty($url);
    }

    public function test_reports_dashboard_supports_group_scope(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $pole = Pole::create(['code' => 'P01', 'name' => 'Pole A']);
        $filiere = Filiere::create(['pole_id' => $pole->id, 'code' => 'F01', 'name' => 'Filiere A']);
        $year = AcademicYear::create(['label' => '2025-2026', 'start_date' => now()->subMonth(), 'end_date' => now()->addMonths(9)]);
        $semester = Semester::create(['academic_year_id' => $year->id, 'number' => 1, 'start_date' => now()->subMonth(), 'end_date' => now()->addMonths(4)]);
        $group = Group::create(['filiere_id' => $filiere->id, 'academic_year_id' => $year->id, 'code' => 'G1', 'name' => 'Group 1']);
        $module = Module::create(['code' => 'M1', 'name' => 'Module 1']);
        $trainerUser = User::factory()->create();
        $trainer = Trainer::create(['user_id' => $trainerUser->id, 'employee_code' => 'T001']);

        $studentUser = User::factory()->create();
        $student = Student::create(['user_id' => $studentUser->id, 'matricule' => 'S001']);

        DB::table('student_group_assignments')->insert([
            'student_id' => $student->id,
            'group_id' => $group->id,
            'status' => 'active',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $session = ScheduleSession::create([
            'group_id' => $group->id,
            'module_id' => $module->id,
            'trainer_id' => $trainer->id,
            'room_id' => null,
            'starts_at' => now()->subDays(2),
            'ends_at' => now()->subDays(2)->addHour(),
            'session_type' => 'course',
            'status' => 'done',
            'created_by' => $trainerUser->id,
        ]);

        AttendanceRecord::create([
            'session_id' => $session->id,
            'student_id' => $student->id,
            'attendance_status' => 'present',
            'recorded_at' => now()->subDays(2),
        ]);

        $assessment = Assessment::create([
            'module_id' => $module->id,
            'group_id' => $group->id,
            'semester_id' => $semester->id,
            'title' => 'Test',
            'type' => 'exam',
            'status' => 'validated',
        ]);

        Grade::create([
            'assessment_id' => $assessment->id,
            'student_id' => $student->id,
            'score' => 14,
            'status' => 'validated',
        ]);

        $this->getJson("/api/v1/reports/dashboard/groupe?scope_id={$group->id}")
            ->assertOk()
            ->assertJsonPath('data.type', 'groupe')
            ->assertJsonPath('data.total_students', 1);
    }

    public function test_reports_dashboard_supports_pole_and_year_scope(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $pole = Pole::create(['code' => 'P02', 'name' => 'Pole B']);
        $filiere = Filiere::create(['pole_id' => $pole->id, 'code' => 'F02', 'name' => 'Filiere B']);
        $year = AcademicYear::create(['label' => '2024-2025', 'start_date' => now()->subYear(), 'end_date' => now()]);
        $group = Group::create(['filiere_id' => $filiere->id, 'academic_year_id' => $year->id, 'code' => 'G2', 'name' => 'Group 2']);

        $studentUser = User::factory()->create();
        $student = Student::create(['user_id' => $studentUser->id, 'matricule' => 'S002']);

        DB::table('student_group_assignments')->insert([
            'student_id' => $student->id,
            'group_id' => $group->id,
            'status' => 'active',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->getJson("/api/v1/reports/dashboard/pole?scope_id={$pole->id}")
            ->assertOk()
            ->assertJsonPath('data.type', 'pole')
            ->assertJsonPath('data.total_students', 1);

        $this->getJson("/api/v1/reports/dashboard/year?scope_id={$year->id}")
            ->assertOk()
            ->assertJsonPath('data.type', 'year')
            ->assertJsonPath('data.total_students', 1);
    }
}
