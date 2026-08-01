<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class DemandeEchange extends Model
{
    use HasFactory;

    protected $table = 'demandes_echange';

    protected $fillable = [
        'demandeur_id',
        'expert_id',
        'competence_id',
        'message',
        'date_proposee',
        'statut',
    ];

    protected $dates = [
        'created_at',
        'date_proposee',
    ];

    public $timestamps = false;

    public function demandeur()
    {
        return $this->belongsTo(User::class, 'demandeur_id');
    }

    public function expert()
    {
        return $this->belongsTo(User::class, 'expert_id');
    }

    public function competence()
    {
        return $this->belongsTo(Skill::class, 'competence_id');
    }
}
