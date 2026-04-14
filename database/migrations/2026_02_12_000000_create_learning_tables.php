<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('summary')->nullable();
            $table->text('description')->nullable();
            $table->string('type')->default('video');
            $table->string('level')->default('beginner');
            $table->integer('duration_minutes')->default(0);
            $table->string('language', 10)->default('fr');
            $table->decimal('rating_avg', 3, 2)->default(0);
            $table->integer('rating_count')->default(0);
            $table->boolean('is_active')->default(true);
            $table->boolean('is_published')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->foreignId('cover_media_id')->nullable()->constrained('media')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('course_modules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained('courses')->cascadeOnDelete();
            $table->string('title');
            $table->string('content_type')->default('video');
            $table->text('content_url')->nullable();
            $table->integer('duration_minutes')->default(0);
            $table->integer('position')->default(1);
            $table->boolean('is_required')->default(true);
            $table->jsonb('metadata')->nullable();
            $table->timestamps();
            $table->unique(['course_id', 'position']);
        });

        Schema::create('course_tags', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('slug')->unique();
            $table->timestamps();
        });

        Schema::create('course_tag', function (Blueprint $table) {
            $table->foreignId('course_id')->constrained('courses')->cascadeOnDelete();
            $table->foreignId('course_tag_id')->constrained('course_tags')->cascadeOnDelete();
            $table->primary(['course_id', 'course_tag_id']);
        });

        Schema::create('learning_paths', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('summary')->nullable();
            $table->text('description')->nullable();
            $table->string('level')->default('beginner');
            $table->integer('duration_minutes')->default(0);
            $table->boolean('is_active')->default(true);
            $table->boolean('is_published')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('learning_path_courses', function (Blueprint $table) {
            $table->foreignId('learning_path_id')->constrained('learning_paths')->cascadeOnDelete();
            $table->foreignId('course_id')->constrained('courses')->cascadeOnDelete();
            $table->integer('position')->default(1);
            $table->primary(['learning_path_id', 'course_id']);
        });

        Schema::create('skill_assessments', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('level')->default('beginner');
            $table->boolean('is_active')->default(true);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('skill_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_id')->constrained('skill_assessments')->cascadeOnDelete();
            $table->string('domain')->default('general');
            $table->string('type')->default('single');
            $table->text('question');
            $table->jsonb('options')->nullable();
            $table->jsonb('correct_answer')->nullable();
            $table->integer('weight')->default(1);
            $table->integer('position')->default(1);
            $table->timestamps();
            $table->unique(['assessment_id', 'position']);
        });

        Schema::create('skill_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_id')->constrained('skill_assessments')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->integer('score')->default(0);
            $table->integer('max_score')->default(0);
            $table->jsonb('result')->nullable();
            $table->timestamps();
        });

        Schema::create('user_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('course_id')->constrained('courses')->cascadeOnDelete();
            $table->foreignId('module_id')->nullable()->constrained('course_modules')->nullOnDelete();
            $table->decimal('progress_percent', 5, 2)->default(0);
            $table->string('status')->default('not_started');
            $table->timestamp('last_accessed_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'course_id', 'module_id']);
        });

        Schema::create('badges', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('icon_path')->nullable();
            $table->text('description')->nullable();
            $table->jsonb('criteria')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('certifications', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('issuer')->nullable();
            $table->text('description')->nullable();
            $table->integer('valid_days')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('user_badges', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('badge_id')->constrained('badges')->cascadeOnDelete();
            $table->timestamp('awarded_at')->useCurrent();
            $table->primary(['user_id', 'badge_id']);
        });

        Schema::create('user_certifications', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('certification_id')->constrained('certifications')->cascadeOnDelete();
            $table->timestamp('issued_at')->useCurrent();
            $table->timestamp('expires_at')->nullable();
            $table->primary(['user_id', 'certification_id']);
        });

        Schema::create('learning_goals', function (Blueprint $table) {
            $table->foreignId('user_id')->primary()->constrained('users')->cascadeOnDelete();
            $table->integer('weekly_minutes')->default(120);
            $table->integer('weekly_courses')->default(1);
            $table->timestamps();
        });

        DB::statement("ALTER TABLE courses ADD COLUMN search_vector tsvector GENERATED ALWAYS AS (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(summary,'') || ' ' || coalesce(description,''))) STORED");
        DB::statement('CREATE INDEX IF NOT EXISTS courses_search_idx ON courses USING GIN (search_vector)');
        DB::statement('CREATE INDEX IF NOT EXISTS courses_published_idx ON courses (is_published, is_active)');
        DB::statement('CREATE INDEX IF NOT EXISTS courses_level_lang_idx ON courses (level, language)');
        DB::statement('CREATE INDEX IF NOT EXISTS courses_type_idx ON courses (type)');
        DB::statement('CREATE INDEX IF NOT EXISTS course_modules_course_idx ON course_modules (course_id, position)');
        DB::statement('CREATE INDEX IF NOT EXISTS learning_paths_published_idx ON learning_paths (is_published, is_active)');
        DB::statement('CREATE INDEX IF NOT EXISTS learning_path_courses_idx ON learning_path_courses (learning_path_id, position)');
        DB::statement('CREATE INDEX IF NOT EXISTS skill_results_user_idx ON skill_results (user_id, assessment_id, created_at)');
        DB::statement('CREATE INDEX IF NOT EXISTS user_progress_user_idx ON user_progress (user_id, status)');
    }

    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS user_progress_user_idx');
        DB::statement('DROP INDEX IF EXISTS skill_results_user_idx');
        DB::statement('DROP INDEX IF EXISTS learning_path_courses_idx');
        DB::statement('DROP INDEX IF EXISTS learning_paths_published_idx');
        DB::statement('DROP INDEX IF EXISTS course_modules_course_idx');
        DB::statement('DROP INDEX IF EXISTS courses_type_idx');
        DB::statement('DROP INDEX IF EXISTS courses_level_lang_idx');
        DB::statement('DROP INDEX IF EXISTS courses_published_idx');
        DB::statement('DROP INDEX IF EXISTS courses_search_idx');

        Schema::dropIfExists('learning_goals');
        Schema::dropIfExists('user_certifications');
        Schema::dropIfExists('user_badges');
        Schema::dropIfExists('certifications');
        Schema::dropIfExists('badges');
        Schema::dropIfExists('user_progress');
        Schema::dropIfExists('skill_results');
        Schema::dropIfExists('skill_questions');
        Schema::dropIfExists('skill_assessments');
        Schema::dropIfExists('learning_path_courses');
        Schema::dropIfExists('learning_paths');
        Schema::dropIfExists('course_tag');
        Schema::dropIfExists('course_tags');
        Schema::dropIfExists('course_modules');
        Schema::dropIfExists('courses');
    }
};
