<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class CacheInvalidationTest extends TestCase
{

    public function test_dashboard_cache_is_cleared_on_user_change(): void
    {
        Cache::put('dashboard:admin', 'cached', 60);
        $this->assertSame('cached', Cache::get('dashboard:admin'));

        User::factory()->create();

        $this->assertNull(Cache::get('dashboard:admin'));
    }
}
