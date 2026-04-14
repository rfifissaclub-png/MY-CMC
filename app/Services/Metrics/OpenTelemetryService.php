<?php

namespace App\Services\Metrics;

use OpenTelemetry\API\Trace\TracerInterface;
use OpenTelemetry\SDK\Common\Attribute\Attributes;
use OpenTelemetry\SDK\Resource\ResourceInfo;
use OpenTelemetry\SDK\Trace\Sampler\ParentBased;
use OpenTelemetry\SDK\Trace\Sampler\TraceIdRatioBasedSampler;
use OpenTelemetry\SDK\Trace\SpanProcessor\BatchSpanProcessor;
use OpenTelemetry\SDK\Trace\SpanProcessor\SimpleSpanProcessor;
use OpenTelemetry\SDK\Trace\TracerProvider;
use OpenTelemetry\Contrib\Otlp\SpanExporter;
use OpenTelemetry\SDK\Trace\SpanExporter\NoopSpanExporter;

class OpenTelemetryService
{
    private ?TracerProvider $provider = null;
    private ?TracerInterface $tracer = null;

    public function isEnabled(): bool
    {
        return (bool) config('telemetry.enabled');
    }

    public function tracer(): ?TracerInterface
    {
        if (! config('telemetry.enabled')) {
            return null;
        }

        if ($this->tracer) {
            return $this->tracer;
        }

        $resource = ResourceInfo::create(Attributes::create([
            'service.name' => config('telemetry.service_name', 'mycmc'),
        ]));

        $sampler = new ParentBased(new TraceIdRatioBasedSampler(
            (float) config('telemetry.sample_ratio', 1.0)
        ));

        $exporterType = (string) config('telemetry.exporter', 'otlp');
        if ($exporterType === 'none') {
            $exporter = new NoopSpanExporter();
            $processor = new SimpleSpanProcessor($exporter);
        } else {
            $exporter = new SpanExporter((string) config('telemetry.endpoint'));
            $processor = new BatchSpanProcessor($exporter);
        }

        $this->provider = new TracerProvider(
            $processor,
            $sampler,
            $resource
        );

        $this->tracer = $this->provider->getTracer('mycmc');

        return $this->tracer;
    }

    public function shutdown(): void
    {
        if ($this->provider) {
            $this->provider->shutdown();
        }
    }
}
