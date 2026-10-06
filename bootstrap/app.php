<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Foundation\Configuration\Exceptions;
use App\Http\Middleware\RequestContextMiddleware;
use App\Http\Middleware\QueryMetricsMiddleware;
use App\Http\Middleware\PrometheusMetricsMiddleware;
use App\Http\Middleware\OpenTelemetryMiddleware;
use App\Http\Middleware\FeatureEnabled;
use App\Http\Middleware\SecurityHeaders;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->statefulApi();
        $middleware->append(RequestContextMiddleware::class);
        $middleware->append(OpenTelemetryMiddleware::class);
        $middleware->append(QueryMetricsMiddleware::class);
        $middleware->append(PrometheusMetricsMiddleware::class);
        $middleware->append(SecurityHeaders::class);

        $middleware->alias([
            'role' => Spatie\Permission\Middleware\RoleMiddleware::class,
            'permission' => Spatie\Permission\Middleware\PermissionMiddleware::class,
            'role_or_permission' => Spatie\Permission\Middleware\RoleOrPermissionMiddleware::class,
            'feature' => FeatureEnabled::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        if (class_exists(\Sentry\Laravel\Integration::class) && (bool) env('SENTRY_ENABLED', false)) {
            \Sentry\Laravel\Integration::handles($exceptions);
        }
        $exceptions->render(function (Throwable $e, $request) {
            if ($request->expectsJson()) {
                $status = 500;
                $message = 'Server error';
                $errors = null;

                if ($e instanceof ValidationException) {
                    $status = 422;
                    $message = 'Validation failed';
                    $errors = $e->errors();
                } elseif ($e instanceof \Illuminate\Session\TokenMismatchException) {
                    $status = 419;
                    $message = 'CSRF token mismatch.';
                } elseif ($e instanceof AuthenticationException) {
                    $status = 401;
                    $message = 'Unauthenticated.';
                } elseif ($e instanceof AuthorizationException) {
                    $status = 403;
                    $message = 'Forbidden.';
                } elseif ($e instanceof ModelNotFoundException || $e instanceof NotFoundHttpException) {
                    $status = 404;
                    $message = 'Resource not found.';
                } elseif ($e instanceof HttpExceptionInterface) {
                    $status = $e->getStatusCode();
                    $message = $e->getMessage() ?: 'HTTP error';
                }
                return response()->json([
                    'status' => 'error',
                    'message' => $message,
                    'errors' => $errors,
                ], $status);
            }
        });
    })
    ->create();
