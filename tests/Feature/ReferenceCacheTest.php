<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ReferenceCacheTest extends TestCase
{

    public function test_reference_list_uses_cache_tags(): void
    {
        $role = Role::findOrCreate('Admin', 'web');

        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole($role);

        Sanctum::actingAs($admin);
        $this->get('/api/v1/poles?per_page=5&simple=1')->assertOk();

        $queryKey = http_build_query(['per_page' => 5, 'simple' => 1]);
        $cacheKey = 'reference:list:poles:'.md5($queryKey.':5:1');

        $this->assertTrue(Cache::tags(['reference'])->has($cacheKey));
    }
}
