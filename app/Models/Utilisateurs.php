<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
class Utilisateurs extends Model
{
    //
   use HasFactory;
   protected $fillable=[
    'nom',
    'mail',
    'motdepasse'
   ];
   protected $hidden =[
    'motdepasse'
   ];

}
