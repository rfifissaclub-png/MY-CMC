<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasColumn('users', 'must_reset_password')) {
            Schema::table('users', function (Blueprint $table) {
                $table->boolean('must_reset_password')->default(false)->after('status');
            });
        }
        if (!Schema::hasColumn('users', 'deactivated_at')) {
            Schema::table('users', function (Blueprint $table) {
                $table->timestamp('deactivated_at')->nullable()->after('must_reset_password');
            });
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['must_reset_password', 'deactivated_at']);
        });
    }
};
