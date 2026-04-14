<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public $withinTransaction = false;

    public function up(): void
    {
        if (!env('AUDIT_LOG_PARTITIONING', false)) {
            return;
        }

        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        $isPartitioned = DB::selectOne(
            "SELECT 1 FROM pg_partitioned_table pt JOIN pg_class c ON c.oid = pt.partrelid WHERE c.relname = 'audit_logs' LIMIT 1"
        );

        if ($isPartitioned || DB::table('audit_logs')->count() > 0) {
            return;
        }

        DB::statement('ALTER TABLE audit_logs PARTITION BY RANGE (created_at)');
        DB::statement('CREATE TABLE IF NOT EXISTS audit_logs_default PARTITION OF audit_logs DEFAULT');

        $start = now()->startOfMonth();
        for ($i = 0; $i <= 2; $i++) {
            $from = $start->copy()->addMonths($i)->format('Y-m-01');
            $to = $start->copy()->addMonths($i + 1)->format('Y-m-01');
            $name = 'audit_logs_' . $start->copy()->addMonths($i)->format('Y_m');
            DB::statement(
                "CREATE TABLE IF NOT EXISTS {$name} PARTITION OF audit_logs FOR VALUES FROM ('{$from}') TO ('{$to}')"
            );
        }
    }

    public function down(): void
    {
        // Partitions are optional; do not drop to avoid data loss.
    }
};
