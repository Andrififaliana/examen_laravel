<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ExchangeImage extends Model
{
    use HasFactory;

    protected $table = 'exchange_images';

    protected $fillable = [
        'exchange_id',
        'user_id',
        'image_url',
        'description',
    ];

    protected $dates = [
        'created_at',
    ];

    public $timestamps = false;

    public function exchange()
    {
        return $this->belongsTo(Exchange::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}