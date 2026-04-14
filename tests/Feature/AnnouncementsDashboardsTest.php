<?php

namespace Tests\Feature;

use App\Models\Announcement;
use App\Models\Ticket;
use App\Models\User;
use App\Services\AnnouncementService;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AnnouncementsDashboardsTest extends TestCase
{

    public function test_admin_can_create_publish_and_list_targeted_announcements(): void
    {
        $admin = $this->adminUser();
        Sanctum::actingAs($admin);

        $service = app(AnnouncementService::class);
        $announcement = $service->store([
            'title' => 'Reunion pedagogique',
            'body' => 'Reunion lundi 9h.',
        ], $admin);
        $service->publish($announcement, $admin);

        $id = $announcement->id;

        $this->getJson('/api/v1/announcements/targeted')
            ->assertOk()
            ->assertJsonFragment(['id' => $id]);
    }

    public function test_user_without_permission_cannot_list_announcements(): void
    {
        $role = Role::findOrCreate('Stagiaire', 'web');
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);

        Sanctum::actingAs($user);

        $this->getJson('/api/v1/announcements')->assertForbidden();
    }

    public function test_admin_dashboard_returns_expected_counts(): void
    {
        $admin = $this->adminUser();
        Sanctum::actingAs($admin);

        $ticketsOpenBefore = Ticket::where('status', 'open')->count();

        Ticket::create([
            'code' => 'TCK-DASH01',
            'subject' => 'Test dashboard',
            'description' => 'Ticket ouvert pour test.',
            'created_by' => $admin->id,
            'status' => 'open',
            'priority' => 'low',
            'sla_due_at' => now()->addDays(5),
        ]);

        $this->getJson('/api/v1/dashboards/admin')
            ->assertOk()
            ->assertJsonPath('data.tickets_open', $ticketsOpenBefore + 1)
            ->assertJsonPath('data.users', User::count());

        $this->getJson('/api/v1/dashboards/direction')
            ->assertOk()
            ->assertJsonPath('data.tickets_open', $ticketsOpenBefore + 1);
    }

    public function test_can_record_read_receipt_and_get_stats(): void
    {
        $admin = $this->adminUser();
        Sanctum::actingAs($admin);

        $announcement = Announcement::create([
            'title' => 'Annonce lecture',
            'body' => 'Veuillez confirmer lecture',
            'created_by' => $admin->id,
            'status' => 'published',
            'publish_at' => now(),
        ]);

        $this->postJson("/api/v1/announcements/{$announcement->id}/read")
            ->assertOk()
            ->assertJsonPath('message', 'Read receipt recorded');

        $this->assertDatabaseHas('announcement_reads', [
            'announcement_id' => $announcement->id,
            'user_id' => $admin->id,
        ]);

        $this->getJson("/api/v1/announcements/{$announcement->id}/stats")
            ->assertOk()
            ->assertJsonPath('data.total_reads', 1);
    }

    public function test_stagiaire_cannot_access_announcement_stats(): void
    {
        $admin = $this->adminUser();
        $announcement = Announcement::create([
            'title' => 'Stats annonce',
            'body' => 'Statistiques internes',
            'created_by' => $admin->id,
            'status' => 'published',
            'publish_at' => now(),
        ]);

        $stagiaireRole = Role::findOrCreate('Stagiaire', 'web');
        $stagiaire = User::factory()->create(['status' => 'active']);
        $stagiaire->assignRole($stagiaireRole);
        Sanctum::actingAs($stagiaire);

        $this->getJson("/api/v1/announcements/{$announcement->id}/stats")
            ->assertForbidden();
    }

    public function test_targeted_announcements_support_simple_pagination_mode(): void
    {
        $admin = $this->adminUser();
        Sanctum::actingAs($admin);

        Announcement::create([
            'title' => 'Annonce simple 1',
            'body' => 'A',
            'created_by' => $admin->id,
            'status' => 'published',
            'publish_at' => now()->subMinute(),
        ]);

        Announcement::create([
            'title' => 'Annonce simple 2',
            'body' => 'B',
            'created_by' => $admin->id,
            'status' => 'published',
            'publish_at' => now()->subMinute(),
        ]);

        $response = $this->getJson('/api/v1/announcements/targeted?simple=1&per_page=1');
        $response->assertOk()
            ->assertJsonPath('status', 'success');

        $this->assertCount(1, $response->json('data'));
    }

    private function adminUser(): User
    {
        $user = User::factory()->create(['status' => 'active']);
        $role = Role::findOrCreate('Admin', 'web');
        $user->assignRole($role);
        $user->givePermissionTo(Permission::findOrCreate('announcements.create', 'web'));
        $user->givePermissionTo(Permission::findOrCreate('announcements.view', 'web'));
        return $user;
    }
}
