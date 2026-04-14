<?php

namespace App\Http\Controllers;

use App\Models\Alert;
use App\Traits\ApiResponse;

class AlertController extends Controller
{
    use ApiResponse;

    public function index()
    {
        $this->authorize('viewAny', Alert::class);
        return $this->success(Alert::orderByDesc('created_at')->paginate(20));
    }

    public function ack(Alert $alert)
    {
        $this->authorize('update', $alert);
        $alert->update(['status' => 'ack']);
        return $this->success($alert, 'Acknowledged');
    }

    public function resolve(Alert $alert)
    {
        $this->authorize('update', $alert);
        $alert->update(['status' => 'resolved']);
        return $this->success($alert, 'Resolved');
    }
}
