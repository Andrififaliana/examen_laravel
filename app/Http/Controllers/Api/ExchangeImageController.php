<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PublicationGalerieResource;
use App\Models\ExchangeImage;
use Illuminate\Http\Request;

class ExchangeImageController extends Controller
{
    public function index()
    {
        return PublicationGalerieResource::collection(ExchangeImage::with(['exchange', 'user'])->get());
    }

    /** Galerie d'un échange donné (GET /echanges/{id}/galerie). */
    public function byExchange($exchangeId)
    {
        $images = ExchangeImage::with(['exchange', 'user'])
            ->where('exchange_id', $exchangeId)
            ->get();

        return PublicationGalerieResource::collection($images);
    }

    public function store(Request $request)
    {
        $request->validate([
            'echangeId' => 'required|exists:exchanges,id',
            'auteurId' => 'required|exists:users,id',
            'imageUrl' => 'required|string',
            'description' => 'nullable|string',
        ]);

        $image = ExchangeImage::create([
            'exchange_id' => $request->echangeId,
            'user_id' => $request->auteurId,
            'image_url' => $request->imageUrl,
            'description' => $request->description,
        ]);

        return response()->json([
            'message' => "Image d'échange créée",
            'exchange_image' => new PublicationGalerieResource($image),
        ], 201);
    }

    public function show($id)
    {
        $image = ExchangeImage::with(['exchange', 'user'])->findOrFail($id);

        return new PublicationGalerieResource($image);
    }

    public function destroy($id)
    {
        $image = ExchangeImage::findOrFail($id);
        $image->delete();

        return response()->json([
            'message' => "Image d'échange supprimée",
        ]);
    }
}
