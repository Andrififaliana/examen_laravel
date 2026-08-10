<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PublicationImage extends Model
{
    use HasFactory;

    protected $table = 'publication_images';

    protected $fillable = [
        'publication_id',
        'chemin',
        'position',
    ];

    protected $dates = [
        'created_at',
    ];

    public $timestamps = false;

    public function publication()
    {
        return $this->belongsTo(Publication::class);
    }
}