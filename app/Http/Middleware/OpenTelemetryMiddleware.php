<?php

namespace App\Http\Middleware;

use App\Services\Metrics\OpenTelemetryService;
use App\Support\QueryMetrics;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class OpenTelemetryMiddleware
{
    public function __construct(private readonly OpenTelemetryService $telemetry)
    {
    }

    public function handle(Request $request, Closure $next): Response
    {
        try {
            // If telemetry not enabled, just return without adding trace header
            if (! config('telemetry.enabled')) {
                return $next($request);
            }

            // Generate trace ID for telemetry
            $traceId = Str::uuid()->toString();
            $request->attributes->set('trace_id', $traceId);
            Log::withContext(['trace_id' => $traceId]);

            // Try to use OpenTelemetry tracer if available
            try {
                $tracer = $this->telemetry->tracer();
                if ($tracer) {
                    $route = $request->route();
                    $routeLabel = $route?->uri() ?? $request->path();

                    $span = $tracer->spanBuilder('http.request')
                        ->setAttribute('http.method', $request->getMethod())
                        ->setAttribute('http.route', $routeLabel)
                        ->setAttribute('http.target', '/'.$request->path())
                        ->setAttribute('request_id', (string) $request->attributes->get('request_id'))
                        ->startSpan();

                    try {
                        $response = $next($request);
                    } catch (Throwable $e) {
                        try {
                            $span->recordException($e);
                            $span->setAttribute('http.status_code', 500);
                            $span->end();
                        } catch (Throwable) {
                            // Silently fail span operations
                        }
                        $this->telemetry->shutdown();
                        throw $e;
                    }

                    try {
                        $metrics = app(QueryMetrics::class)->summary();
                        $span->setAttribute('http.status_code', $response->getStatusCode());
                        $span->setAttribute('db.query.count', $metrics['db_queries'] ?? 0);
                        $span->setAttribute('db.query.time_ms', $metrics['db_time_ms'] ?? 0);
                        $span->setAttribute('db.query.slow_count', $metrics['db_slow_queries'] ?? 0);
                        $span->end();
                    } catch (Throwable) {
                        // Silently fail span finalizing
                    }
                    $this->telemetry->shutdown();

                    if ($traceId) {
                        $response->headers->set('X-Trace-Id', $traceId);
                    }

                    return $response;
                }
            } catch (Throwable) {
                // If OT fails, continue with basic trace ID
            }

            // Fallback: continue without OT tracing but with trace header
            $response = $next($request);
            if ($traceId) {
                $response->headers->set('X-Trace-Id', $traceId);
            }

            return $response;
        } catch (Throwable) {
            // If telemetry fails entirely, continue without it
            return $next($request);
        }
    }
}
