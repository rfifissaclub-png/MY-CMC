<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('CREATE INDEX IF NOT EXISTS documents_visibility_idx ON documents (visibility)');
        DB::statement('CREATE INDEX IF NOT EXISTS documents_module_group_idx ON documents (module_id, group_id)');
        DB::statement('CREATE INDEX IF NOT EXISTS documents_created_at_idx ON documents (created_at DESC)');
    }

    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS documents_visibility_idx');
        DB::statement('DROP INDEX IF EXISTS documents_module_group_idx');
        DB::statement('DROP INDEX IF EXISTS documents_created_at_idx');
    }
};
