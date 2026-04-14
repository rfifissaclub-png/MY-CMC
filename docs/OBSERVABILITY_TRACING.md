# OpenTelemetry Tracing

Tracing is disabled by default. Enable it with environment variables and the Jaeger container.

## Enable
```bash
export OTEL_ENABLED=true
export OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4318/v1/traces
```

## Local Docker
```bash
docker compose up -d jaeger
```

Open Jaeger UI: `http://localhost:16686`

## Trace Headers
- `X-Trace-Id` is returned on API responses when tracing is enabled.

