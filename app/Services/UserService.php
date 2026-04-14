<?php

namespace App\Services;

use App\Models\Student;
use App\Models\Trainer;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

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
            $this->syncProfiles($user, $data);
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
            $profileData = [
                'student' => $data['student'] ?? null,
                'trainer' => $data['trainer'] ?? null,
                'group_id' => $data['group_id'] ?? null,
            ];
            $roles = $data['roles'] ?? null;
            unset($data['roles'], $data['student'], $data['trainer'], $data['group_id']);
            $user->update($data);
            if ($roles !== null) {
                $user->syncRoles($roles);
            }
            $this->syncProfiles($user, array_filter($profileData, fn ($value) => $value !== null));
            return $user;
        });
    }

    private function syncProfiles(User $user, array $data): void
    {
        if (!empty($data['student']) || !empty($data['group_id'])) {
            $studentPayload = $data['student'] ?? [];
            $studentPayload['user_id'] = $user->id;
            $student = Student::updateOrCreate(['user_id' => $user->id], $studentPayload);

            if (!empty($data['group_id'])) {
                DB::table('student_group_assignments')
                    ->where('student_id', $student->id)
                    ->where('status', 'active')
                    ->update(['status' => 'inactive', 'end_date' => now()->toDateString()]);

                DB::table('student_group_assignments')->insert([
                    'student_id' => $student->id,
                    'group_id' => (int) $data['group_id'],
                    'start_date' => now()->toDateString(),
                    'status' => 'active',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        if (!empty($data['trainer'])) {
            $trainerPayload = $data['trainer'];
            $trainerPayload['user_id'] = $user->id;
            Trainer::updateOrCreate(['user_id' => $user->id], $trainerPayload);
        }
    }
}
