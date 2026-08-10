<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PublicationReaction extends Model
{
    use HasFactory;

    protected $table = 'publication_reactions';

    protected $fillable = [
        'publication_id',
        'user_id',
        'type_reaction',
    ];

    protected $dates = [
        'created_at',
    ];

    public $timestamps = false;

    /** Une seule réaction par utilisateur et par publication. */
    public function publication()
    {
        return $this->belongsTo(Publication::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public const TYPE_ENCOURAGER = 'ENCOURAGER';
    public const TYPE_ADORER = 'ADORER';
}