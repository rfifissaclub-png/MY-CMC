<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CampusIncident extends Model
{
    protected $fillable = [
        'resource_id',
        'reported_by',
        'assigned_to',
        'status',
        'priority',
        'subject',
        'description',
        'sla_due_at',
        'resolved_at',
    ];

    protected $casts = [
        'sla_due_at' => 'datetime',
        'resolved_at' => 'datetime',
    ];

    public function resource()
    {
        return $this->belongsTo(CampusResource::class, 'resource_id');
    }

    public function reporter()
    {
        return $this->belongsTo(User::class, 'reported_by');
    }

    public function assignee()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function attachments()
    {
        return $this->hasMany(CampusIncidentAttachment::class, 'incident_id');
    }
}
