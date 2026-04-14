<?php

namespace Tests\Feature;

use App\Models\Document;
use App\Models\User;
use App\Services\DocumentService;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DocumentsAccessTest extends TestCase
{

    public function test_document_service_uploads_file_and_creates_document(): void
    {
        Storage::fake('local');

        $user = User::factory()->create(['status' => 'active']);
        $file = UploadedFile::fake()->create('plan.pdf', 32, 'application/pdf');

        $request = Request::create('/api/v1/documents', 'POST', [
            'title' => 'Plan de cours',
            'description' => 'Semaine 1',
            'visibility' => 'all',
        ]);
        $request->files->set('file', $file);
        $this->app->instance('request', $request);

        $document = app(DocumentService::class)->store([
            'title' => 'Plan de cours',
            'description' => 'Semaine 1',
            'visibility' => 'all',
        ], $user);

        $this->assertSame('Plan de cours', $document->title);

        $this->assertDatabaseHas('documents', [
            'title' => 'Plan de cours',
            'uploaded_by' => $user->id,
        ]);

        $path = Document::where('title', 'Plan de cours')->value('storage_path');
        Storage::disk('local')->assertExists($path);
    }

    public function test_user_without_permission_cannot_list_documents(): void
    {
        $role = Role::findOrCreate('GuestNoDocs', 'web');
        $role->syncPermissions([]);
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/documents')->assertForbidden();
    }

    public function test_document_download_requires_valid_signature(): void
    {
        Storage::fake('local');

        $role = Role::findOrCreate('Formateur', 'web');
        $permView = Permission::findOrCreate('documents.view', 'web');
        $permCreate = Permission::findOrCreate('documents.create', 'web');
        $role->syncPermissions([$permView, $permCreate]);

        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);
        Sanctum::actingAs($user);

        $file = UploadedFile::fake()->create('plan.pdf', 32, 'application/pdf');
        $docResponse = $this->post('/api/v1/documents', [
            'title' => 'Plan Signe',
            'visibility' => 'all',
            'file' => $file,
        ], ['Accept' => 'application/json']);

        $docResponse->assertCreated();
        $documentId = $docResponse->json('data.id');

        $this->getJson("/api/v1/documents/{$documentId}/download")
            ->assertForbidden();

        $signedUrl = URL::temporarySignedRoute(
            'documents.download',
            now()->addMinutes(10),
            ['document' => $documentId]
        );

        $this->get($signedUrl)->assertOk();
    }

    public function test_document_signed_url_endpoint_and_scan_placeholder(): void
    {
        Storage::fake('local');

        $role = Role::findOrCreate('Formateur', 'web');
        $role->syncPermissions([
            Permission::findOrCreate('documents.view', 'web'),
            Permission::findOrCreate('documents.create', 'web'),
        ]);

        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);
        Sanctum::actingAs($user);

        $blocked = UploadedFile::fake()->create('virus_file.pdf', 8, 'application/pdf');
        $this->post('/api/v1/documents', [
            'title' => 'Blocked',
            'visibility' => 'all',
            'file' => $blocked,
        ], ['Accept' => 'application/json'])
            ->assertStatus(422);

        $ok = UploadedFile::fake()->create('clean.pdf', 8, 'application/pdf');
        $created = $this->post('/api/v1/documents', [
            'title' => 'Clean',
            'visibility' => 'all',
            'file' => $ok,
        ], ['Accept' => 'application/json'])->assertCreated();

        $id = $created->json('data.id');
        $signed = $this->getJson("/api/v1/documents/{$id}/signed-url")
            ->assertOk()
            ->assertJsonPath('message', 'Signed URL generated')
            ->json('data.url');

        $this->get($signed)->assertOk();
    }

    public function test_document_index_supports_filters_and_simple_pagination(): void
    {
        Storage::fake('local');

        $role = Role::findOrCreate('Formateur', 'web');
        $role->syncPermissions([
            Permission::findOrCreate('documents.view', 'web'),
            Permission::findOrCreate('documents.create', 'web'),
        ]);

        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole($role);
        Sanctum::actingAs($user);

        $first = UploadedFile::fake()->create('module.pdf', 8, 'application/pdf');
        $second = UploadedFile::fake()->create('group.pdf', 8, 'application/pdf');

        $this->post('/api/v1/documents', [
            'title' => 'Doc module',
            'visibility' => 'all',
            'module_id' => null,
            'file' => $first,
        ], ['Accept' => 'application/json'])->assertCreated();

        $this->post('/api/v1/documents', [
            'title' => 'Doc groupe',
            'visibility' => 'group',
            'group_id' => null,
            'file' => $second,
        ], ['Accept' => 'application/json'])->assertCreated();

        $this->getJson('/api/v1/documents?visibility=group&simple=1&per_page=1')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.0.visibility', 'group');
    }
}
