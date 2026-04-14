<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PublicContentBlock extends Model
{
    use HasFactory;

    protected $fillable = [
        'key',
        'title',
        'body',
        'data',
        'is_public',
        'updated_by',
    ];

    protected $casts = [
        'data' => 'array',
        'is_public' => 'boolean',
    ];

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
