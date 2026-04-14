<?php

namespace App\Console\Commands;

use App\Models\Media;
use App\Models\MediaAlbum;
use App\Models\MediaTag;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class ImportMedia extends Command
{
    protected $signature = 'media:import 
        {--source=local : local|unsplash|pexels}
        {--path= : Local directory to import}
        {--query= : Search query for external sources}
        {--album= : Album name}
        {--tags=* : Tags}
        {--public=1 : Mark as public (1/0)}';

    protected $description = 'Import media into local storage and database';

    public function handle(): int
    {
        $source = $this->option('source');
        if ($source !== 'local') {
            $this->error('External sources require API keys and are disabled by default. Use --source=local.');
            return self::FAILURE;
        }

        $path = $this->option('path');
        if (!$path || !is_dir($path)) {
            $this->error('Provide a valid --path to a local directory.');
            return self::FAILURE;
        }

        $albumName = $this->option('album');
        $album = null;
        if ($albumName) {
            $slug = str($albumName)->slug()->toString();
            $album = MediaAlbum::firstOrCreate(['slug' => $slug], ['name' => $albumName]);
        }

        $tags = collect($this->option('tags'))
            ->filter()
            ->map(fn ($name) => MediaTag::firstOrCreate(['name' => $name])->id)
            ->all();

        $files = collect(scandir($path))
            ->filter(fn ($file) => !in_array($file, ['.', '..']))
            ->map(fn ($file) => rtrim($path, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . $file)
            ->filter(fn ($file) => is_file($file))
            ->values();

        if ($files->isEmpty()) {
            $this->warn('No files found to import.');
            return self::SUCCESS;
        }

        $imported = 0;
        foreach ($files as $file) {
            $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
            if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp'])) {
                continue;
            }

            $stream = fopen($file, 'r');
            $storedPath = Storage::disk('local')->put('media/original', $stream);
            fclose($stream);

            [$width, $height] = @getimagesize($file) ?: [null, null];
            $mime = mime_content_type($file) ?: null;
            $size = filesize($file) ?: null;

            $optimizedPath = $this->optimizeImage($file);

            $media = Media::create([
                'title' => pathinfo($file, PATHINFO_FILENAME),
                'description' => null,
                'original_path' => $storedPath,
                'optimized_path' => $optimizedPath,
                'width' => $width,
                'height' => $height,
                'mime_type' => $mime,
                'size' => $size,
                'source' => 'local',
                'author' => null,
                'license' => 'internal',
                'attribution' => null,
                'is_public' => (bool) $this->option('public'),
                'published_at' => now(),
                'created_by' => null,
            ]);

            if (!empty($tags)) {
                $media->tags()->sync($tags);
            }
            if ($album) {
                $media->albums()->sync([$album->id]);
            }

            $imported++;
        }

        $this->info("Imported {$imported} media file(s).");
        return self::SUCCESS;
    }

    private function optimizeImage(string $file): ?string
    {
        if (!function_exists('imagewebp')) {
            return null;
        }

        $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
        $image = null;
        if (in_array($ext, ['jpg', 'jpeg']) && function_exists('imagecreatefromjpeg')) {
            $image = @imagecreatefromjpeg($file);
        } elseif ($ext === 'png' && function_exists('imagecreatefrompng')) {
            $image = @imagecreatefrompng($file);
        } elseif ($ext === 'webp' && function_exists('imagecreatefromwebp')) {
            $image = @imagecreatefromwebp($file);
        }

        if (!$image) {
            return null;
        }

        $tempPath = storage_path('app/media/optimized/' . uniqid('media_', true) . '.webp');
        if (!is_dir(dirname($tempPath))) {
            mkdir(dirname($tempPath), 0775, true);
        }
        imagewebp($image, $tempPath, 82);
        imagedestroy($image);

        $stream = fopen($tempPath, 'r');
        $stored = Storage::disk('local')->put('media/optimized', $stream);
        fclose($stream);
        @unlink($tempPath);

        return $stored;
    }
}
