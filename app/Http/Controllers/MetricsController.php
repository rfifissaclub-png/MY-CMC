<?php

namespace App\Http\Controllers;

use App\Services\Metrics\PrometheusService;
use Illuminate\Http\Request;

class MetricsController extends Controller
{
    public function __construct(private readonly PrometheusService $metrics)
    {
    }

    public function index(Request $request)
    {
        if (! config('prometheus.enabled')) {
            return response('metrics disabled', 404);
        }

        $token = config('prometheus.auth_token');
        if ($token) {
            $provided = $request->header('Authorization');
            if ($provided !== "Bearer {$token}") {
                return response('unauthorized', 401);
            }
        }

        $body = $this->metrics->render();

        return response($body, 200)->header('Content-Type', 'text/plain; version=0.0.4');
    }
}
