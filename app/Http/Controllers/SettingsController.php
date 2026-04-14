<?php

namespace App\Http\Controllers;

use App\Traits\ApiResponse;
use Spatie\Permission\Models\Role;

class SettingsController extends Controller
{
    use ApiResponse;

    public function permissionsMatrix()
    {
        abort_unless(auth()->user()->hasRole('Admin'), 403);

        $roles = Role::with('permissions')->get();
        $matrix = [];
        foreach ($roles as $role) {
            $matrix[$role->name] = $role->permissions->pluck('name')->values()->all();
        }

        return $this->success($matrix);
    }
}
