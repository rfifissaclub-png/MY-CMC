<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Document extends Model
{
    use SoftDeletes;

    protected $fillable = ['title', 'description', 'module_id', 'group_id', 'uploaded_by', 'storage_path', 'mime_type', 'size', 'visibility', 'is_active'];

    public function targets(): HasMany
    {
        return $this->hasMany(DocumentTarget::class);
    }
}
