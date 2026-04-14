<?php

namespace App\Http\Controllers;

use App\Http\Requests\Admin\ImportUsersRequest;
use App\Services\ImportUsersService;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Auth;

class AdminImportController extends Controller
{
    use ApiResponse;

    public function __construct(private ImportUsersService $service)
    {
    }

    public function importUsers(ImportUsersRequest $request)
    {
        if (!$request->user()->can('users.import')) {
            return $this->error('Forbidden', 403);
        }

        $mode = $request->input('mode', 'dry-run');
        $type = $request->input('type');
        $file = $request->file('file');

        if ($mode === 'dry-run') {
            $preview = $this->service->preview($file, $type);
            return $this->success([
                'mode' => 'dry-run',
                'summary' => [
                    'total' => $preview['valid_count'] + $preview['invalid_count'],
                    'valid' => $preview['valid_count'],
                    'invalid' => $preview['invalid_count'],
                ],
                'errors' => $preview['errors'],
                'rows' => $preview['rows'],
            ], 'Import preview');
        }

        $defaultPassword = $request->input('default_password') ?: (string) env('IMPORT_DEFAULT_PASSWORD', 'ChangeMe#2026');
        $result = $this->service->import($file, $type, $defaultPassword, Auth::id());

        return $this->success([
            'mode' => 'confirm',
            'created' => $result['created'],
            'skipped' => $result['skipped'],
            'errors' => $result['errors'],
        ], 'Import completed');
    }
}
