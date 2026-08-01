<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class livre extends Model
{
    protected $fillable=[
        'tittre',
        'auteur',
        'description',
        'prix'
    ];
}
