<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('CREATE INDEX IF NOT EXISTS announcements_status_idx ON announcements (status)');
        DB::statement('CREATE INDEX IF NOT EXISTS announcements_publish_at_idx ON announcements (publish_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS announcements_expires_at_idx ON announcements (expires_at)');

        DB::statement('CREATE INDEX IF NOT EXISTS documents_is_active_idx ON documents (is_active)');
        DB::statement('CREATE INDEX IF NOT EXISTS documents_visibility_idx ON documents (visibility)');
        DB::statement('CREATE INDEX IF NOT EXISTS documents_created_at_idx ON documents (created_at)');

        DB::statement('CREATE INDEX IF NOT EXISTS tickets_status_idx ON tickets (status)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_priority_idx ON tickets (priority)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_created_at_idx ON tickets (created_at)');
    }

    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS announcements_status_idx');
        DB::statement('DROP INDEX IF EXISTS announcements_publish_at_idx');
        DB::statement('DROP INDEX IF EXISTS announcements_expires_at_idx');

        DB::statement('DROP INDEX IF EXISTS documents_is_active_idx');
        DB::statement('DROP INDEX IF EXISTS documents_visibility_idx');
        DB::statement('DROP INDEX IF EXISTS documents_created_at_idx');

        DB::statement('DROP INDEX IF EXISTS tickets_status_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_priority_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_created_at_idx');
    }
};
