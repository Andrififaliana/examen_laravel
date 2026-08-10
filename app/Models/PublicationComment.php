<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PublicationComment extends Model
{
    use HasFactory;

    protected $table = 'publication_comments';

    protected $fillable = [
        'publication_id',
        'user_id',
        'contenu',
    ];

    protected $dates = [
        'created_at',
    ];

    public $timestamps = false;

    public function publication()
    {
        return $this->belongsTo(Publication::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}