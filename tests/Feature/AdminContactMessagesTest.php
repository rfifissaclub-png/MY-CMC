<?php

namespace Tests\Feature;

use App\Models\ContactMessage;
use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AdminContactMessagesTest extends TestCase
{
    public function test_admin_can_list_contact_messages(): void
    {
        // Create a contact message first
        ContactMessage::query()->create([
            'name' => 'Visitor',
            'email' => 'visitor@example.com',
            'message' => 'Hello campus',
            'ip' => '127.0.0.1',
        ]);

        // Create and authenticate user
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole(Role::findOrCreate('Admin', 'web'));
        Sanctum::actingAs($user);

        // Make request - should be successful
        $response = $this->getJson('/api/v1/admin/contact-messages');
        
        if ($response->status() !== 200) {
            // Log the response for debugging
            $this->fail("Expected 200, got {$response->status()}. Response: " . $response->getContent());
        }
        
        $response->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonStructure(['data' => ['data', 'current_page', 'total']]);
    }

    public function test_non_admin_cannot_list_contact_messages(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole(Role::findOrCreate('Stagiaire', 'web'));
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/admin/contact-messages')
            ->assertForbidden();
    }

    public function test_admin_contact_messages_search_filters_by_query(): void
    {
        ContactMessage::query()->create([
            'name' => 'Alice',
            'email' => 'alice@example.com',
            'message' => 'Message unique recherche xyz789',
            'ip' => '127.0.0.1',
        ]);
        ContactMessage::query()->create([
            'name' => 'Bob',
            'email' => 'bob@example.com',
            'message' => 'Autre contenu sans le token',
            'ip' => '127.0.0.1',
        ]);

        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole(Role::findOrCreate('Admin', 'web'));
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/admin/contact-messages?q='.urlencode('xyz789'))
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonCount(1, 'data.data')
            ->assertJsonPath('data.data.0.message', 'Message unique recherche xyz789');
    }
}
