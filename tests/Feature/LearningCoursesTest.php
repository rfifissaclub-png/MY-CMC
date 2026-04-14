<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class LearningCoursesTest extends TestCase
{
    public function test_admin_can_create_and_search_courses(): void
    {
        $role = Role::findOrCreate('Admin', 'web');
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($role);

        Sanctum::actingAs($admin);

        $payload = [
            'title' => 'Laravel Fundamentals',
            'summary' => 'Base Laravel',
            'description' => 'Cours complet pour debuter.',
            'type' => 'video',
            'level' => 'beginner',
            'duration_minutes' => 120,
            'language' => 'fr',
            'is_active' => true,
            'is_published' => true,
            'tags' => ['laravel', 'backend'],
        ];

        $this->postJson('/api/v1/learning/courses', $payload)
            ->assertStatus(201)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.title', 'Laravel Fundamentals');

        $this->getJson('/api/v1/learning/search?q=Laravel')
            ->assertOk()
            ->assertJsonPath('status', 'success');
    }

    public function test_non_admin_cannot_access_unpublished_course(): void
    {
        $role = Role::findOrCreate('Stagiaire', 'web');
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);

        $course = Course::create([
            'title' => 'Draft course',
            'summary' => 'draft',
            'type' => 'video',
            'level' => 'beginner',
            'language' => 'fr',
            'is_active' => true,
            'is_published' => false,
        ]);

        Sanctum::actingAs($user);

        $this->getJson("/api/v1/learning/courses/{$course->id}")
            ->assertStatus(404);
    }
}
