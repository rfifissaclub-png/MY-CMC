<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class RetentionPrune extends Command
{
    protected $signature = 'retention:prune';
    protected $description = 'Prune data according to retention policy';

    public function handle(): int
    {
        $auditDays = (int) config('retention.audit_logs_days', 365);
        $notifDays = (int) config('retention.notifications_days', 365);

        if ($auditDays > 0) {
            $count = DB::table('audit_logs')
                ->where('created_at', '<', now()->subDays($auditDays))
                ->delete();
            $this->info("Pruned audit logs: {$count}");
        }

        if ($notifDays > 0 && DB::getSchemaBuilder()->hasTable('notifications')) {
            $count = DB::table('notifications')
                ->where('created_at', '<', now()->subDays($notifDays))
                ->delete();
            $this->info("Pruned notifications: {$count}");
        }

        $this->info('Retention prune completed.');
        return Command::SUCCESS;
    }
}
