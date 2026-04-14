<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attestation_templates', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('name');
            $table->text('body_template')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('attestations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->constrained('tickets')->cascadeOnDelete();
            $table->foreignId('template_id')->constrained('attestation_templates');
            $table->foreignId('requested_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('generated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('status')->default('generated');
            $table->string('file_path');
            $table->jsonb('payload')->nullable();
            $table->timestamp('generated_at')->nullable();
            $table->timestamp('issued_at')->nullable();
            $table->timestamps();

            $table->unique('ticket_id');
            $table->index(['status', 'generated_at']);
        });

        DB::table('attestation_templates')->insert([
            [
                'code' => 'schooling_certificate',
                'name' => 'Attestation de scolarite',
                'body_template' => 'Nous certifions que {{student_name}} est inscrit(e) au centre CMC pour l annee {{academic_year}}.',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE attestations ADD CONSTRAINT attestations_status_check CHECK (status IN ('generated', 'issued', 'cancelled'))");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE attestations DROP CONSTRAINT IF EXISTS attestations_status_check');
        }

        Schema::dropIfExists('attestations');
        Schema::dropIfExists('attestation_templates');
    }
};

