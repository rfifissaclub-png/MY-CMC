<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Group;
use App\Models\Student;
use App\Models\Trainer;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Symfony\Component\HttpFoundation\File\UploadedFile;

class ImportUsersService
{
    public function preview(UploadedFile $file, string $type): array
    {
        return $this->parse($file, $type);
    }

    public function import(UploadedFile $file, string $type, string $defaultPassword, int $actorId): array
    {
        $parsed = $this->parse($file, $type);

        if ($parsed['valid_count'] === 0) {
            return [
                'created' => 0,
                'skipped' => $parsed['invalid_count'],
                'errors' => $parsed['errors'],
                'rows' => $parsed['rows'],
            ];
        }

        $created = 0;
        $skipped = 0;

        DB::transaction(function () use ($parsed, $type, $defaultPassword, &$created, &$skipped) {
            foreach ($parsed['rows'] as $row) {
                if (!empty($row['errors'])) {
                    $skipped++;
                    continue;
                }

                if (User::where('email', $row['email'])->exists()) {
                    $skipped++;
                    continue;
                }

                $user = User::create([
                    'name' => $row['name'],
                    'email' => $row['email'],
                    'phone' => $row['phone'] ?: null,
                    'status' => $row['status'],
                    'password' => Hash::make($defaultPassword),
                    'must_reset_password' => true,
                ]);

                $roleName = $type === 'student' ? 'Stagiaire' : 'Formateur';
                Role::findOrCreate($roleName, 'web');
                $user->syncRoles([$roleName]);

                if ($type === 'student') {
                    $student = Student::create([
                        'user_id' => $user->id,
                        'matricule' => $row['matricule'],
                    ]);

                    if (!empty($row['group_id'])) {
                        DB::table('student_group_assignments')->insert([
                            'student_id' => $student->id,
                            'group_id' => $row['group_id'],
                            'start_date' => now()->toDateString(),
                            'status' => 'active',
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                    }
                } else {
                    Trainer::create([
                        'user_id' => $user->id,
                        'employee_code' => $row['employee_code'],
                        'specialty' => $row['specialty'] ?? null,
                        'hire_date' => $row['hire_date'] ?? null,
                    ]);
                }

                $created++;
            }
        });

        AuditLog::create([
            'user_id' => $actorId,
            'action' => 'users.import',
            'auditable_type' => User::class,
            'auditable_id' => $actorId,
            'before_data' => null,
            'after_data' => [
                'type' => $type,
                'created' => $created,
                'skipped' => $skipped,
            ],
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);

        return [
            'created' => $created,
            'skipped' => $skipped,
            'errors' => $parsed['errors'],
            'rows' => $parsed['rows'],
        ];
    }

    private function parse(UploadedFile $file, string $type): array
    {
        $rows = [];
        $errors = [];

        $handle = fopen($file->getRealPath(), 'r');
        if (!$handle) {
            return [
                'rows' => [],
                'errors' => [['row' => 0, 'message' => 'Cannot open file']],
                'valid_count' => 0,
                'invalid_count' => 1,
            ];
        }

        $header = fgetcsv($handle);
        if (!$header) {
            return [
                'rows' => [],
                'errors' => [['row' => 0, 'message' => 'Missing header']],
                'valid_count' => 0,
                'invalid_count' => 1,
            ];
        }

        $normalized = array_map(function ($h) {
            return strtolower(trim((string) $h));
        }, $header);

        $required = ['name', 'email', 'status'];
        if ($type === 'student') {
            $required = array_merge($required, ['matricule', 'group_id']);
        } else {
            $required = array_merge($required, ['employee_code']);
        }

        foreach ($required as $col) {
            if (!in_array($col, $normalized, true)) {
                return [
                    'rows' => [],
                    'errors' => [['row' => 0, 'message' => "Missing column: {$col}"]],
                    'valid_count' => 0,
                    'invalid_count' => 1,
                ];
            }
        }

        $validCount = 0;
        $invalidCount = 0;
        $rowIndex = 1;

        while (($data = fgetcsv($handle)) !== false) {
            $rowIndex++;
            if (count($data) === 1 && trim((string) $data[0]) === '') {
                continue;
            }

            $item = array_combine($normalized, array_pad($data, count($normalized), null));
            $rowErrors = [];

            $name = trim((string) ($item['name'] ?? ''));
            $email = trim((string) ($item['email'] ?? ''));
            $status = trim((string) ($item['status'] ?? 'active'));
            $phone = trim((string) ($item['phone'] ?? ''));

            if ($name === '') {
                $rowErrors[] = 'Name is required';
            }

            if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $rowErrors[] = 'Valid email is required';
            }

            if (!in_array($status, ['active', 'inactive'], true)) {
                $rowErrors[] = 'Status must be active or inactive';
            }

            $groupId = null;
            if ($type === 'student') {
                $matricule = trim((string) ($item['matricule'] ?? ''));
                if ($matricule === '') {
                    $rowErrors[] = 'Matricule is required';
                } elseif (Student::where('matricule', $matricule)->exists()) {
                    $rowErrors[] = 'Matricule already exists';
                }

                $rawGroupId = trim((string) ($item['group_id'] ?? ''));
                if ($rawGroupId === '' || !is_numeric($rawGroupId)) {
                    $rowErrors[] = 'Group ID is required';
                } else {
                    $groupId = (int) $rawGroupId;
                    if (!Group::where('id', $groupId)->exists()) {
                        $rowErrors[] = 'Group ID not found';
                    }
                }
            } else {
                $employeeCode = trim((string) ($item['employee_code'] ?? ''));
                if ($employeeCode === '') {
                    $rowErrors[] = 'Employee code is required';
                } elseif (Trainer::where('employee_code', $employeeCode)->exists()) {
                    $rowErrors[] = 'Employee code already exists';
                }
            }

            if ($email !== '' && User::where('email', $email)->exists()) {
                $rowErrors[] = 'Email already exists';
            }

            $row = [
                'row' => $rowIndex,
                'name' => $name,
                'email' => $email,
                'phone' => $phone ?: null,
                'status' => $status,
                'group_id' => $groupId,
                'errors' => $rowErrors,
            ];

            if ($type === 'student') {
                $row['matricule'] = trim((string) ($item['matricule'] ?? ''));
            } else {
                $row['employee_code'] = trim((string) ($item['employee_code'] ?? ''));
                $row['specialty'] = trim((string) ($item['specialty'] ?? ''));
                $row['hire_date'] = trim((string) ($item['hire_date'] ?? ''));
            }

            if (!empty($rowErrors)) {
                $invalidCount++;
                $errors[] = ['row' => $rowIndex, 'messages' => $rowErrors];
            } else {
                $validCount++;
            }

            $rows[] = $row;
        }

        fclose($handle);

        return [
            'rows' => $rows,
            'errors' => $errors,
            'valid_count' => $validCount,
            'invalid_count' => $invalidCount,
        ];
    }
}
