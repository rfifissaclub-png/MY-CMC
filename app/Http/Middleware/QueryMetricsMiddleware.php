<?php

namespace App\Http\Middleware;

use App\Support\QueryMetrics;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class QueryMetricsMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        /** @var QueryMetrics $metrics */
        $metrics = app(QueryMetrics::class);
        $metrics->reset();

        $start = microtime(true);
        $response = $next($request);
        $durationMs = (int) round((microtime(true) - $start) * 1000);

        $summary = $metrics->summary();
        $summary['duration_ms'] = $durationMs;
        $summary['status_code'] = $response->getStatusCode();
        $summary['path'] = '/'.$request->path();
        $summary['method'] = $request->method();

        $slowTotalMs = (int) env('DB_LOG_TOTAL_MS', 350);
        $slowQueryCount = (int) env('DB_LOG_QUERY_COUNT', 40);
        $logIfSlow = $summary['db_time_ms'] >= $slowTotalMs || $summary['db_queries'] >= $slowQueryCount;

        if ($summary['status_code'] >= 500 || $logIfSlow) {
            Log::channel('metrics')->info('db_request_metrics', $summary);
        }

        $debugHeader = $request->headers->get('X-Debug-Metrics');
        $debugAllowed = filter_var(env('DB_METRICS_DEBUG_HEADER', true), FILTER_VALIDATE_BOOL);
        if (($debugAllowed && $debugHeader === '1') || filter_var(env('DB_METRICS_RESPONSE_HEADERS', false), FILTER_VALIDATE_BOOL)) {
            $response->headers->set('X-DB-Queries', (string) $summary['db_queries']);
            $response->headers->set('X-DB-Time-Ms', (string) $summary['db_time_ms']);
        }

        return $response;
    }
}
