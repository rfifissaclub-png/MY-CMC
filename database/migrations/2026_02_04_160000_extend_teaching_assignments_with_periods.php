<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teaching_assignments', function (Blueprint $table) {
            $table->date('start_date')->nullable()->after('group_id');
            $table->date('end_date')->nullable()->after('start_date');
            $table->string('status')->default('active')->after('end_date');
        });

        DB::table('teaching_assignments')
            ->whereNull('start_date')
            ->update([
                'start_date' => now()->toDateString(),
                'end_date' => now()->addYear()->toDateString(),
                'status' => 'active',
            ]);

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE teaching_assignments ALTER COLUMN start_date SET NOT NULL');
            DB::statement('ALTER TABLE teaching_assignments ALTER COLUMN end_date SET NOT NULL');
        }

        Schema::table('teaching_assignments', function (Blueprint $table) {
            $table->dropUnique('teaching_assignments_module_offer_id_trainer_id_group_id_unique');
            $table->unique(
                ['module_offer_id', 'trainer_id', 'group_id', 'start_date', 'end_date'],
                'teaching_assignments_unique_period'
            );
            $table->index(['trainer_id', 'start_date', 'end_date'], 'teaching_assignments_trainer_period_idx');
            $table->index(['group_id', 'start_date', 'end_date'], 'teaching_assignments_group_period_idx');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE teaching_assignments ADD CONSTRAINT teaching_assignments_status_check CHECK (status IN ('active', 'inactive'))");
            DB::statement("ALTER TABLE teaching_assignments ADD CONSTRAINT teaching_assignments_dates_check CHECK (end_date >= start_date)");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE teaching_assignments DROP CONSTRAINT IF EXISTS teaching_assignments_status_check');
            DB::statement('ALTER TABLE teaching_assignments DROP CONSTRAINT IF EXISTS teaching_assignments_dates_check');
        }

        Schema::table('teaching_assignments', function (Blueprint $table) {
            $table->dropIndex('teaching_assignments_trainer_period_idx');
            $table->dropIndex('teaching_assignments_group_period_idx');
            $table->dropUnique('teaching_assignments_unique_period');
            $table->unique(['module_offer_id', 'trainer_id', 'group_id']);

            $table->dropColumn(['start_date', 'end_date', 'status']);
        });
    }
};
