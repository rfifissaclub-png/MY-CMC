<?php

namespace App\Http\Middleware;

use App\Services\Metrics\PrometheusService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PrometheusMetricsMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! config('prometheus.enabled')) {
            return $next($request);
        }

        if ($request->is('metrics') || $request->is('api/v1/metrics')) {
            return $next($request);
        }

        $start = microtime(true);
        /** @var Response $response */
        $response = $next($request);
        $duration = max(0.0, microtime(true) - $start);

        $route = $request->route();
        $routeLabel = $route?->uri() ?? $request->path();

        app(PrometheusService::class)->observeRequest(
            $request->getMethod(),
            $routeLabel,
            $response->getStatusCode(),
            $duration
        );

        return $response;
    }
}
