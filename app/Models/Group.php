<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Group extends Model
{
    protected $fillable = ['filiere_id', 'academic_year_id', 'code', 'name', 'capacity', 'description'];
}
