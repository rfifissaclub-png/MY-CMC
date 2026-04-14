<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CampusIncidentAttachment extends Model
{
    protected $fillable = [
        'incident_id',
        'uploaded_by',
        'storage_path',
        'mime_type',
        'size',
    ];

    public function incident()
    {
        return $this->belongsTo(CampusIncident::class, 'incident_id');
    }

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
