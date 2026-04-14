<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class RouteSecurityCoverageTest extends TestCase
{

    public function test_signed_middleware_is_enforced_for_private_downloads(): void
    {
        $doc = Route::getRoutes()->getByName('documents.download');
        $pv = Route::getRoutes()->getByName('pvs.download');
        $att = Route::getRoutes()->getByName('attestations.download');

        $this->assertNotNull($doc);
        $this->assertNotNull($pv);
        $this->assertNotNull($att);

        $this->assertContains('signed', $doc->middleware());
        $this->assertContains('signed', $pv->middleware());
        $this->assertContains('signed', $att->middleware());
    }
}

