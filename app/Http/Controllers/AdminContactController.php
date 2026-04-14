<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class AdminContactController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        // Check if user has Admin role
        if (!$request->user() || !$request->user()->hasRole('Admin')) {
            abort(403);
        }

        $perPage = min(max((int) $request->get('per_page', 20), 1), 100);
        $query = ContactMessage::query()->orderByDesc('created_at');

        if ($request->filled('q')) {
            $q = '%'.$request->string('q')->toString().'%';
            $query->where(function ($sub) use ($q) {
                $sub->where('name', 'ilike', $q)
                    ->orWhere('email', 'ilike', $q)
                    ->orWhere('message', 'ilike', $q);
            });
        }

        return $this->success($query->paginate($perPage));
    }
}
