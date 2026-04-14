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
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class GradesWorkflowTest extends TestCase
{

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
