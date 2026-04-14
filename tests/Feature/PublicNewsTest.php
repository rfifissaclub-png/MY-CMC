<?php

namespace Tests\Feature;

use App\Models\PublicNews;
use Tests\TestCase;

class PublicNewsTest extends TestCase
{
    //

    public function test_public_news_only_returns_published(): void
    {
        PublicNews::create([
            'title' => 'Public News',
            'summary' => 'Summary',
            'body' => 'Body',
            'is_published' => true,
            'published_at' => now()->subDay(),
        ]);

        PublicNews::create([
            'title' => 'Draft News',
            'summary' => 'Summary',
            'body' => 'Body',
            'is_published' => false,
        ]);

        $response = $this->getJson('/api/v1/public/news');
        $response->assertOk()->assertJsonFragment(['title' => 'Public News']);
        $this->assertStringNotContainsString('Draft News', $response->getContent());
    }
}
