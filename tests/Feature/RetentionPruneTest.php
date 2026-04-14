<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

class RetentionPruneTest extends TestCase
{
    //

    public function test_retention_prunes_old_audit_logs(): void
    {
        config()->set('retention.audit_logs_days', 1);

        $oldLogId = \DB::table('audit_logs')->insertGetId([
            'user_id' => null,
            'action' => 'retention_old_test',
            'auditable_type' => 'retention_test',
            'auditable_id' => 99901,
            'before_data' => null,
            'after_data' => null,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'PHPUnit',
            'created_at' => now()->subDays(10),
            'updated_at' => now()->subDays(10),
        ]);

        $newLogId = \DB::table('audit_logs')->insertGetId([
            'user_id' => null,
            'action' => 'retention_new_test',
            'auditable_type' => 'retention_test',
            'auditable_id' => 99902,
            'before_data' => null,
            'after_data' => null,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'PHPUnit',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Artisan::call('retention:prune');

        $this->assertDatabaseMissing('audit_logs', ['id' => $oldLogId]);
        $this->assertDatabaseHas('audit_logs', ['id' => $newLogId]);
    }
}
