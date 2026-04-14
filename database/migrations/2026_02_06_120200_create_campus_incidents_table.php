<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('campus_incidents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('resource_id')->nullable()->constrained('campus_resources')->nullOnDelete();
            $table->foreignId('reported_by')->constrained('users')->cascadeOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->string('status')->default('open'); // open|in_progress|resolved|closed
            $table->string('priority')->default('medium'); // low|medium|high
            $table->string('subject');
            $table->text('description')->nullable();
            $table->dateTime('sla_due_at')->nullable();
            $table->dateTime('resolved_at')->nullable();
            $table->timestamps();

            $table->index(['status']);
            $table->index(['priority']);
            $table->index(['sla_due_at']);
            $table->index(['reported_by']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('campus_incidents');
    }
};
