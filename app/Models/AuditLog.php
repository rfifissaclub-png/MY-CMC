<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    protected $fillable = ['user_id', 'action', 'auditable_type', 'auditable_id', 'before_data', 'after_data', 'ip_address', 'user_agent'];

    protected $casts = [
        'before_data' => 'array',
        'after_data' => 'array',
    ];
}
