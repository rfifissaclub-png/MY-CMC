<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Filiere extends Model
{
    protected $fillable = ['pole_id', 'code', 'name', 'level', 'description'];
}
