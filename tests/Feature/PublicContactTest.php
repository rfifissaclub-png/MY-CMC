<?php

namespace Tests\Feature;

use Tests\TestCase;

class PublicContactTest extends TestCase
{
    public function test_public_contact_stores_message(): void
    {
        $payload = [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'message' => 'Hello from the campus contact form.',
        ];

        $this->postJson('/api/v1/public/contact', $payload)
            ->assertCreated()
            ->assertJsonPath('status', 'success');

        $this->assertDatabaseHas('contact_messages', [
            'email' => 'test@example.com',
        ]);
    }

    public function test_public_contact_validates_input(): void
    {
        $this->postJson('/api/v1/public/contact', [])
            ->assertStatus(422);
    }
}
