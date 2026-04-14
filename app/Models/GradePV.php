<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GradePV extends Model
{
    protected $table = 'grade_pvs';

    protected $fillable = [
        'module_id',
        'group_id',
        'semester_id',
        'pv_number',
        'file_path',
        'status',
        'signature_label',
        'generated_by',
        'generated_at',
    ];
}
