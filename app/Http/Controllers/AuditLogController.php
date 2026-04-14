<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Traits\ApiResponse;

class AuditLogController extends Controller
{
    use ApiResponse;

    public function index()
    {
        $this->authorize('viewAny', AuditLog::class);
        return $this->success(AuditLog::orderByDesc('created_at')->paginate(20));
    }
}
