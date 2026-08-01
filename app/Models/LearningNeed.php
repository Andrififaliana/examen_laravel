<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class LearningNeed extends Model
{
    use HasFactory;

    protected $table = 'learning_needs';

    protected $fillable = [
        'user_id',
        'skill_id',
        'objectif',
        'statut',
    ];

    protected $dates = [
        'created_at',
    ];

    public $timestamps = false;

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function skill()
    {
        return $this->belongsTo(Skill::class);
    }
}