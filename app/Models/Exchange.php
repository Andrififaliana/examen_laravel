<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Exchange extends Model
{
    use HasFactory;

    protected $table = 'exchanges';

    protected $fillable = [
        'requester_id',
        'expert_id',
        'skill_id',
        'date_echange',
        'statut',
    ];

    protected $dates = [
        'created_at',
        'date_echange',
    ];

    public $timestamps = false;

    public function requester()
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    public function expert()
    {
        return $this->belongsTo(User::class, 'expert_id');
    }

    public function skill()
    {
        return $this->belongsTo(Skill::class);
    }
}