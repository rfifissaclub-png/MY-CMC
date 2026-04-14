<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::statement('CREATE INDEX IF NOT EXISTS users_status_idx ON users (status)');
        DB::statement('CREATE INDEX IF NOT EXISTS users_deleted_at_idx ON users (deleted_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_status_priority_created_idx ON tickets (status, priority, created_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_owner_assignee_idx ON tickets (created_by, assigned_to)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_sla_due_idx ON tickets (sla_due_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS attendance_workflow_recorded_idx ON attendance_records (workflow_status, recorded_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS grades_student_status_idx ON grades (student_id, status)');

        DB::statement("
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'tickets_status_check') THEN
                    ALTER TABLE tickets ADD CONSTRAINT tickets_status_check CHECK (status IN ('open','in_progress','waiting_user','resolved','closed'));
                END IF;
            END
            $$;
        ");

        DB::statement("
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'tickets_priority_check') THEN
                    ALTER TABLE tickets ADD CONSTRAINT tickets_priority_check CHECK (priority IN ('low','medium','high'));
                END IF;
            END
            $$;
        ");

        DB::statement("
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'attendance_status_check') THEN
                    ALTER TABLE attendance_records ADD CONSTRAINT attendance_status_check CHECK (attendance_status IN ('present','absent','late'));
                END IF;
            END
            $$;
        ");
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE attendance_records DROP CONSTRAINT IF EXISTS attendance_status_check');
        DB::statement('ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_priority_check');
        DB::statement('ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_status_check');
        DB::statement('DROP INDEX IF EXISTS grades_student_status_idx');
        DB::statement('DROP INDEX IF EXISTS attendance_workflow_recorded_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_sla_due_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_owner_assignee_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_status_priority_created_idx');
        DB::statement('DROP INDEX IF EXISTS users_deleted_at_idx');
        DB::statement('DROP INDEX IF EXISTS users_status_idx');
    }
};
