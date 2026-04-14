<?php

namespace Tests\Feature;

use App\Models\SkillAssessment;
use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class LearningAssessmentsTest extends TestCase
{
    public function test_user_can_submit_assessment(): void
    {
        $permission = Permission::findOrCreate('learning.assessments.submit', 'web');
        $role = Role::findOrCreate('Stagiaire', 'web');
        $role->givePermissionTo($permission);

        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);

        $assessment = SkillAssessment::create([
            'title' => 'Diagnostic Web',
            'level' => 'beginner',
            'is_active' => true,
        ]);

        $q1 = $assessment->questions()->create([
            'domain' => 'backend',
            'type' => 'single',
            'question' => 'Laravel est un framework PHP?',
            'options' => ['oui', 'non'],
            'correct_answer' => 'oui',
            'weight' => 2,
            'position' => 1,
        ]);

        $q2 = $assessment->questions()->create([
            'domain' => 'frontend',
            'type' => 'single',
            'question' => 'React est une base de donnees?',
            'options' => ['oui', 'non'],
            'correct_answer' => 'non',
            'weight' => 1,
            'position' => 2,
        ]);

        Sanctum::actingAs($user);

        $payload = [
            'answers' => [
                ['question_id' => $q1->id, 'answer' => 'oui'],
                ['question_id' => $q2->id, 'answer' => 'non'],
            ],
        ];

        $response = $this->postJson("/api/v1/learning/assessments/{$assessment->id}/submit", $payload)
            ->assertOk()
            ->assertJsonPath('status', 'success');

        $this->assertEquals(3, $response->json('data.score'));
        $this->assertEquals(3, $response->json('data.max_score'));
    }
}
