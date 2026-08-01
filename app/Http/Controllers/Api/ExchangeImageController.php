<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PublicationGalerieResource;
use App\Models\ExchangeImage;
use Illuminate\Http\Request;

class ExchangeImageController extends Controller
{
    /** Galerie d'un échange donné (GET /echanges/{id}/galerie). */
    public function byExchange($exchangeId)
    {
        $images = ExchangeImage::with(['exchange', 'user'])
            ->where('exchange_id', $exchangeId)
            ->get();

        return PublicationGalerieResource::collection($images);
    }
}
