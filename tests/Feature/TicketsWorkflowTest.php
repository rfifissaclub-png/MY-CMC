<?php

namespace Tests\Feature;

use App\Models\Ticket;
use App\Models\TicketStatusHistory;
use App\Models\User;
use App\Services\TicketService;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class TicketsWorkflowTest extends TestCase
{

    public function test_ticket_service_sets_sla_for_high_priority(): void
    {
        Carbon::setTestNow('2026-02-04 10:00:00');

        $admin = User::factory()->create(['status' => 'active']);
        $service = app(TicketService::class);
        $ticket = $service->store([
            'subject' => 'Connexion LMS indisponible',
            'description' => 'Le portail est inaccessible depuis 8h.',
            'priority' => 'high',
            'category' => 'incident',
        ], $admin);

        $this->assertSame('high', $ticket->priority);
        $this->assertSame('open', $ticket->status);
        $this->assertTrue(
            Carbon::parse($ticket->sla_due_at)->equalTo(Carbon::now()->addHours(24))
        );

        Carbon::setTestNow();
    }

    public function test_status_transition_creates_history_row(): void
    {
        $adminRole = Role::findOrCreate('Admin', 'web');
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($adminRole);

        $ticket = Ticket::create([
            'code' => 'TCK-STATUS01',
            'subject' => 'Demande attestation',
            'description' => 'Besoin d une attestation de scolarite.',
            'created_by' => $admin->id,
            'status' => 'open',
            'priority' => 'medium',
            'category' => 'administratif',
            'sla_due_at' => now()->addHours(72),
        ]);

        Sanctum::actingAs($admin);

        $this->postJson("/api/v1/tickets/{$ticket->id}/status", [
            'status' => 'in_progress',
        ])->assertOk()->assertJsonPath('data.status', 'in_progress');

        $this->assertDatabaseHas('ticket_status_histories', [
            'ticket_id' => $ticket->id,
            'old_status' => 'open',
            'new_status' => 'in_progress',
            'changed_by' => $admin->id,
        ]);

        $history = TicketStatusHistory::where('ticket_id', $ticket->id)->first();
        $this->assertNotNull($history?->changed_at);
    }

    public function test_non_owner_cannot_view_ticket_even_with_view_permission(): void
    {
        $role = Role::findOrCreate('Direction', 'web');
        $role->syncPermissions([Permission::findOrCreate('tickets.view', 'web')]);

        $owner = User::factory()->create(['status' => 'active']);
        $other = User::factory()->create(['status' => 'active']);
        $other->assignRole($role);

        $ticket = Ticket::create([
            'code' => 'TCK-IDOR01',
            'subject' => 'Ticket prive',
            'description' => 'Acces restreint',
            'created_by' => $owner->id,
            'status' => 'open',
            'priority' => 'low',
            'category' => 'administratif',
            'sla_due_at' => now()->addDays(5),
        ]);

        Sanctum::actingAs($other);

        $this->getJson("/api/v1/tickets/{$ticket->id}")
            ->assertForbidden();
    }

    public function test_ticket_index_is_scoped_to_owner_or_assignee_for_non_admin(): void
    {
        $role = Role::findOrCreate('Formateur', 'web');
        $role->syncPermissions([
            Permission::findOrCreate('tickets.view', 'web'),
        ]);

        $owner = User::factory()->create(['status' => 'active']);
        $assignee = User::factory()->create(['status' => 'active']);
        $outsider = User::factory()->create(['status' => 'active']);
        $outsider->assignRole($role);

        Ticket::create([
            'code' => 'TCK-LIST-OWN',
            'subject' => 'Owner ticket',
            'description' => 'Owner ticket',
            'created_by' => $outsider->id,
            'assigned_to' => null,
            'status' => 'open',
            'priority' => 'low',
            'category' => 'gen',
            'sla_due_at' => now()->addDays(5),
        ]);

        Ticket::create([
            'code' => 'TCK-LIST-ASSIGNED',
            'subject' => 'Assigned ticket',
            'description' => 'Assigned ticket',
            'created_by' => $owner->id,
            'assigned_to' => $outsider->id,
            'status' => 'open',
            'priority' => 'low',
            'category' => 'gen',
            'sla_due_at' => now()->addDays(5),
        ]);

        Ticket::create([
            'code' => 'TCK-LIST-HIDDEN',
            'subject' => 'Hidden ticket',
            'description' => 'Hidden ticket',
            'created_by' => $owner->id,
            'assigned_to' => $assignee->id,
            'status' => 'open',
            'priority' => 'low',
            'category' => 'gen',
            'sla_due_at' => now()->addDays(5),
        ]);

        Sanctum::actingAs($outsider);
        $response = $this->getJson('/api/v1/tickets?sort_by=code&sort_dir=asc');
        $response->assertOk();
        $codes = collect($response->json('data'))->pluck('code')->all();

        $this->assertContains('TCK-LIST-OWN', $codes);
        $this->assertContains('TCK-LIST-ASSIGNED', $codes);
        $this->assertNotContains('TCK-LIST-HIDDEN', $codes);
    }

    public function test_ticket_index_supports_filters_and_pagination(): void
    {
        $role = Role::findOrCreate('Admin', 'web');
        $role->syncPermissions([Permission::findOrCreate('tickets.view', 'web')]);

        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($role);

        Ticket::create([
            'code' => 'TCK-FLT-OPEN',
            'subject' => 'Ouvert critique',
            'description' => 'desc',
            'created_by' => $admin->id,
            'status' => 'open',
            'priority' => 'high',
            'category' => 'gen',
            'sla_due_at' => now()->addDay(),
        ]);

        Ticket::create([
            'code' => 'TCK-FLT-CLOSED',
            'subject' => 'Ferme normal',
            'description' => 'desc',
            'created_by' => $admin->id,
            'status' => 'closed',
            'priority' => 'low',
            'category' => 'gen',
            'sla_due_at' => now()->addDays(2),
        ]);

        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/v1/tickets?status=open&priority=high&search=critique&per_page=1');
        $response->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.0.code', 'TCK-FLT-OPEN');

        $this->assertCount(1, $response->json('data'));
    }

    public function test_ticket_index_supports_simple_pagination_mode(): void
    {
        $role = Role::findOrCreate('Admin', 'web');
        $role->syncPermissions([Permission::findOrCreate('tickets.view', 'web')]);

        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($role);

        Ticket::create([
            'code' => 'TCK-SIMPLE-001',
            'subject' => 'Simple paginate 1',
            'description' => 'desc',
            'created_by' => $admin->id,
            'status' => 'open',
            'priority' => 'low',
            'category' => 'gen',
            'sla_due_at' => now()->addDay(),
        ]);

        Ticket::create([
            'code' => 'TCK-SIMPLE-002',
            'subject' => 'Simple paginate 2',
            'description' => 'desc',
            'created_by' => $admin->id,
            'status' => 'open',
            'priority' => 'medium',
            'category' => 'gen',
            'sla_due_at' => now()->addDay(),
        ]);

        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/v1/tickets?simple=1&per_page=1&sort_by=created_at&sort_dir=desc');
        $response->assertOk()
            ->assertJsonPath('status', 'success');

        $this->assertCount(1, $response->json('data'));
    }
}
