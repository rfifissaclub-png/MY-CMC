<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::statement('CREATE INDEX IF NOT EXISTS sga_student_status_idx ON student_group_assignments (student_id, status)');
        DB::statement('CREATE INDEX IF NOT EXISTS sga_group_status_idx ON student_group_assignments (group_id, status)');

        DB::statement('CREATE INDEX IF NOT EXISTS exam_sessions_group_start_idx ON exam_sessions (group_id, starts_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS exam_sessions_trainer_start_idx ON exam_sessions (trainer_id, starts_at)');

        DB::statement('CREATE INDEX IF NOT EXISTS attendance_student_recorded_idx ON attendance_records (student_id, recorded_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS attendance_workflow_idx ON attendance_records (workflow_status)');
        DB::statement('CREATE INDEX IF NOT EXISTS attendance_status_idx ON attendance_records (attendance_status)');
        DB::statement('CREATE INDEX IF NOT EXISTS attendance_recorded_idx ON attendance_records (recorded_at)');

        DB::statement('CREATE INDEX IF NOT EXISTS attendance_just_status_idx ON attendance_justifications (status)');
        DB::statement('CREATE INDEX IF NOT EXISTS attendance_just_reviewed_idx ON attendance_justifications (reviewed_at)');

        DB::statement('CREATE INDEX IF NOT EXISTS assessments_status_idx ON assessments (status)');
        DB::statement('CREATE INDEX IF NOT EXISTS assessments_module_group_idx ON assessments (module_id, group_id)');
        DB::statement('CREATE INDEX IF NOT EXISTS assessments_semester_date_idx ON assessments (semester_id, scheduled_at)');

        DB::statement('CREATE INDEX IF NOT EXISTS grades_status_idx ON grades (status)');
        DB::statement('CREATE INDEX IF NOT EXISTS grades_student_status_idx ON grades (student_id, status)');

        DB::statement('CREATE INDEX IF NOT EXISTS grade_pvs_generated_idx ON grade_pvs (generated_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS grade_pvs_scope_idx ON grade_pvs (module_id, group_id, semester_id)');

        DB::statement('CREATE INDEX IF NOT EXISTS documents_visibility_active_idx ON documents (visibility, is_active)');
        DB::statement('CREATE INDEX IF NOT EXISTS documents_scope_idx ON documents (module_id, group_id)');
        DB::statement('CREATE INDEX IF NOT EXISTS documents_created_idx ON documents (created_at)');

        DB::statement('CREATE INDEX IF NOT EXISTS document_targets_target_idx ON document_targets (target_type, target_id)');

        DB::statement('CREATE INDEX IF NOT EXISTS announcements_status_publish_idx ON announcements (status, publish_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS announcements_expires_idx ON announcements (expires_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS announcements_created_by_idx ON announcements (created_by)');

        DB::statement('CREATE INDEX IF NOT EXISTS announcement_targets_target_idx ON announcement_targets (target_type, target_id)');

        DB::statement('CREATE INDEX IF NOT EXISTS tickets_status_idx ON tickets (status)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_priority_idx ON tickets (priority)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_sla_due_idx ON tickets (sla_due_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_created_by_idx ON tickets (created_by)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_assigned_to_idx ON tickets (assigned_to)');
        DB::statement('CREATE INDEX IF NOT EXISTS tickets_created_idx ON tickets (created_at)');

        DB::statement('CREATE INDEX IF NOT EXISTS ticket_messages_ticket_created_idx ON ticket_messages (ticket_id, created_at)');

        DB::statement('CREATE INDEX IF NOT EXISTS ticket_status_ticket_changed_idx ON ticket_status_histories (ticket_id, changed_at)');

        DB::statement('CREATE INDEX IF NOT EXISTS audit_logs_created_idx ON audit_logs (created_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS audit_logs_action_idx ON audit_logs (action)');

        DB::statement('CREATE INDEX IF NOT EXISTS alerts_status_idx ON alerts (status)');
        DB::statement('CREATE INDEX IF NOT EXISTS alerts_type_idx ON alerts (alert_type)');
        DB::statement('CREATE INDEX IF NOT EXISTS alerts_student_idx ON alerts (student_id)');
        DB::statement('CREATE INDEX IF NOT EXISTS alerts_created_idx ON alerts (created_at)');
    }

    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS sga_student_status_idx');
        DB::statement('DROP INDEX IF EXISTS sga_group_status_idx');

        DB::statement('DROP INDEX IF EXISTS exam_sessions_group_start_idx');
        DB::statement('DROP INDEX IF EXISTS exam_sessions_trainer_start_idx');

        DB::statement('DROP INDEX IF EXISTS attendance_student_recorded_idx');
        DB::statement('DROP INDEX IF EXISTS attendance_workflow_idx');
        DB::statement('DROP INDEX IF EXISTS attendance_status_idx');
        DB::statement('DROP INDEX IF EXISTS attendance_recorded_idx');

        DB::statement('DROP INDEX IF EXISTS attendance_just_status_idx');
        DB::statement('DROP INDEX IF EXISTS attendance_just_reviewed_idx');

        DB::statement('DROP INDEX IF EXISTS assessments_status_idx');
        DB::statement('DROP INDEX IF EXISTS assessments_module_group_idx');
        DB::statement('DROP INDEX IF EXISTS assessments_semester_date_idx');

        DB::statement('DROP INDEX IF EXISTS grades_status_idx');
        DB::statement('DROP INDEX IF EXISTS grades_student_status_idx');

        DB::statement('DROP INDEX IF EXISTS grade_pvs_generated_idx');
        DB::statement('DROP INDEX IF EXISTS grade_pvs_scope_idx');

        DB::statement('DROP INDEX IF EXISTS documents_visibility_active_idx');
        DB::statement('DROP INDEX IF EXISTS documents_scope_idx');
        DB::statement('DROP INDEX IF EXISTS documents_created_idx');

        DB::statement('DROP INDEX IF EXISTS document_targets_target_idx');

        DB::statement('DROP INDEX IF EXISTS announcements_status_publish_idx');
        DB::statement('DROP INDEX IF EXISTS announcements_expires_idx');
        DB::statement('DROP INDEX IF EXISTS announcements_created_by_idx');

        DB::statement('DROP INDEX IF EXISTS announcement_targets_target_idx');

        DB::statement('DROP INDEX IF EXISTS tickets_status_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_priority_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_sla_due_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_created_by_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_assigned_to_idx');
        DB::statement('DROP INDEX IF EXISTS tickets_created_idx');

        DB::statement('DROP INDEX IF EXISTS ticket_messages_ticket_created_idx');

        DB::statement('DROP INDEX IF EXISTS ticket_status_ticket_changed_idx');

        DB::statement('DROP INDEX IF EXISTS audit_logs_created_idx');
        DB::statement('DROP INDEX IF EXISTS audit_logs_action_idx');

        DB::statement('DROP INDEX IF EXISTS alerts_status_idx');
        DB::statement('DROP INDEX IF EXISTS alerts_type_idx');
        DB::statement('DROP INDEX IF EXISTS alerts_student_idx');
        DB::statement('DROP INDEX IF EXISTS alerts_created_idx');
    }
};
