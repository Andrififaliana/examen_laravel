<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Skill extends Model
{
    use HasFactory;

    protected $table = 'skills';

    protected $fillable = [
        'nom',
        'niveau',
        'type',
        'user_id',
        'category_id',
    ];

    protected $dates = [
        'created_at',
    ];

    public $timestamps = false;

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    /** Besoins d'apprentissage qui visent cette compétence. */
    public function besoins()
    {
        return $this->hasMany(LearningNeed::class, 'skill_id');
    }
}