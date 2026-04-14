<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TeachingAssignment extends Model
{
    protected $fillable = ['module_offer_id', 'trainer_id', 'group_id', 'start_date', 'end_date', 'status'];
}
