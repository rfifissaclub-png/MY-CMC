<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;
use Throwable;
use Sentry\State\Scope;

class RequestContextMiddleware
{
    private function shouldLogCompletedRequest(Request $request, int $statusCode, int $durationMs): bool
    {
        if ($request->is('up', 'health', 'ready', 'metrics', 'api/v1/health', 'api/v1/ready')) {
            return false;
        }

        if ($statusCode >= 500) {
            return true;
        }

        $slowMs = (int) env('REQUEST_LOG_SLOW_MS', 1200);
        if ($durationMs >= $slowMs) {
            return true;
        }

        $sampleRate = (int) env('REQUEST_LOG_SAMPLE_RATE', 10);
        $sampleRate = max(1, min(100, $sampleRate));

        return mt_rand(1, 100) <= $sampleRate;
    }

    public function handle(Request $request, Closure $next): Response
    {
        $requestId = (string) ($request->headers->get('X-Request-Id') ?: Str::uuid());
        $request->attributes->set('request_id', $requestId);
        $request->headers->set('X-Request-Id', $requestId);

        Log::withContext([
            'request_id' => $requestId,
            'method' => $request->method(),
            'path' => '/'.$request->path(),
            'ip' => $request->ip(),
        ]);

        if (class_exists(\Sentry\State\HubInterface::class)) {
            \Sentry\configureScope(function (Scope $scope) use ($requestId, $request) {
                $scope->setTag('request_id', $requestId);
                $scope->setTag('method', $request->method());
                $scope->setTag('path', '/'.$request->path());
                if ($request->user()) {
                    $scope->setUser(['id' => $request->user()->id, 'email' => $request->user()->email]);
                }
            });
        }

        $start = microtime(true);

        try {
            $response = $next($request);
        } catch (Throwable $e) {
            $durationMs = (int) round((microtime(true) - $start) * 1000);

            Log::error('request_failed', [
                'duration_ms' => $durationMs,
                'exception' => get_class($e),
                'message' => $e->getMessage(),
            ]);

            throw $e;
        }

        $durationMs = (int) round((microtime(true) - $start) * 1000);
        $statusCode = $response->getStatusCode();

        $response->headers->set('X-Request-Id', $requestId);
        $response->headers->set('X-Response-Time-Ms', (string) $durationMs);

        if ($this->shouldLogCompletedRequest($request, $statusCode, $durationMs)) {
            Log::info('request_completed', [
                'duration_ms' => $durationMs,
                'status_code' => $statusCode,
                'user_id' => optional($request->user())->id,
            ]);
        }

        return $response;
    }
}
