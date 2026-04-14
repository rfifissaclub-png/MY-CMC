<?php

namespace Tests\Feature;

use Tests\TestCase;

class RequestContextTest extends TestCase
{
    public function test_response_contains_request_id_header(): void
    {
        $response = $this->get('/api/v1/health');
        $response->assertStatus(200);
        $this->assertNotEmpty($response->headers->get('X-Request-Id'));
    }
}
