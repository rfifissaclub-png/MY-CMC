<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class QueryCountTest extends TestCase
{

    public function test_reports_dashboard_query_count_is_reasonable(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        Sanctum::actingAs($user);

        $queries = 0;
        DB::listen(function () use (&$queries) {
            $queries++;
        });

        $this->get('/api/v1/reports/dashboard/global')->assertOk();

        $this->assertLessThanOrEqual(25, $queries, "Too many queries: {$queries}");
    }
}
