<?php

namespace Tests\Feature;

use App\Models\Attestation;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AttestationsWorkflowTest extends TestCase
{

    public function test_can_generate_issue_and_download_attestation_from_ticket(): void
    {
        $admin = $this->adminUser();
        Sanctum::actingAs($admin);

        $ticket = Ticket::create([
            'code' => 'TCK-ATT-001',
            'subject' => 'Attestation scolarite',
            'description' => 'Besoin d une attestation',
            'created_by' => $admin->id,
            'status' => 'open',
            'priority' => 'medium',
            'category' => 'attestation',
            'sla_due_at' => now()->addDays(3),
        ]);

        $this->postJson("/api/v1/tickets/{$ticket->id}/attestation/generate", [
            'template_code' => 'schooling_certificate',
            'purpose' => 'Dossier administratif',
            'academic_year' => '2026/2027',
        ])->assertOk()->assertJsonPath('data.status', 'generated');

        $attestation = Attestation::where('ticket_id', $ticket->id)->firstOrFail();

        $this->postJson("/api/v1/tickets/{$ticket->id}/attestation/issue")
            ->assertOk()
            ->assertJsonPath('data.status', 'issued');

        $ticket->refresh();
        $this->assertSame('resolved', $ticket->status);

        $signedUrl = URL::temporarySignedRoute(
            'attestations.download',
            now()->addMinutes(10),
            ['attestation' => $attestation->id]
        );

        $this->get($signedUrl)->assertOk();
    }

    public function test_cannot_generate_attestation_for_non_attestation_ticket_category(): void
    {
        $admin = $this->adminUser();
        Sanctum::actingAs($admin);

        $ticket = Ticket::create([
            'code' => 'TCK-ATT-002',
            'subject' => 'Bug plateforme',
            'description' => 'Issue technique',
            'created_by' => $admin->id,
            'status' => 'open',
            'priority' => 'medium',
            'category' => 'incident',
            'sla_due_at' => now()->addDays(3),
        ]);

        $this->postJson("/api/v1/tickets/{$ticket->id}/attestation/generate")
            ->assertStatus(422)
            ->assertJsonPath('errors.ticket.0', 'Ticket category must be attestation.');
    }

    public function test_can_upload_attestation_pdf_for_ticket(): void
    {
        Storage::fake('local');

        $admin = $this->adminUser();
        Sanctum::actingAs($admin);

        $ticket = Ticket::create([
            'code' => 'TCK-ATT-003',
            'subject' => 'Attestation upload',
            'description' => 'Upload PDF',
            'created_by' => $admin->id,
            'status' => 'open',
            'priority' => 'medium',
            'category' => 'attestation',
            'sla_due_at' => now()->addDays(3),
        ]);

        $file = UploadedFile::fake()->create('attestation.pdf', 200, 'application/pdf');

        $response = $this->post("/api/v1/tickets/{$ticket->id}/attestation/upload", [
            'file' => $file,
        ])->assertOk();

        $attestationId = $response->json('data.id');
        $this->assertNotNull($attestationId);

        $attestation = Attestation::findOrFail($attestationId);
        Storage::disk('local')->assertExists($attestation->file_path);
    }

    private function adminUser(): User
    {
        $role = Role::findOrCreate('Admin', 'web');
        $role->syncPermissions([
            Permission::findOrCreate('tickets.view', 'web'),
            Permission::findOrCreate('tickets.create', 'web'),
            Permission::findOrCreate('tickets.update', 'web'),
        ]);

        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);
        return $user;
    }
}
