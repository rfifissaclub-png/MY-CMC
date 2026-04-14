<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('CREATE INDEX IF NOT EXISTS users_status_created_idx ON users (status, created_at DESC)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_created_by_created_idx ON tickets (created_by, created_at DESC)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_assigned_to_created_idx ON tickets (assigned_to, created_at DESC)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_priority_created_idx ON tickets (priority, created_at DESC)');
        DB::statement('CREATE INDEX IF NOT EXISTS announcements_created_by_created_idx ON announcements (created_by, created_at DESC)');
        DB::statement('CREATE INDEX IF NOT EXISTS announcement_reads_user_read_idx ON announcement_reads (user_id, read_at DESC)');
        DB::statement('CREATE INDEX IF NOT EXISTS documents_active_created_idx ON documents (is_active, created_at DESC)');
        DB::statement('CREATE INDEX IF NOT EXISTS documents_module_group_idx ON documents (module_id, group_id)');
    }

    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS documents_module_group_idx');
        DB::statement('DROP INDEX IF EXISTS documents_active_created_idx');
        DB::statement('DROP INDEX IF EXISTS announcement_reads_user_read_idx');
        DB::statement('DROP INDEX IF EXISTS announcements_created_by_created_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_priority_created_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_assigned_to_created_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_created_by_created_idx');
        DB::statement('DROP INDEX IF EXISTS users_status_created_idx');
    }
};

