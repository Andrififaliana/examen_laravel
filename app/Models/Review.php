<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Review extends Model
{
    use HasFactory;

    protected $table = 'reviews';

    protected $fillable = [
        'exchange_id',
        'auteur_id',
        'note',
        'commentaire',
    ];

    protected $dates = [
        'created_at',
    ];

    public $timestamps = false;

    public function exchange()
    {
        return $this->belongsTo(Exchange::class);
    }

    public function author()
    {
        return $this->belongsTo(User::class, 'auteur_id');
    }
}