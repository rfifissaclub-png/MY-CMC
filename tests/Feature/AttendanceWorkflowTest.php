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
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AttendanceWorkflowTest extends TestCase
{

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
