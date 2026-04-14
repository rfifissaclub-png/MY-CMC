<?php

namespace App\Services;

use App\Models\Document;
use App\Models\DocumentTarget;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class DocumentService
{
    public function store(array $data, $user): Document
    {
        /** @var UploadedFile $file */
        $file = request()->file('file');
        $quarantinePath = $file->store('documents/quarantine');

        if (!$this->passesScanPlaceholder($quarantinePath, $file)) {
            throw ValidationException::withMessages([
                'file' => ['File rejected by security scan placeholder.'],
            ]);
        }

        $path = 'documents/'.basename($quarantinePath);
        Storage::disk('local')->move($quarantinePath, $path);

        $doc = Document::create([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'module_id' => $data['module_id'] ?? null,
            'group_id' => $data['group_id'] ?? null,
            'uploaded_by' => $user->id,
            'storage_path' => $path,
            'mime_type' => $file->getClientMimeType(),
            'size' => $file->getSize(),
            'visibility' => $data['visibility'],
            'is_active' => true,
        ]);

        foreach ($data['targets'] ?? [] as $target) {
            DocumentTarget::create([
                'document_id' => $doc->id,
                'target_type' => $target['type'],
                'target_id' => $target['id'],
            ]);
        }

        return $doc;
    }

    private function passesScanPlaceholder(string $quarantinePath, UploadedFile $file): bool
    {
        $name = strtolower((string) $file->getClientOriginalName());

        if (str_contains($name, 'virus') || str_contains($name, 'malware')) {
            Log::warning('document_scan_placeholder_rejected', [
                'name' => $file->getClientOriginalName(),
                'path' => $quarantinePath,
            ]);
            return false;
        }

        return true;
    }
}
