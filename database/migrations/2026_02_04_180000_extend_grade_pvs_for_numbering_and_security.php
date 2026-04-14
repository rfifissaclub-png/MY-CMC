<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('grade_pvs', function (Blueprint $table) {
            $table->string('pv_number')->nullable()->after('id');
            $table->string('status')->default('generated')->after('file_path');
            $table->string('signature_label')->nullable()->after('status');
            $table->index(['module_id', 'group_id', 'semester_id'], 'grade_pvs_scope_idx');
        });

        DB::table('grade_pvs')
            ->orderBy('id')
            ->get()
            ->each(function ($pv) {
                DB::table('grade_pvs')
                    ->where('id', $pv->id)
                    ->update([
                        'pv_number' => 'CMC-PV-'.now()->format('Y').'-'.str_pad((string) $pv->id, 6, '0', STR_PAD_LEFT),
                    ]);
            });

        Schema::table('grade_pvs', function (Blueprint $table) {
            $table->unique('pv_number');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE grade_pvs ADD CONSTRAINT grade_pvs_status_check CHECK (status IN ('generated', 'issued', 'archived'))");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE grade_pvs DROP CONSTRAINT IF EXISTS grade_pvs_status_check');
        }

        Schema::table('grade_pvs', function (Blueprint $table) {
            $table->dropIndex('grade_pvs_scope_idx');
            $table->dropUnique(['pv_number']);
            $table->dropColumn(['pv_number', 'status', 'signature_label']);
        });
    }
};

