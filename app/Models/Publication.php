<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Publication extends Model
{
    use HasFactory;

    protected $table = 'publications';

    protected $fillable = [
        'user_id',
        'contenu',
    ];

    protected $dates = [
        'created_at',
    ];

    public $timestamps = false;

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /** Réactions (encourager / adorer) de la publication. */
    public function reactions()
    {
        return $this->hasMany(PublicationReaction::class, 'publication_id');
    }

    /** Commentaires de la publication. */
    public function commentaires()
    {
        return $this->hasMany(PublicationComment::class, 'publication_id');
    }

    /** Images (photos) jointes à la publication, dans l'ordre d'affichage. */
    public function images()
    {
        return $this->hasMany(PublicationImage::class, 'publication_id')
            ->orderBy('position');
    }
}