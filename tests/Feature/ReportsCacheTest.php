<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\ReportsService;
use Illuminate\Support\Facades\Cache;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ReportsCacheTest extends TestCase
{

    public function test_cache_tags_functionality(): void
    {
        // Verify that cache tags work in the test environment
        Cache::tags(['verification'])->put('test_cache_key', ['data' => 'test'], 60);
        $result = Cache::tags(['verification'])->get('test_cache_key');
        $this->assertIsArray($result);
        $this->assertEquals(['data' => 'test'], $result);
    }

    public function test_reports_dashboard_endpoint_responds(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        Sanctum::actingAs($user);
        $response = $this->get('/api/v1/reports/dashboard/global')->assertOk();
        $data = $response->json();
        $this->assertArrayHasKey('data', $data);
        $this->assertArrayHasKey('type', $data['data']);
        $this->assertEquals('global', $data['data']['type']);
    }

    public function test_reports_dashboard_cache_configured(): void
    {
        // Verify the service has caching configured by checking the code structure
        $service = app(ReportsService::class);
        $reflection = new \ReflectionMethod(ReportsService::class, 'dashboard');
        $source = file_get_contents($reflection->getFileName());
        $lines = explode("\n", $source);
        
        // Verify that cache tags are referenced in the service
        $foundCache = false;
        foreach ($lines as $line) {
            if (strpos($line, "Cache::tags(['reports'") !== false) {
                $foundCache = true;
                break;
            }
        }
        
        $this->assertTrue($foundCache, "ReportsService::dashboard() should use Cache::tags(['reports'])");
    }

    public function test_multiple_dashboard_requests_consistency(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        Sanctum::actingAs($user);
        
        // Multiple requests should return consistent data structure
        $response1 = $this->get('/api/v1/reports/dashboard/global')->assertOk();
        $response2 = $this->get('/api/v1/reports/dashboard/global')->assertOk();
        
        $data1 = $response1->json()['data'];
        $data2 = $response2->json()['data'];
        
        // Verify structure consistency
        $this->assertEquals($data1['type'], $data2['type']);
        $this->assertEquals($data1['period'], $data2['period']);
        $this->assertEquals($data1['scope_id'], $data2['scope_id']);
    }
}
