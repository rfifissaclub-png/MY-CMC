<?php

namespace App\Http\Controllers;

use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

class HealthController extends Controller
{
    use ApiResponse;

    public function health()
    {
        return response()->json([
            'status' => 'ok',
            'service' => 'mycmc',
            'timestamp' => now()->toIso8601String(),
        ]);
    }

    public function ready()
    {
        $checks = [
            'database' => $this->checkDatabase(),
            'cache' => $this->checkCache(),
            'storage' => $this->checkStorage(),
        ];

        $allOk = collect($checks)->every(fn ($check) => $check['ok'] === true);
        $statusCode = $allOk ? 200 : 503;

        return response()->json([
            'status' => $allOk ? 'ready' : 'not_ready',
            'timestamp' => now()->toIso8601String(),
            'checks' => $checks,
        ], $statusCode);
    }

    private function checkDatabase(): array
    {
        try {
            DB::select('select 1');

            return ['ok' => true];
        } catch (Throwable $e) {
            return ['ok' => false, 'error' => $e->getMessage()];
        }
    }

    private function checkCache(): array
    {
        $key = 'healthcheck:'.uniqid('', true);

        try {
            Cache::put($key, 'ok', 10);
            $value = Cache::get($key);
            Cache::forget($key);

            return ['ok' => $value === 'ok'];
        } catch (Throwable $e) {
            return ['ok' => false, 'error' => $e->getMessage()];
        }
    }

    private function checkStorage(): array
    {
        $path = 'healthcheck/.ready';

        try {
            Storage::disk('local')->put($path, now()->toIso8601String());
            Storage::disk('local')->delete($path);

            return ['ok' => true];
        } catch (Throwable $e) {
            return ['ok' => false, 'error' => $e->getMessage()];
        }
    }
}
