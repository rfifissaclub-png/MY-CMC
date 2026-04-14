<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use App\Models\UserProgress;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class LearningProfileTest extends TestCase
{
    public function test_profile_returns_progress_summary(): void
    {
        $permission = Permission::findOrCreate('learning.profile.view', 'web');
        $role = Role::findOrCreate('Stagiaire', 'web');
        $role->givePermissionTo($permission);

        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);

        $course = Course::create([
            'title' => 'Course Demo',
            'type' => 'video',
            'level' => 'beginner',
            'language' => 'fr',
            'is_active' => true,
            'is_published' => true,
        ]);

        UserProgress::create([
            'user_id' => $user->id,
            'course_id' => $course->id,
            'progress_percent' => 40,
            'status' => 'in_progress',
            'last_accessed_at' => now(),
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/v1/learning/profile')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.summary.in_progress_courses', 1);
    }
}
