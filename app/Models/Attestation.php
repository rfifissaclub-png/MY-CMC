<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attestation extends Model
{
    protected $fillable = [
        'ticket_id',
        'template_id',
        'requested_by',
        'generated_by',
        'status',
        'file_path',
        'payload',
        'generated_at',
        'issued_at',
    ];

    protected $casts = [
        'payload' => 'array',
        'generated_at' => 'datetime',
        'issued_at' => 'datetime',
    ];

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    public function template(): BelongsTo
    {
        return $this->belongsTo(AttestationTemplate::class, 'template_id');
    }
}

