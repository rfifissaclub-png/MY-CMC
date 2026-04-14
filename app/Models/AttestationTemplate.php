<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AttestationTemplate extends Model
{
    protected $fillable = ['code', 'name', 'body_template', 'is_active'];

    public function attestations(): HasMany
    {
        return $this->hasMany(Attestation::class, 'template_id');
    }
}

