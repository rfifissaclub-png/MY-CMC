<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('original_path');
            $table->string('optimized_path')->nullable();
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->string('mime_type')->nullable();
            $table->unsignedBigInteger('size')->nullable();
            $table->string('source')->nullable();
            $table->string('author')->nullable();
            $table->string('license')->nullable();
            $table->string('attribution')->nullable();
            $table->boolean('is_public')->default(true);
            $table->timestamp('published_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['is_public', 'published_at']);
        });

        Schema::create('media_tags', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });

        Schema::create('media_albums', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->boolean('is_public')->default(true);
            $table->timestamps();

            $table->index(['is_public', 'slug']);
        });

        Schema::create('media_media_tag', function (Blueprint $table) {
            $table->id();
            $table->foreignId('media_id')->constrained('media')->cascadeOnDelete();
            $table->foreignId('media_tag_id')->constrained('media_tags')->cascadeOnDelete();
            $table->unique(['media_id', 'media_tag_id']);
        });

        Schema::create('media_album_media', function (Blueprint $table) {
            $table->id();
            $table->foreignId('media_id')->constrained('media')->cascadeOnDelete();
            $table->foreignId('media_album_id')->constrained('media_albums')->cascadeOnDelete();
            $table->unique(['media_id', 'media_album_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media_album_media');
        Schema::dropIfExists('media_media_tag');
        Schema::dropIfExists('media_albums');
        Schema::dropIfExists('media_tags');
        Schema::dropIfExists('media');
    }
};
