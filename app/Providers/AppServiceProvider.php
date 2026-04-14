<?php

namespace App\Providers;

use App\Models\AttendanceRecord;
use App\Models\AcademicYear;
use App\Models\Announcement;
use App\Models\AnnouncementTarget;
use App\Models\Assessment;
use App\Models\Document;
use App\Models\DocumentTarget;
use App\Models\Filiere;
use App\Models\Grade;
use App\Models\Group;
use App\Models\Module;
use App\Models\ModuleOffer;
use App\Models\Pole;
use App\Models\Room;
use App\Models\ScheduleSession;
use App\Models\Semester;
use App\Models\Student;
use App\Models\TeachingAssignment;
use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\User;
use App\Models\Course;
use App\Models\LearningPath;
use App\Models\SkillAssessment;
use App\Observers\AuditableObserver;
use App\Observers\CacheInvalidationObserver;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Event;
use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Support\Facades\Queue;
use Illuminate\Queue\Events\JobProcessing;
use Illuminate\Queue\Events\JobProcessed;
use Illuminate\Queue\Events\JobFailed;
use App\Support\QueryMetrics;
use App\Services\Metrics\PrometheusService;
use App\Services\Metrics\OpenTelemetryService;
use OpenTelemetry\API\Trace\Span;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(QueryMetrics::class, function () {
            return new QueryMetrics();
        });

        $this->app->singleton(PrometheusService::class, function () {
            return new PrometheusService();
        });

        $this->app->singleton(OpenTelemetryService::class, function () {
            return new OpenTelemetryService();
        });
    }

    public function boot(): void
    {
        ResetPassword::createUrlUsing(function (object $notifiable, string $token) {
            $base = rtrim((string) config('app.frontend_url', config('app.url')), '/');

            return $base.'/reset-password?'.http_build_query([
                'token' => $token,
                'email' => $notifiable->getEmailForPasswordReset(),
            ]);
        });

        $activeJobSpans = [];

        Event::listen(QueryExecuted::class, function (QueryExecuted $event) {
            app(QueryMetrics::class)->record($event);
        });

        Queue::createPayloadUsing(function () {
            $span = Span::getCurrent();
            $context = $span->getContext();
            $traceId = null;
            $parentSpanId = null;
            if (app()->bound('request')) {
                $traceId = request()->attributes->get('trace_id');
            }

            if ($context->isValid()) {
                $traceId = $traceId ?: $context->getTraceId();
                $parentSpanId = $context->getSpanId();
            }

            if (! $traceId) {
                return [];
            }

            return [
                'trace_id' => $traceId,
                'parent_span_id' => $parentSpanId,
            ];
        });

        Queue::before(function (JobProcessing $event) use (&$activeJobSpans) {
            $tracer = app(OpenTelemetryService::class)->tracer();
            if (! $tracer) {
                return;
            }

            $payload = $event->job->payload();
            $jobName = $payload['displayName'] ?? $payload['job'] ?? 'job';

            $span = $tracer->spanBuilder('queue.job')
                ->setAttribute('queue.name', $event->job->getQueue())
                ->setAttribute('job.name', (string) $jobName)
                ->setAttribute('trace_id', (string) ($payload['trace_id'] ?? ''))
                ->setAttribute('parent_span_id', (string) ($payload['parent_span_id'] ?? ''))
                ->startSpan();

            $activeJobSpans[$event->job->getJobId()] = $span;
        });

        Queue::after(function (JobProcessed $event) use (&$activeJobSpans) {
            $jobId = $event->job->getJobId();
            if (! isset($activeJobSpans[$jobId])) {
                return;
            }

            $span = $activeJobSpans[$jobId];
            $span->setAttribute('job.status', 'processed');
            $span->end();
            unset($activeJobSpans[$jobId]);
            app(OpenTelemetryService::class)->shutdown();
        });

        Queue::failing(function (JobFailed $event) use (&$activeJobSpans) {
            $jobId = $event->job->getJobId();
            if (! isset($activeJobSpans[$jobId])) {
                return;
            }

            $span = $activeJobSpans[$jobId];
            $span->setAttribute('job.status', 'failed');
            if ($event->exception) {
                $span->recordException($event->exception);
            }
            $span->end();
            unset($activeJobSpans[$jobId]);
            app(OpenTelemetryService::class)->shutdown();
        });

        RateLimiter::for('auth-login', function (Request $request) {
            $email = (string) $request->input('email');
            return Limit::perMinute(10)->by($request->ip().'|'.$email);
        });

        RateLimiter::for('auth-forgot-password', function (Request $request) {
            return Limit::perMinute(5)->by($request->ip());
        });

        RateLimiter::for('auth-register', function (Request $request) {
            $email = (string) $request->input('email');

            return Limit::perMinute(5)->by($request->ip().'|'.$email);
        });

        RateLimiter::for('api-sensitive', function (Request $request) {
            $id = optional($request->user())->id ?? $request->ip();
            $max = (int) env('RATE_LIMIT_API_SENSITIVE', 120);
            return Limit::perMinute(max(60, $max))->by((string) $id);
        });

        AttendanceRecord::observe(AuditableObserver::class);
        Assessment::observe(AuditableObserver::class);
        Grade::observe(AuditableObserver::class);
        Document::observe(AuditableObserver::class);
        Ticket::observe(AuditableObserver::class);
        Course::observe(AuditableObserver::class);
        LearningPath::observe(AuditableObserver::class);
        SkillAssessment::observe(AuditableObserver::class);

        User::observe(CacheInvalidationObserver::class);
        Ticket::observe(CacheInvalidationObserver::class);
        TicketMessage::observe(CacheInvalidationObserver::class);
        AttendanceRecord::observe(CacheInvalidationObserver::class);
        Grade::observe(CacheInvalidationObserver::class);
        Student::observe(CacheInvalidationObserver::class);
        Announcement::observe(CacheInvalidationObserver::class);
        AnnouncementTarget::observe(CacheInvalidationObserver::class);
        Document::observe(CacheInvalidationObserver::class);
        DocumentTarget::observe(CacheInvalidationObserver::class);
        Pole::observe(CacheInvalidationObserver::class);
        Filiere::observe(CacheInvalidationObserver::class);
        Group::observe(CacheInvalidationObserver::class);
        Module::observe(CacheInvalidationObserver::class);
        AcademicYear::observe(CacheInvalidationObserver::class);
        Semester::observe(CacheInvalidationObserver::class);
        ModuleOffer::observe(CacheInvalidationObserver::class);
        TeachingAssignment::observe(CacheInvalidationObserver::class);
        Room::observe(CacheInvalidationObserver::class);
        ScheduleSession::observe(CacheInvalidationObserver::class);
        Course::observe(CacheInvalidationObserver::class);
        LearningPath::observe(CacheInvalidationObserver::class);
        SkillAssessment::observe(CacheInvalidationObserver::class);
    }
}
