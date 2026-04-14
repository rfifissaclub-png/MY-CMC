<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediaPublicTest extends TestCase
{
    //

    public function test_public_media_list_returns_imported_items(): void
    {
        Storage::fake('local');

        $dir = storage_path('app/test_media_import');
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }

        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=');
        file_put_contents($dir . '/campus.png', $png);

        $this->artisan('media:import', [
            '--source' => 'local',
            '--path' => $dir,
            '--album' => 'homepage',
            '--tags' => ['campus'],
            '--public' => 1,
        ])->assertExitCode(0);

        $response = $this->getJson('/api/v1/public/media');
        $response->assertOk()->assertJsonFragment(['title' => 'campus']);
    }
}
