<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Media extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'original_path',
        'optimized_path',
        'width',
        'height',
        'mime_type',
        'size',
        'source',
        'author',
        'license',
        'attribution',
        'is_public',
        'published_at',
        'created_by',
    ];

    protected $casts = [
        'is_public' => 'boolean',
        'published_at' => 'datetime',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(MediaTag::class);
    }

    public function albums(): BelongsToMany
    {
        return $this->belongsToMany(MediaAlbum::class, 'media_album_media', 'media_id', 'media_album_id');
    }
}
