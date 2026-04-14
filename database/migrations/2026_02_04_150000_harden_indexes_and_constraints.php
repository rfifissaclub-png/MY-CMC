<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->index(['status', 'priority'], 'tickets_status_priority_idx');
            $table->index('sla_due_at', 'tickets_sla_due_at_idx');
            $table->index('assigned_to', 'tickets_assigned_to_idx');
        });

        Schema::table('attendance_records', function (Blueprint $table) {
            $table->index('recorded_at', 'attendance_recorded_at_idx');
            $table->index(['workflow_status', 'recorded_at'], 'attendance_workflow_recorded_idx');
        });

        Schema::table('grades', function (Blueprint $table) {
            $table->index(['assessment_id', 'student_id'], 'grades_assessment_student_idx');
            $table->index('status', 'grades_status_idx');
            $table->index('student_id', 'grades_student_idx');
        });

        Schema::table('schedule_sessions', function (Blueprint $table) {
            $table->index(['group_id', 'starts_at'], 'sessions_group_starts_idx');
            $table->index(['room_id', 'starts_at'], 'sessions_room_starts_idx');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE tickets ADD CONSTRAINT tickets_status_check CHECK (status IN ('open', 'in_progress', 'waiting_user', 'resolved', 'closed'))");
            DB::statement("ALTER TABLE tickets ADD CONSTRAINT tickets_priority_check CHECK (priority IN ('low', 'medium', 'high'))");
            DB::statement("ALTER TABLE attendance_records ADD CONSTRAINT attendance_status_check CHECK (attendance_status IN ('present', 'absent', 'late'))");
            DB::statement("ALTER TABLE attendance_records ADD CONSTRAINT attendance_workflow_check CHECK (workflow_status IN ('draft', 'submitted', 'validated', 'rejected'))");
            DB::statement("ALTER TABLE grades ADD CONSTRAINT grades_status_check CHECK (status IN ('draft', 'validated', 'published', 'locked'))");
            DB::statement("ALTER TABLE schedule_sessions ADD CONSTRAINT schedule_session_type_check CHECK (session_type IN ('course', 'td', 'tp'))");
            DB::statement("ALTER TABLE schedule_sessions ADD CONSTRAINT schedule_status_check CHECK (status IN ('planned', 'done', 'cancelled'))");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_status_check');
            DB::statement('ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_priority_check');
            DB::statement('ALTER TABLE attendance_records DROP CONSTRAINT IF EXISTS attendance_status_check');
            DB::statement('ALTER TABLE attendance_records DROP CONSTRAINT IF EXISTS attendance_workflow_check');
            DB::statement('ALTER TABLE grades DROP CONSTRAINT IF EXISTS grades_status_check');
            DB::statement('ALTER TABLE schedule_sessions DROP CONSTRAINT IF EXISTS schedule_session_type_check');
            DB::statement('ALTER TABLE schedule_sessions DROP CONSTRAINT IF EXISTS schedule_status_check');
        }

        Schema::table('tickets', function (Blueprint $table) {
            $table->dropIndex('tickets_status_priority_idx');
            $table->dropIndex('tickets_sla_due_at_idx');
            $table->dropIndex('tickets_assigned_to_idx');
        });

        Schema::table('attendance_records', function (Blueprint $table) {
            $table->dropIndex('attendance_recorded_at_idx');
            $table->dropIndex('attendance_workflow_recorded_idx');
        });

        Schema::table('grades', function (Blueprint $table) {
            $table->dropIndex('grades_assessment_student_idx');
            $table->dropIndex('grades_status_idx');
            $table->dropIndex('grades_student_idx');
        });

        Schema::table('schedule_sessions', function (Blueprint $table) {
            $table->dropIndex('sessions_group_starts_idx');
            $table->dropIndex('sessions_room_starts_idx');
        });
    }
};

