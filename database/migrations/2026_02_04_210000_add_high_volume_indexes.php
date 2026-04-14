<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::statement('CREATE INDEX IF NOT EXISTS users_email_lower_idx ON users (LOWER(email))');
        DB::statement('CREATE INDEX IF NOT EXISTS announcements_status_publish_idx ON announcements (status, publish_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS documents_uploaded_created_idx ON documents (uploaded_by, created_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS ticket_messages_ticket_created_idx ON ticket_messages (ticket_id, created_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS ticket_status_histories_ticket_changed_idx ON ticket_status_histories (ticket_id, changed_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS attendance_records_student_created_idx ON attendance_records (student_id, created_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS alerts_status_created_idx ON alerts (status, created_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS audit_logs_action_created_idx ON audit_logs (action, created_at)');
    }

    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS audit_logs_action_created_idx');
        DB::statement('DROP INDEX IF EXISTS alerts_status_created_idx');
        DB::statement('DROP INDEX IF EXISTS attendance_records_student_created_idx');
        DB::statement('DROP INDEX IF EXISTS ticket_status_histories_ticket_changed_idx');
        DB::statement('DROP INDEX IF EXISTS ticket_messages_ticket_created_idx');
        DB::statement('DROP INDEX IF EXISTS documents_uploaded_created_idx');
        DB::statement('DROP INDEX IF EXISTS announcements_status_publish_idx');
        DB::statement('DROP INDEX IF EXISTS users_email_lower_idx');
    }
};
