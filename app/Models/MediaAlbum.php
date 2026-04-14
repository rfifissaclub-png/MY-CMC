<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class MediaAlbum extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'slug', 'description', 'is_public'];

    protected $casts = [
        'is_public' => 'boolean',
    ];

    public function media(): BelongsToMany
    {
        return $this->belongsToMany(Media::class, 'media_album_media', 'media_album_id', 'media_id');
    }
}
