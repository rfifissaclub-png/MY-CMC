<?php

namespace Tests\Feature;

use App\Models\Group;
use App\Models\AcademicYear;
use App\Models\Filiere;
use App\Models\Pole;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ImportUsersTest extends TestCase
{

    private function adminWithImportPermission(): User
    {
        Permission::firstOrCreate(['name' => 'users.import', 'guard_name' => 'web']);
        $role = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'web']);
        $role->syncPermissions(['users.import']);

        $admin = User::factory()->create([
            'status' => 'active',
            'password' => Hash::make('Str0ng#Pass123'),
        ]);
        $admin->assignRole($role);
        return $admin;
    }

    public function test_import_preview_for_students(): void
    {
        $admin = $this->adminWithImportPermission();
        $token = $admin->createToken('api')->plainTextToken;

        $group = $this->makeGroup();

        $csv = "name,email,phone,status,matricule,group_id\n".
            "Alice,alice@cmc.local,0600000000,active,STG-100,{$group->id}\n";

        $path = tempnam(sys_get_temp_dir(), 'csv');
        file_put_contents($path, $csv);

        $file = new UploadedFile($path, 'students.csv', 'text/csv', null, true);

        $response = $this->post('/api/v1/admin/import/users', [
            'file' => $file,
            'type' => 'student',
            'mode' => 'dry-run',
        ], [
            'Authorization' => 'Bearer '.$token,
        ]);

        $response->assertOk()->assertJsonPath('data.summary.valid', 1);
    }

    public function test_import_confirm_creates_user(): void
    {
        $admin = $this->adminWithImportPermission();
        $token = $admin->createToken('api')->plainTextToken;

        $group = $this->makeGroup();
        $csv = "name,email,phone,status,matricule,group_id\n".
            "Bob,bob@cmc.local,0600000001,active,STG-200,{$group->id}\n";

        $path = tempnam(sys_get_temp_dir(), 'csv');
        file_put_contents($path, $csv);
        $file = new UploadedFile($path, 'students.csv', 'text/csv', null, true);

        $this->post('/api/v1/admin/import/users', [
            'file' => $file,
            'type' => 'student',
            'mode' => 'confirm',
        ], [
            'Authorization' => 'Bearer '.$token,
        ])->assertOk()->assertJsonPath('data.created', 1);

        $this->assertDatabaseHas('users', ['email' => 'bob@cmc.local']);
    }

    private function makeGroup(): Group
    {
        $pole = Pole::create(['code' => 'IT', 'name' => 'IT']);
        $filiere = Filiere::create(['pole_id' => $pole->id, 'code' => 'DEV', 'name' => 'Dev']);
        $year = AcademicYear::create([
            'label' => '2025-2026',
            'start_date' => now()->startOfYear()->toDateString(),
            'end_date' => now()->endOfYear()->toDateString(),
            'is_active' => true,
        ]);
        return Group::create([
            'filiere_id' => $filiere->id,
            'academic_year_id' => $year->id,
            'code' => 'G1',
            'name' => 'Group 1',
        ]);
    }
}
