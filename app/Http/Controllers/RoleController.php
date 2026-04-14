<?php

namespace App\Http\Controllers;

use App\Traits\ApiResponse;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Illuminate\Support\Facades\Cache;

class RoleController extends Controller
{
    use ApiResponse;

    public function index()
    {
        $roles = Cache::tags(['rbac'])->remember('rbac:roles_with_permissions', 120, function () {
            return Role::with('permissions')->get();
        });
        return $this->success($roles);
    }

    public function permissions()
    {
        $permissions = Cache::tags(['rbac'])->remember('rbac:permissions', 120, function () {
            return Permission::all();
        });
        return $this->success($permissions);
    }
}
