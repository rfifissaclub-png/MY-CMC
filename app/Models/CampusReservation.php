<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CampusReservation extends Model
{
    protected $fillable = [
        'resource_id',
        'requested_by',
        'approved_by',
        'starts_at',
        'ends_at',
        'purpose',
        'status',
        'requested_at',
        'decided_at',
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
        'requested_at' => 'datetime',
        'decided_at' => 'datetime',
    ];

    public function resource()
    {
        return $this->belongsTo(CampusResource::class, 'resource_id');
    }

    public function requester()
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
