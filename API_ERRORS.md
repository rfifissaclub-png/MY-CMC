# MyCMC API Error Contract

All API errors return JSON with this shape:

```json
{
  "status": "error",
  "message": "Human readable message",
  "errors": null
}
```

For validation failures:

```json
{
  "status": "error",
  "message": "Validation failed",
  "errors": {
    "field_name": [
      "Error message"
    ]
  }
}
```

## HTTP Status Mapping

| HTTP | Meaning | `message` |
|---|---|---|
| `401` | Authentication required / invalid token | `Unauthenticated.` |
| `403` | Forbidden by permission/policy | `Forbidden.` |
| `404` | Resource/route not found | `Resource not found.` |
| `422` | Validation failure | `Validation failed` |
| `429` | Too many requests | framework default |
| `500` | Unhandled server error | `Server error` |

## Extra Headers

Every API response includes:

- `X-Request-Id`: correlation ID for logs/tracing.
- `X-Response-Time-Ms`: request processing duration in milliseconds.

