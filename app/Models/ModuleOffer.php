<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ModuleOffer extends Model
{
    protected $fillable = ['module_id', 'filiere_id', 'semester_id', 'coefficient', 'is_active'];
}
