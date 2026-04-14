<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Filiere;
use App\Models\Group;
use App\Models\Module;
use App\Models\ModuleOffer;
use App\Models\Pole;
use App\Models\Semester;
use App\Models\TeachingAssignment;
use App\Models\Trainer;
use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class TeachingAssignmentsTest extends TestCase
{

    public function test_can_create_teaching_assignment_with_period(): void
    {
        [$admin, $moduleOffer, $group, $trainer] = $this->buildContext();
        Sanctum::actingAs($admin);

        $response = $this->postJson('/api/v1/teaching-assignments', [
            'module_offer_id' => $moduleOffer->id,
            'trainer_id' => $trainer->id,
            'group_id' => $group->id,
            'start_date' => '2026-01-10',
            'end_date' => '2026-06-10',
            'status' => 'active',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.trainer_id', $trainer->id);

        $this->assertStringStartsWith('2026-01-10', (string) $response->json('data.start_date'));
    }

    public function test_rejects_overlapping_trainer_assignment_period(): void
    {
        [$admin, $moduleOffer, $group, $trainer] = $this->buildContext();
        Sanctum::actingAs($admin);

        TeachingAssignment::create([
            'module_offer_id' => $moduleOffer->id,
            'trainer_id' => $trainer->id,
            'group_id' => $group->id,
            'start_date' => '2026-01-01',
            'end_date' => '2026-03-31',
            'status' => 'active',
        ]);

        $response = $this->postJson('/api/v1/teaching-assignments', [
            'module_offer_id' => $moduleOffer->id,
            'trainer_id' => $trainer->id,
            'group_id' => $group->id,
            'start_date' => '2026-03-15',
            'end_date' => '2026-06-10',
            'status' => 'active',
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('errors.trainer_id.0', 'Trainer already has an active assignment in this period.');
    }

    private function buildContext(): array
    {
        $adminRole = Role::findOrCreate('Admin', 'web');
        $adminRole->syncPermissions([
            Permission::findOrCreate('teaching-assignments.create', 'web'),
            Permission::findOrCreate('teaching-assignments.update', 'web'),
            Permission::findOrCreate('teaching-assignments.view', 'web'),
            Permission::findOrCreate('teaching-assignments.delete', 'web'),
        ]);
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($adminRole);

        $pole = Pole::create([
            'code' => 'POL-TA-' . uniqid(),
            'name' => 'Pole TA ' . uniqid(),
        ]);

        $filiere = Filiere::create([
            'pole_id' => $pole->id,
            'code' => 'FIL-TA-' . uniqid(),
            'name' => 'Filiere TA',
        ]);

        $year = AcademicYear::create([
            'label' => '2026/2027-TA-' . uniqid(),
            'start_date' => '2026-09-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $semester = Semester::create([
            'academic_year_id' => $year->id,
            'number' => 1,
            'start_date' => '2026-09-01',
            'end_date' => '2027-01-31',
        ]);

        $group = Group::create([
            'filiere_id' => $filiere->id,
            'academic_year_id' => $year->id,
            'code' => 'G-TA-' . uniqid(),
            'name' => 'Group TA',
        ]);

        $module = Module::create([
            'code' => 'M-TA-' . uniqid(),
            'name' => 'Module TA',
        ]);

        $moduleOffer = ModuleOffer::create([
            'module_id' => $module->id,
            'filiere_id' => $filiere->id,
            'semester_id' => $semester->id,
            'coefficient' => 1,
            'is_active' => true,
        ]);

        $trainerUser = User::factory()->create(['status' => 'active']);
        $trainer = Trainer::create([
            'user_id' => $trainerUser->id,
            'employee_code' => 'EMP-TA-' . uniqid(),
        ]);

        return [$admin, $moduleOffer, $group, $trainer];
    }
}
