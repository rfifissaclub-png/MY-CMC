<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public $withinTransaction = false;

    public function up(): void
    {
        DB::statement('CREATE INDEX CONCURRENTLY IF NOT EXISTS groups_filiere_year_idx ON groups (filiere_id, academic_year_id)');
        DB::statement('CREATE INDEX CONCURRENTLY IF NOT EXISTS filieres_pole_idx ON filieres (pole_id)');
        DB::statement('CREATE INDEX CONCURRENTLY IF NOT EXISTS sga_status_group_student_idx ON student_group_assignments (status, group_id, student_id)');
        DB::statement('CREATE INDEX CONCURRENTLY IF NOT EXISTS attendance_session_recorded_idx ON attendance_records (session_id, recorded_at)');
        DB::statement('CREATE INDEX CONCURRENTLY IF NOT EXISTS assessments_scheduled_idx ON assessments (scheduled_at)');
        DB::statement('CREATE INDEX CONCURRENTLY IF NOT EXISTS tickets_status_created_idx ON tickets (status, created_at)');
        DB::statement('CREATE INDEX CONCURRENTLY IF NOT EXISTS audit_logs_created_brin_idx ON audit_logs USING BRIN (created_at)');
        DB::statement('CREATE INDEX CONCURRENTLY IF NOT EXISTS attendance_recorded_brin_idx ON attendance_records USING BRIN (recorded_at)');
        DB::statement('CREATE INDEX CONCURRENTLY IF NOT EXISTS grades_created_brin_idx ON grades USING BRIN (created_at)');
    }

    public function down(): void
    {
        DB::statement('DROP INDEX CONCURRENTLY IF EXISTS groups_filiere_year_idx');
        DB::statement('DROP INDEX CONCURRENTLY IF EXISTS filieres_pole_idx');
        DB::statement('DROP INDEX CONCURRENTLY IF EXISTS sga_status_group_student_idx');
        DB::statement('DROP INDEX CONCURRENTLY IF EXISTS attendance_session_recorded_idx');
        DB::statement('DROP INDEX CONCURRENTLY IF EXISTS assessments_scheduled_idx');
        DB::statement('DROP INDEX CONCURRENTLY IF EXISTS tickets_status_created_idx');
        DB::statement('DROP INDEX CONCURRENTLY IF EXISTS audit_logs_created_brin_idx');
        DB::statement('DROP INDEX CONCURRENTLY IF EXISTS attendance_recorded_brin_idx');
        DB::statement('DROP INDEX CONCURRENTLY IF EXISTS grades_created_brin_idx');
    }
};
